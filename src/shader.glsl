precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;      // song time (s)
uniform float uClock;     // free-running wall clock (s)
uniform float uMorph;     // 0 blob .. 1 word
uniform float uMelt;      // 0..1 how far into the melt phase
uniform float uBass;
uniform float uThick;
uniform int uMatA;
uniform int uMatB;
uniform float uMatMix;
uniform float uCrys;      // crystal geometry amount 0..1
uniform sampler2D uWord;
uniform sampler2D uWord2;
uniform float uWordMix;
uniform int uKindA;
uniform int uKindB;
uniform int uShapeA;
uniform int uShapeB;
uniform float uStretch;
uniform vec3 uTint;       // crystal stone colour
uniform float uMetal;     // 1 = metallic stone (pyrite)
uniform float uFacet;
uniform int uBgMode;      // 0 studio, 1 colour, 2 gradient, 3 space, 4 image, 5 green screen
uniform vec3 uBgCol;
uniform vec3 uBgCol2;
uniform sampler2D uBgTex;
uniform float uBgAspect;
uniform vec3 uEnvTint;
uniform int uFloorMode;   // 0 mirror, 1 glossy, 2 matte, 3 none
uniform float uVignette;
uniform float uFire;
uniform float uFerro;
uniform int uAlchShapeA;
uniform float uAlchMixA;
uniform int uAlchModeA;
uniform int uAlchShapeB;
uniform float uAlchMixB;
uniform int uAlchModeB;
uniform int uMatC;        // alchemy texture
uniform float uAlchTex;
uniform int uAlchStyle;
uniform int uZero;        // always 0: keeps loops from being unrolled (faster compile)
uniform int uFour;        // always 4   // 0 even, 1 marbled veins     // ferrofluid spikes 0..1      // fire flicker amount 0..1     // quantise normals for the crystal look  // 1 for words (wide), 0 for shapes
uniform vec2 uWordSize;
uniform float uRippleAge;
uniform float uRippleAmt;
uniform float uFlash;
uniform float uFlashAge;
uniform float uCamAng;
uniform float uCamAz;
uniform float uCamEl;
uniform float uCamDist;
uniform float uCamDrift;

#define PI 3.14159265

float smin(float a, float b, float k){ float h = clamp(0.5 + 0.5*(b - a)/k, 0.0, 1.0); return mix(b, a, h) - k*h*(1.0 - h); }

float wob(vec3 p, float t){
  return sin(p.x*3.1 + t*0.9)*sin(p.y*3.7 - t*0.7)*sin(p.z*2.9 + t*0.55)
       + 0.5*sin(p.x*6.3 - t*1.3 + p.y*4.1)*sin(p.z*5.7 + t*1.1 - p.y*2.3);
}

float sdBlob(vec3 p){
  float t = uClock*0.55;
  float R = 0.36 + 0.34*uThick;
  float d = length(p*vec3(1.0, 1.08, 1.0)) - R;
  for (int i = 0; i < 5; i++){
    float fi = float(i);
    vec3 c = R*0.62*vec3(sin(t*(0.63 + fi*0.11) + fi*1.9),
                          0.65*cos(t*(0.71 + fi*0.07) + fi*2.7),
                          0.8*sin(t*(0.57 + fi*0.13) + fi*4.1));
    float r = R*(0.34 + 0.06*sin(fi*3.0 + t));
    d = smin(d, length(p - c) - r, 0.28 + 0.12*uThick);
  }
  return d;
}

// faceted core + shards (Crystal)
const vec3 SD0 = vec3( 0.00, 1.00, 0.10);
const vec3 SD1 = vec3( 0.82, 0.45, 0.35);
const vec3 SD2 = vec3(-0.75, 0.55,-0.30);
const vec3 SD3 = vec3( 0.40,-0.20, 0.90);
const vec3 SD4 = vec3(-0.45, 0.10, 0.88);
const vec3 SD5 = vec3( 0.90,-0.35,-0.25);
const vec3 SD6 = vec3(-0.85,-0.40, 0.30);
const vec3 SD7 = vec3( 0.15, 0.60,-0.80);

float shard(vec3 p, vec3 dir, float L, float w){
  vec3 a = normalize(dir);
  vec3 u = normalize(cross(a, abs(a.y) < 0.9 ? vec3(0.0,1.0,0.0) : vec3(1.0,0.0,0.0)));
  vec3 v = cross(a, u);
  vec3 q = vec3(dot(p,u), dot(p,v), dot(p,a));
  float taper = w*clamp(1.0 - q.z/L, 0.0, 1.0);
  float d = (abs(q.x) + abs(q.y))*0.7071 - taper;
  d = max(d, max(-q.z, q.z - L));
  return d*0.7;
}

float sdCrystal(vec3 p){
  float R = 0.34 + 0.30*uThick;
  float grow = 0.75 + 0.25*sin(uClock*0.4);
  // faceted core: intersection of planes (octahedron + cube blend)
  float oct = (abs(p.x) + abs(p.y) + abs(p.z) - R*1.35)*0.577;
  vec3 ap = abs(p);
  float cube = max(ap.x, max(ap.y, ap.z)) - R*0.95;
  float d = max(oct, cube);
  float w = R*0.55;
  d = min(d, shard(p, SD0, R*1.75*grow, w));
  d = min(d, shard(p, SD1, R*1.5*grow, w*0.9));
  d = min(d, shard(p, SD2, R*1.6*grow, w*0.9));
  d = min(d, shard(p, SD3, R*1.35*grow, w*0.85));
  d = min(d, shard(p, SD4, R*1.25*grow, w*0.8));
  d = min(d, shard(p, SD5, R*1.3*grow, w*0.8));
  d = min(d, shard(p, SD6, R*1.45*grow, w*0.85));
  d = min(d, shard(p, SD7, R*1.2*grow, w*0.75));
  return d;
}

float wordSD2(vec2 p, int which){
  vec2 uv = p/uWordSize + 0.5;
  vec2 cuv = clamp(uv, 0.002, 0.998);
  float d = which == 0 ? texture2D(uWord, cuv).r : texture2D(uWord2, cuv).r;
  vec2 o = (uv - cuv)*uWordSize;
  return d + length(o);
}

float extrude(float d2, float z, float h){
  vec2 w = vec2(d2, abs(z) - h);
  return min(max(w.x, w.y), 0.0) + length(max(w, 0.0));
}

float sdWord(vec3 p, int which){
  float depth = 0.07 + 0.13*uThick;
  float bold = 0.004 + 0.010*uThick;
  return extrude(wordSD2(p.xy, which) - bold, p.z, depth) - 0.012;
}

// ---------- shape library ----------
float dot2(vec2 v){ return dot(v, v); }
float sdStar5(vec2 p, float r, float rf){
  const vec2 k1 = vec2(0.809016994375, -0.587785252292);
  const vec2 k2 = vec2(-0.809016994375, -0.587785252292);
  p.x = abs(p.x);
  p -= 2.0*max(dot(k1, p), 0.0)*k1;
  p -= 2.0*max(dot(k2, p), 0.0)*k2;
  p.x = abs(p.x);
  p.y -= r;
  vec2 ba = rf*vec2(-k1.y, k1.x) - vec2(0.0, 1.0);
  float h = clamp(dot(p, ba)/dot(ba, ba), 0.0, r);
  return length(p - ba*h)*sign(p.y*ba.x - p.x*ba.y);
}
float sdHeart(vec2 p){
  p.x = abs(p.x);
  if (p.y + p.x > 1.0) return sqrt(dot2(p - vec2(0.25, 0.75))) - sqrt(2.0)/4.0;
  return sqrt(min(dot2(p - vec2(0.0, 1.0)), dot2(p - 0.5*max(p.x + p.y, 0.0))))*sign(p.x - p.y);
}
float sdPyramid(vec3 p, float h){
  float m2 = h*h + 0.25;
  p.xz = abs(p.xz);
  p.xz = (p.z > p.x) ? p.zx : p.xz;
  p.xz -= 0.5;
  vec3 q = vec3(p.z, h*p.y - 0.5*p.x, h*p.x + 0.5*p.y);
  float s = max(-q.x, 0.0);
  float t = clamp((q.y - 0.5*p.z)/(m2 + 0.25), 0.0, 1.0);
  float a = m2*(q.x + s)*(q.x + s) + q.y*q.y;
  float b = m2*(q.x + 0.5*t)*(q.x + 0.5*t) + (q.y - m2*t)*(q.y - m2*t);
  float d2 = min(q.y, -q.x*m2 - q.y*0.5) > 0.0 ? 0.0 : min(a, b);
  return sqrt((d2 + q.z*q.z)/m2)*sign(max(q.z, -p.y));
}
float sdCylinder(vec3 p, float r, float h){
  vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0));
}
float sdCappedCone(vec3 p, float h, float r1, float r2){
  vec2 q = vec2(length(p.xz), p.y);
  vec2 k1 = vec2(r2, h), k2 = vec2(r2 - r1, 2.0*h);
  vec2 ca = vec2(q.x - min(q.x, (q.y < 0.0) ? r1 : r2), abs(q.y) - h);
  vec2 cb = q - k1 + k2*clamp(dot(k1 - q, k2)/dot(k2, k2), 0.0, 1.0);
  float s = (cb.x < 0.0 && ca.y < 0.0) ? -1.0 : 1.0;
  return s*sqrt(min(dot(ca, ca), dot(cb, cb)));
}
float sdRoundCone(vec3 p, float r1, float r2, float h){
  vec2 q = vec2(length(p.xz), p.y);
  float b = (r1 - r2)/h, a = sqrt(1.0 - b*b), k = dot(q, vec2(-b, a));
  if (k < 0.0) return length(q) - r1;
  if (k > a*h) return length(q - vec2(0.0, h)) - r2;
  return dot(q, vec2(a, b)) - r1;
}
float sdBolt(vec2 p){
  vec2 v[7] = vec2[](vec2(-0.05, 0.78), vec2(0.34, 0.78), vec2(0.06, 0.12), vec2(0.32, 0.12), vec2(-0.24, -0.80), vec2(-0.03, -0.08), vec2(-0.30, -0.08));
  float d = dot(p - v[0], p - v[0]), s = 1.0;
  for (int i = 0, j = 6; i < 7; j = i, i++){
    vec2 e = v[j] - v[i], w = p - v[i];
    vec2 b = w - e*clamp(dot(w, e)/dot(e, e), 0.0, 1.0);
    d = min(d, dot(b, b));
    bvec3 c = bvec3(p.y >= v[i].y, p.y < v[j].y, e.x*w.y > e.y*w.x);
    if (all(c) || all(not(c))) s *= -1.0;
  }
  return s*sqrt(d);
}
float sdBox2(vec2 p, vec2 b){ vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float sdTorusXY(vec3 p, vec2 c, float R, float r){ return length(vec2(length(p.xy - c) - R, p.z)) - r; }

float hexd(vec2 q){ q = abs(q); return max(q.x*0.866025 + q.y*0.5, q.y); }
// hexagonal crystal point: body from -h..h, pyramid tip on top (and optionally bottom)
float sdPoint(vec3 q, float r, float h, float tipT, float tipB){
  float hd = hexd(q.xz);
  float d = hd - r;
  if (tipT > 0.0){ float st = tipT/r; d = max(d, (q.y - h - tipT + st*hd)/sqrt(1.0 + st*st)); }
  else d = max(d, q.y - h);
  if (tipB > 0.0){ float sb = tipB/r; d = max(d, (-q.y - h - tipB + sb*hd)/sqrt(1.0 + sb*sb)); }
  else d = max(d, -q.y - h);
  return d;
}
vec3 toFrame(vec3 p, vec3 o, vec3 dir){
  vec3 a = normalize(dir);
  vec3 u = normalize(cross(a, abs(a.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 v = cross(a, u);
  vec3 q = p - o;
  return vec3(dot(q, u), dot(q, a), dot(q, v));
}
vec3 rotZ(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c*p.x - s*p.y, s*p.x + c*p.y, p.z); }
vec3 rotY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c*p.x + s*p.z, p.y, -s*p.x + c*p.z); }
float sdBox3(vec3 p, vec3 b){ vec3 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0); }
float clusterPoint(vec3 p, vec3 o, vec3 dir, float r, float h, float tip){
  return sdPoint(toFrame(p, o + normalize(dir)*h, dir), r, h, tip, 0.0);
}

float sdStone(vec3 p, int id){
  float d;
  if (id == 20){            // clear quartz point
    d = sdPoint(rotZ(p + vec3(0.0, 0.12, 0.0), 0.2), 0.20, 0.30, 0.28, 0.0);
  } else if (id == 21){     // amethyst cluster
    vec3 b = p - vec3(0.0, -0.40, 0.0);
    d = (length(b*vec3(1.0, 2.6, 1.5)) - 0.46)*0.38;
    float c = clusterPoint(p, vec3(0.0, -0.36, 0.0), vec3(0.05, 1.0, 0.05), 0.14, 0.30, 0.16);
    c = min(c, clusterPoint(p, vec3(-0.18, -0.36, 0.05), vec3(-0.55, 0.85, 0.1), 0.11, 0.22, 0.13));
    c = min(c, clusterPoint(p, vec3(0.20, -0.36, 0.0), vec3(0.6, 0.8, 0.15), 0.12, 0.24, 0.14));
    c = min(c, clusterPoint(p, vec3(0.05, -0.36, 0.20), vec3(0.15, 0.7, 0.7), 0.10, 0.18, 0.12));
    c = min(c, clusterPoint(p, vec3(-0.05, -0.36, -0.20), vec3(-0.2, 0.75, -0.6), 0.10, 0.20, 0.12));
    c = min(c, clusterPoint(p, vec3(0.30, -0.38, -0.12), vec3(0.8, 0.5, -0.3), 0.08, 0.14, 0.10));
    d = smin(d, c, 0.05);
  } else if (id == 22){     // rose quartz rough chunk
    d = max(max(max(dot(p, normalize(vec3(1.0, 0.2, 0.1))), dot(p, normalize(vec3(-1.0, 0.3, 0.2)))),
                max(dot(p, normalize(vec3(0.2, 1.0, 0.1))), dot(p, normalize(vec3(0.1, -1.0, 0.3))))),
            max(max(max(dot(p, normalize(vec3(0.3, 0.1, 1.0))), dot(p, normalize(vec3(-0.2, 0.2, -1.0)))),
                    max(dot(p, normalize(vec3(0.7, 0.7, -0.4))), dot(p, normalize(vec3(-0.6, -0.6, 0.5))))),
                max(dot(p, normalize(vec3(0.6, -0.5, -0.6))), dot(p, normalize(vec3(-0.7, 0.6, 0.6))))));
    d = d - 0.40;
  } else if (id == 23){     // citrine point
    d = sdPoint(rotZ(p + vec3(0.0, 0.1, 0.0), -0.25), 0.26, 0.20, 0.32, 0.0);
  } else if (id == 24){     // herkimer diamond (double terminated)
    d = sdPoint(rotZ(p, 0.5), 0.30, 0.20, 0.28, 0.28);
  } else if (id == 25){     // pyrite cube cluster
    d = sdBox3(p - vec3(0.0, -0.05, 0.0), vec3(0.27));
    d = min(d, sdBox3(rotY(p - vec3(0.30, 0.20, 0.08), 0.5), vec3(0.17)));
    d = min(d, sdBox3(rotY(p - vec3(-0.27, -0.22, 0.16), -0.35), vec3(0.14)));
  } else if (id == 26){     // fluorite octahedron (truncated tips)
    vec3 q = abs(p);
    d = max((q.x + q.y + q.z - 0.74)*0.57735, max(q.x, max(q.y, q.z)) - 0.38);
  } else if (id == 27){     // selenite wand
    vec3 q = rotZ(p, 0.35);
    d = max(sdBox3(q, vec3(0.10, 0.64, 0.06)), abs(q.y) + abs(q.x)*0.7 - 0.66);
    d += 0.0035*sin(q.x*140.0);
  } else if (id == 28){     // black tourmaline (striated trigonal prism)
    vec3 q = rotZ(p, 0.22);
    vec2 c = q.xz;
    float t = max(max(dot(c, vec2(1.0, 0.0)), dot(c, vec2(-0.5, 0.866))), dot(c, vec2(-0.5, -0.866))) - 0.13;
    t = smin(t, length(c) - 0.17, -0.04);
    t += 0.006*sin(atan(c.y, c.x)*26.0);
    d = max(t, abs(q.y) - 0.56);
    d = max(d, q.y - 0.50 + length(c)*0.6);
  } else if (id == 29){     // emerald hexagonal column
    d = sdPoint(rotZ(p, -0.18), 0.25, 0.40, 0.0, 0.0) - 0.008;
  } else {                  // geode (amethyst lined, opened toward the camera)
    float outer = length(p*vec3(1.0, 1.05, 1.15)) - 0.56 + 0.02*sin(p.x*9.0)*sin(p.y*8.0);
    d = max(outer, p.z - 0.06);
    float cavity = length(p) - 0.40 + 0.045*abs(sin(p.x*22.0)*sin(p.y*19.0)*sin(p.z*21.0));
    d = max(d, -cavity);
  }
  return d;
}


// ---------- exotic & sacred shapes ----------
float ringField(vec2 q, vec2 c, float R){ return abs(length(q - c) - R); }
float sdTri2(vec2 p, vec2 p0, vec2 p1, vec2 p2){
  vec2 e0 = p1 - p0, e1 = p2 - p1, e2 = p0 - p2;
  vec2 v0 = p - p0, v1 = p - p1, v2 = p - p2;
  vec2 pq0 = v0 - e0*clamp(dot(v0, e0)/dot(e0, e0), 0.0, 1.0);
  vec2 pq1 = v1 - e1*clamp(dot(v1, e1)/dot(e1, e1), 0.0, 1.0);
  vec2 pq2 = v2 - e2*clamp(dot(v2, e2)/dot(e2, e2), 0.0, 1.0);
  float sg = sign(e0.x*e2.y - e0.y*e2.x);
  vec2 d = min(min(vec2(dot(pq0, pq0), sg*(v0.x*e0.y - v0.y*e0.x)), vec2(dot(pq1, pq1), sg*(v1.x*e1.y - v1.y*e1.x))), vec2(dot(pq2, pq2), sg*(v2.x*e2.y - v2.y*e2.x)));
  return -sqrt(d.x)*sign(d.y);
}
float segDist(vec2 p, vec2 a, vec2 b){ vec2 pa = p - a, ba = b - a; return length(pa - ba*clamp(dot(pa, ba)/dot(ba, ba), 0.0, 1.0)); }
float tetraSD(vec3 q, float r){
  float md = max(max(-q.x - q.y - q.z, q.x + q.y - q.z), max(-q.x + q.y + q.z, q.x - q.y + q.z));
  return (md - r)*0.57735;
}
float kleinF(vec3 q){
  float r2 = dot(q, q), a = r2 + 2.0*q.y - 1.0, b = r2 - 2.0*q.y - 1.0;
  return a*(b*b - 8.0*q.z*q.z) + 16.0*q.x*q.z*b;
}
float sdEllipsoid(vec3 p, vec3 r){ float k0 = length(p/r), k1 = length(p/(r*r)); return k0*(k0 - 1.0)/k1; }

float sdExotic(vec3 p, int id){
  float th = uThick;
  float tube = 0.012 + 0.012*th;
  float d = 1e5;
  if (id == 31 || id == 40){          // flower of life / seed of life
    float R = id == 31 ? 0.19 : 0.25;
    float d2 = ringField(p.xy, vec2(0.0), R);
    for (int k = 0; k < 6; k++){
      float a = float(k)*1.0471976;
      d2 = min(d2, ringField(p.xy, R*vec2(cos(a), sin(a)), R));
      if (id == 31){
        d2 = min(d2, ringField(p.xy, 2.0*R*vec2(cos(a), sin(a)), R));
        d2 = min(d2, ringField(p.xy, 1.7320508*R*vec2(cos(a + 0.5235988), sin(a + 0.5235988)), R));
      }
    }
    d2 = min(d2, ringField(p.xy, vec2(0.0), id == 31 ? 3.0*R : 2.0*R));
    if (id == 31) d2 = max(d2, length(p.xy) - 3.0*R - 0.02);
    d = length(vec2(d2, p.z)) - tube;
  } else if (id == 32){               // merkaba: two tetrahedra spinning opposite ways
    float a = uClock*0.6;
    vec3 ax = vec3(0.5773503), u = normalize(cross(ax, vec3(0.0, 0.0, 1.0))), v = cross(u, ax);
    vec3 q1 = rotY(p, a), q2 = rotY(p, -a);
    vec3 t1 = u*q1.x + ax*q1.y + v*q1.z;      // vertex of the first tetrahedron points up
    vec3 t2 = u*q2.x + ax*q2.y + v*q2.z;
    d = min(tetraSD(t1, 0.36), tetraSD(-t2, 0.36)) - 0.008;
  } else if (id == 33){               // metatron's cube
    vec2 P[13];
    P[0] = vec2(0.0);
    for (int k = 0; k < 6; k++){
      float a = float(k)*1.0471976 + 1.5707963;
      P[1 + k] = 0.22*vec2(cos(a), sin(a));
      P[7 + k] = 0.44*vec2(cos(a), sin(a));
    }
    float dc = 1e5, dl = 1e5;
    for (int i = 0; i < 13; i++){
      dc = min(dc, ringField(p.xy, P[i], 0.11));
      for (int j = i + 1; j < 13; j++) dl = min(dl, segDist(p.xy, P[i], P[j]));
    }
    d = min(length(vec2(dc, p.z)) - tube*1.1, length(vec2(dl, p.z)) - tube*0.55);
  } else if (id == 34){               // torus vortex
    vec3 q = p; q.yz = mat2(0.54, -0.84, 0.84, 0.54)*q.yz;
    vec2 tq = vec2(length(q.xz) - 0.42, q.y);
    float A = atan(q.z, q.x), B = atan(tq.y, tq.x);
    d = (length(tq) - (0.15 + 0.07*th) + 0.025*sin(B*5.0 + A*3.0 - uClock*3.0))*0.8;
  } else if (id == 35){               // gyroid inside a sphere
    float k = 9.0;
    vec3 q = p*k + vec3(0.0, uClock*0.6, 0.0);
    float g = dot(sin(q), cos(q.yzx));
    d = max(abs(g)/k*0.55 - (0.018 + 0.03*th), length(p) - 0.6);
  } else if (id == 36){               // klein bottle (figure-8 immersion)
    float sc = 5.0;
    vec3 q = rotY(p, 0.6 + uClock*0.2)*sc;
    q.yz = mat2(0.8, -0.6, 0.6, 0.8)*q.yz;
    float f = kleinF(q);
    vec2 e = vec2(0.003, 0.0);
    vec3 g = vec3(kleinF(q + e.xyy) - kleinF(q - e.xyy), kleinF(q + e.yxy) - kleinF(q - e.yxy), kleinF(q + e.yyx) - kleinF(q - e.yyx))/(2.0*e.x);
    d = (abs(f)/max(length(g), 1e-3) - (0.05 + 0.05*th))/sc*0.7;
    d = max(d, length(p) - 0.95);
  } else if (id == 37){               // mandelbulb
    float sc = 1.75;
    vec3 c = rotY(p, uClock*0.15)*sc, z = c;
    float dr = 1.0, r = 0.0, pw = 8.0 + 0.6*sin(uClock*0.25);
    for (int i = 0; i < 6; i++){
      r = length(z);
      if (r > 2.0) break;
      float theta = acos(clamp(z.y/max(r, 1e-6), -1.0, 1.0)), phi = atan(z.z, z.x);
      dr = pow(r, pw - 1.0)*pw*dr + 1.0;
      float zr = pow(r, pw);
      theta *= pw; phi *= pw;
      z = zr*vec3(sin(theta)*cos(phi), cos(theta), sin(theta)*sin(phi)) + c;
    }
    d = 0.5*log(max(r, 1e-6))*r/dr/sc;
  } else if (id == 38){               // DNA double helix
    vec3 q = rotZ(p, 0.3);
    float k = 7.0, R = 0.2;
    vec3 t = rotY(q, q.y*k);
    float strands = min(length(t.xz - vec2(R, 0.0)), length(t.xz + vec2(R, 0.0))) - (0.04 + 0.02*th);
    float yy = mod(t.y + 0.045, 0.09) - 0.045;
    float rung = max(length(vec2(yy, t.z)) - 0.014, abs(t.x) - R);
    d = max(min(strands, rung), abs(q.y) - 0.62)*0.6;
  } else if (id == 39){               // sri yantra
    float lw = 0.006 + 0.006*th, slab = 0.012 + 0.012*th;
    vec2 q = p.xy;
    float dd = 1e5;
    // four upward, five downward triangles, each on its own layer
    for (int i = 0; i < 9; i++){
      float ya, yb;
      if (i == 0){ ya = 0.50; yb = -0.40; } else if (i == 1){ ya = 0.33; yb = -0.27; }
      else if (i == 2){ ya = 0.22; yb = -0.17; } else if (i == 3){ ya = 0.12; yb = -0.06; }
      else if (i == 4){ ya = -0.52; yb = 0.42; } else if (i == 5){ ya = -0.36; yb = 0.30; }
      else if (i == 6){ ya = -0.25; yb = 0.24; } else if (i == 7){ ya = -0.15; yb = 0.17; }
      else { ya = -0.04; yb = 0.10; }
      float hw = abs(ya - yb)*0.62;
      float o = abs(sdTri2(q, vec2(0.0, ya), vec2(-hw, yb), vec2(hw, yb))) - lw;
      dd = min(dd, extrude(o, p.z - (float(i) - 4.0)*0.012, slab));
    }
    float circ = min(abs(length(q) - 0.60), abs(length(q) - 0.66)) - lw;
    vec2 aq = abs(q);
    float sq = abs(max(aq.x, aq.y) - 0.76) - lw*1.5;
    dd = min(dd, extrude(min(circ, sq), p.z, slab));
    dd = min(dd, length(p) - 0.035);
    d = dd;
  } else if (id == 41){               // vesica piscis
    float R = 0.34;
    float d2 = min(ringField(p.xy, vec2(-R*0.5, 0.0), R), ringField(p.xy, vec2(R*0.5, 0.0), R));
    float lens = max(length(p.xy - vec2(-R*0.5, 0.0)) - R, length(p.xy - vec2(R*0.5, 0.0)) - R);
    d = min(length(vec2(d2, p.z)) - tube*1.3, extrude(lens, p.z, 0.02 + 0.02*th));
  } else {                            // lotus: petals open as it forms
    float open = clamp(uMorph, 0.0, 1.0);
    float N = 8.0, sec = 6.2831853/N;
    float a = atan(p.z, p.x);
    vec3 dpet = vec3(1e5);
    for (int layer = 0; layer < 2; layer++){
      float off = layer == 0 ? 0.0 : sec*0.5;
      float an = mod(a + off, sec) - 0.5*sec;
      float rr = length(p.xz);
      vec3 q = vec3(rr*cos(an), p.y + 0.1, rr*sin(an));
      float tilt = mix(1.35, layer == 0 ? 0.35 : 0.75, open);   // radians from horizontal
      float c = cos(tilt), s2 = sin(tilt);
      vec3 l = vec3(c*q.x + s2*q.y, -s2*q.x + c*q.y, q.z);
      float L = layer == 0 ? 0.34 : 0.26;
      dpet.x = min(dpet.x, sdEllipsoid(l - vec3(L*0.95, 0.0, 0.0), vec3(L, 0.035 + 0.015*th, L*0.42)));
    }
    float pod = sdCylinder(p + vec3(0.0, 0.05, 0.0), 0.09, 0.06) - 0.02;
    d = min(dpet.x, pod);
  }
  return d;
}

float sdShape(vec3 p, int id){
  float th = uThick;
  float slab = 0.08 + 0.12*th;          // extrusion half-depth for flat shapes
  float tube = 0.07 + 0.08*th;
  // gentle sway so every shape reads in 3D
  float a = sin(uClock*0.45)*0.6;
  float ca = cos(a), sa = sin(a);
  p.xz = mat2(ca, -sa, sa, ca)*p.xz;
  float d;
  if (id == 0){            // cup
    vec3 q = p + vec3(0.08, 0.0, 0.0);
    float wall = 0.035 + 0.05*th;
    float outer = sdCylinder(q, 0.40, 0.42) - 0.02;
    float inner = sdCylinder(q - vec3(0.0, wall*1.5 + 0.02, 0.0), 0.40 - wall, 0.42);
    d = max(outer, -inner);
    float handle = sdTorusXY(q, vec2(0.42, 0.02), 0.21, tube*0.55);
    handle = max(handle, -(q.x - 0.40));
    d = min(d, handle);
  } else if (id == 1){     // star
    d = extrude(sdStar5(p.xy + vec2(0.0, 0.05), 0.72, 0.42), p.z, slab*0.8) - 0.03;
  } else if (id == 2){     // heart
    float s = 1.15;
    d = extrude(sdHeart((p.xy + vec2(0.0, 0.55))/s)*s, p.z, slab) - 0.05;
  } else if (id == 3){     // cube
    vec3 q = abs(p) - vec3(0.38);
    d = length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - 0.05;
  } else if (id == 4){     // sphere
    d = length(p) - 0.55;
  } else if (id == 5){     // pyramid
    float s = 1.25;
    d = sdPyramid(p/s + vec3(0.0, 0.42, 0.0), 0.95)*s;
  } else if (id == 6){     // ring
    d = sdTorusXY(p, vec2(0.0), 0.48, tube*1.4);
  } else if (id == 7){     // diamond
    float sec = 6.2831853/8.0;
    float an = mod(atan(p.z, p.x), sec) - 0.5*sec;
    vec2 q = vec2(length(p.xz)*cos(an), p.y + 0.08);
    float pav = dot(q - vec2(0.0, -0.58), normalize(vec2(0.68, -0.58)));
    float crown = dot(q - vec2(0.58, 0.10), normalize(vec2(1.0, 1.0)));
    d = max(max(pav, crown), max(q.x - 0.59, q.y - 0.36));
  } else if (id == 8){     // moon
    float c = max(length(p.xy) - 0.58, -(length(p.xy - vec2(0.28, 0.14)) - 0.50));
    d = extrude(c, p.z, slab) - 0.03;
  } else if (id == 9){     // lightning
    d = extrude(sdBolt(p.xy), p.z, slab*0.8) - 0.025;
  } else if (id == 10){    // cross
    float c = min(sdBox2(p.xy - vec2(0.0, -0.05), vec2(0.12, 0.68)), sdBox2(p.xy - vec2(0.0, 0.25), vec2(0.42, 0.12)));
    d = extrude(c, p.z, slab) - 0.03;
  } else if (id == 11){    // cone
    d = sdCappedCone(p + vec3(0.0, 0.08, 0.0), 0.5, 0.5, 0.0) - 0.02;
  } else if (id == 12){    // cylinder
    d = sdCylinder(p, 0.38, 0.5) - 0.04;
  } else if (id == 13){    // infinity
    d = smin(sdTorusXY(p, vec2(-0.33, 0.0), 0.27, tube), sdTorusXY(p, vec2(0.33, 0.0), 0.27, tube), 0.06);
  } else if (id == 14){    // flower
    float r = length(p.xy), an = atan(p.y, p.x);
    float petal = r - (0.30 + 0.30*abs(cos(2.5*an)));
    d = extrude(petal*0.6, p.z, slab*0.8) - 0.04;
    d = smin(d, length(p*vec3(1.0, 1.0, 1.6)) - 0.2, 0.08);
  } else if (id >= 31){
    d = sdExotic(p, id);
  } else if (id >= 20){
    d = sdStone(p, id);
  } else if (id == 16){    // tetrahedron (fire)
    vec3 q = p + vec3(0.0, 0.08, 0.0);
    q.yz = mat2(0.8, -0.6, 0.6, 0.8)*q.yz;              // tip it so edges and faces catch the light
    q.xz = mat2(0.7071, -0.7071, 0.7071, 0.7071)*q.xz;
    float md = max(max(-q.x - q.y - q.z, q.x + q.y - q.z), max(-q.x + q.y + q.z, q.x - q.y + q.z));
    d = (md - 0.50)*0.57735 - 0.015;
  } else if (id == 17){    // octahedron (air)
    vec3 q = abs(p);
    d = (q.x + q.y + q.z - 0.74)*0.57735 - 0.015;
  } else if (id == 18){    // dodecahedron (ether)
    const float PHI = 1.618034;
    vec3 q = abs(p);
    vec3 n1 = normalize(vec3(0.0, 1.0, PHI)), n2 = normalize(vec3(1.0, PHI, 0.0)), n3 = normalize(vec3(PHI, 0.0, 1.0));
    d = max(dot(q, n1), max(dot(q, n2), dot(q, n3))) - 0.45;
  } else if (id == 19){    // icosahedron (water)
    const float PHI = 1.618034, IPHI = 0.618034;
    vec3 q = abs(p);
    float a1 = dot(q, vec3(0.57735));
    float a2 = dot(q, normalize(vec3(0.0, IPHI, PHI)));
    float a3 = dot(q, normalize(vec3(IPHI, PHI, 0.0)));
    float a4 = dot(q, normalize(vec3(PHI, 0.0, IPHI)));
    d = max(max(a1, a2), max(a3, a4)) - 0.47;
  } else {                 // drop
    d = sdRoundCone(p + vec3(0.0, 0.3, 0.0), 0.36, 0.015, 0.95);
  }
  return d;
}

float sdTarget(vec3 p, int kind, int shape, int which){
  return kind == 1 ? sdShape(p, shape) : sdWord(p, which);
}

// alchemy: blend a second shape into the target
float alchemy(float a, float b, float k, int mode){
  if (mode == 1) return smin(a, b + (1.0 - k)*0.35, 0.10);                // fuse: b grows out of a
  if (mode == 2) return max(a, -(b - 0.01 + (1.0 - k)*0.35));             // carve b out of a
  if (mode == 3) return mix(a, max(a, b), k);                              // intersect: keep what both share
  return mix(a, b, k);                                                     // morph mix
}

float map(vec3 p){
  float m = uMorph;
  float t = uClock;
  // Sound cue ripple
  float ripple = uRippleAmt*sin(length(p)*17.0 - uRippleAge*11.0)*0.035*exp(-uRippleAge*1.7)*step(0.0, uRippleAge);
  // blob stretches sideways toward the word's footprint as it morphs
  vec3 pb = p;
  float sx = 1.0 + m*1.7*uStretch;
  pb.x /= sx; pb.y /= (1.0 - m*0.45*uStretch);
  float dblob = sdBlob(pb);
  if (uCrys > 0.001) dblob = mix(dblob, sdCrystal(pb), uCrys);
  dblob *= 1.0/sx;
  float d;
  if (m < 0.002) {
    d = dblob;
  } else {
    vec3 pw = p;
    // melt: letters droop and drip back down
    pw.y += uMelt*(0.10 + 0.22*(0.5 + 0.5*sin(p.x*9.0 + t*1.7)))*(1.0 - m);
    // targets: 0 = A, 1 = A's alchemy shape, 2 = B (flow), 3 = B's alchemy shape.
    // One loop with a uniform bound keeps a single copy of the shape library in the compiled shader.
    float v0 = 1e5, v1 = 1e5, v2 = 1e5, v3 = 1e5;
    for (int k = uZero; k < uFour; k++){
      if (k == 1 && uAlchMixA <= 0.001) continue;
      if (k >= 2 && uWordMix <= 0.001) break;
      if (k == 3 && uAlchMixB <= 0.001) continue;
      int kind = k == 0 ? uKindA : (k == 2 ? uKindB : 1);
      int sid = k == 0 ? uShapeA : (k == 1 ? uAlchShapeA : (k == 2 ? uShapeB : uAlchShapeB));
      float v = kind == 1 ? sdShape(pw, sid) : sdWord(pw, k >= 2 ? 1 : 0);
      if (k == 0) v0 = v; else if (k == 1) v1 = v; else if (k == 2) v2 = v; else v3 = v;
    }
    float dw = v0;
    if (uAlchMixA > 0.001) dw = alchemy(dw, v1, uAlchMixA, uAlchModeA);
    if (uWordMix > 0.001){
      float sm = smoothstep(0.0, 1.0, uWordMix);
      float db = v2;
      if (uAlchMixB > 0.001) db = alchemy(db, v3, uAlchMixB, uAlchModeB);
      // swell into goo, pull across with sticky threads, sharpen into the next target
      dw = mix(dw, db, sm) - 0.045*sin(3.14159*sm);
    }
    d = mix(dblob, dw, smoothstep(0.0, 1.0, m));
    // dense core keeps the mass connected while the letters pull out (sticky threads)
    float coreR = (0.30 + 0.25*uThick)*(1.0 - m)*0.9 - 0.04;
    float core = length(p*vec3(0.55, 1.0, 1.0)) - coreR;
    d = smin(d, core, 0.18*(1.0 - m) + 0.002);
  }
  float amp = mix(0.028 + 0.075*uBass, 0.003 + 0.010*uBass, smoothstep(0.55, 1.0, m));
  amp += 0.02*sin(3.14159*clamp(uWordMix, 0.0, 1.0));
  d += wob(p*1.6, t)*amp + ripple;
  if (uFire > 0.001) d += uFire*(0.022*sin(p.y*11.0 - t*7.0 + sin(p.x*8.0 + t*3.0)*2.0)*sin(p.x*9.0 + p.z*7.0 - t*2.0) - 0.012*smoothstep(-0.2, 0.8, p.y)*sin(t*9.0 + p.x*13.0));
  if (uFerro > 0.001){
    vec3 nd = normalize(p + vec3(1e-4));
    float th2 = acos(clamp(nd.y, -1.0, 1.0)), ph = atan(nd.z, nd.x);
    float sp = pow(max(0.0, sin(th2*13.0)*sin(ph*13.0)), 6.0);
    d -= uFerro*sp*(0.05 + 0.16*uBass + 0.015*sin(uClock*3.0));
    d *= mix(1.0, 0.5, uFerro);
  }
  return d;
}

vec3 calcNormal(vec3 p){
  vec3 n = vec3(0.0);
  for (int i = uZero; i < 4; i++){
    vec3 e = 0.5773*(2.0*vec3(float(((i + 3) >> 1) & 1), float((i >> 1) & 1), float(i & 1)) - 1.0);
    n += e*map(p + 0.0012*e);
  }
  return normalize(n);
}

float angDiff(float a, float b){ return abs(mod(a - b + PI, 2.0*PI) - PI); }
float softbox(vec3 d, float az, float aw, float y0, float y1, float s){
  float a = atan(d.z, d.x);
  float h = smoothstep(aw, aw - s, angDiff(a, az));
  float v = smoothstep(y0 - s, y0, d.y)*smoothstep(y1 + s, y1, d.y);
  return h*v;
}

vec3 env(vec3 d){
  float y = d.y;
  vec3 c = mix(vec3(0.006, 0.006, 0.008), vec3(0.03, 0.032, 0.04), smoothstep(-0.3, 0.9, y));
  c += uEnvTint*(0.35 + 0.65*smoothstep(-0.3, 0.6, y));
  float drift = uClock*0.11;
  c += vec3(1.00, 0.95, 0.88)*4.2*softbox(d, 0.9 + drift, 0.42, 0.18, 0.72, 0.06);
  c += vec3(0.70, 0.82, 1.00)*2.2*softbox(d, -2.3 + drift*0.8, 0.18, -0.05, 0.62, 0.04);
  c += vec3(1.00, 0.85, 0.70)*1.4*softbox(d, 2.6 - drift*0.6, 0.10, 0.05, 0.45, 0.03);
  c += vec3(0.9, 0.92, 1.0)*1.6*smoothstep(0.86, 0.93, y);
  // large frontal key behind the camera so faces toward the viewer catch moving reflections
  c += vec3(1.0, 0.96, 0.9)*1.1*softbox(d, 1.57 + 0.35*sin(uClock*0.13), 0.55, 0.05, 0.55, 0.12);
  c += vec3(1.0, 1.0, 1.0)*3.0*softbox(d, 1.2 + mod(uClock*0.18, 1.6), 0.05, 0.0, 0.7, 0.02);
  // Light cue: a hot strip sweeps around the studio
  if (uFlash > 0.001){
    float az = -1.8 + uFlashAge*2.6;
    c += vec3(1.0, 0.97, 0.92)*9.0*uFlash*softbox(d, az, 0.16, -0.2, 0.85, 0.05);
  }
  c += vec3(0.015, 0.013, 0.012)*smoothstep(0.0, -0.4, y);
  return c;
}

float calcAO(vec3 p, vec3 n){
  float occ = 0.0, sca = 1.0;
  for (int i = uZero; i < 4; i++){
    float h = 0.02 + 0.09*float(i);
    occ += (h - map(p + h*n))*sca;
    sca *= 0.7;
  }
  return clamp(1.0 - 2.2*occ, 0.0, 1.0);
}

float hashS(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7)))*43758.5453); }
vec3 spaceField(vec3 rd){
  vec3 col = vec3(0.0008, 0.0008, 0.0016);
  float n = sin(rd.x*3.1 + sin(rd.y*4.3))*sin(rd.y*2.7 - rd.z*3.3) + 0.5*sin(rd.z*6.1 + rd.x*5.2);
  float n2 = sin(rd.x*5.7 - rd.z*2.1 + 1.3)*sin(rd.y*6.3 + rd.x*1.7);
  col += vec3(0.05, 0.012, 0.09)*smoothstep(0.1, 1.2, n) + vec3(0.008, 0.025, 0.07)*smoothstep(0.2, 1.0, n2);
  for (int i = 0; i < 2; i++){
    float sc = i == 0 ? 220.0 : 90.0;
    vec3 cell = floor(rd*sc);
    float h = hashS(cell + float(i)*17.0);
    vec3 c = (cell + 0.5 + 0.35*(vec3(hashS(cell + 1.3), hashS(cell + 2.7), hashS(cell + 4.1)) - 0.5))/sc;
    float d = length(rd - normalize(c))*sc;
    float tw = 0.7 + 0.3*sin(uClock*(1.0 + h*3.0) + h*40.0);
    col += vec3(0.9, 0.92, 1.0)*step(i == 0 ? 0.985 : 0.995, h)*smoothstep(0.6, 0.0, d)*tw*(i == 0 ? 1.2 : 3.0);
  }
  return col;
}

vec3 shadeMat(int mat, vec3 p, vec3 n, vec3 rd, float ao){
  vec3 r = reflect(rd, n);
  float ndv = max(dot(n, -rd), 0.0);
  float fr = pow(1.0 - ndv, 5.0);
  vec3 L = normalize(vec3(0.55, 0.75, 0.45));
  float dif = max(dot(n, L), 0.0);
  float spec = pow(max(dot(r, L), 0.0), 90.0);
  vec3 er = env(r);
  vec3 col;
  if (mat == 0){            // Black Glue
    col = vec3(0.004)*dif + er*(0.05 + 0.95*fr)*ao + vec3(1.0)*spec*1.6*ao;
    col += vec3(0.02, 0.018, 0.016)*pow(1.0 - ndv, 2.0); // sticky sheen at the rim
  } else if (mat == 1){     // Liquid Glass
    vec3 rf = refract(rd, n, 1.0/1.33);
    vec3 tint = vec3(0.55, 0.82, 1.0);
    col = env(rf)*tint*0.55 + vec3(0.03, 0.07, 0.10);
    col += er*(0.08 + 0.92*fr) + vec3(0.6, 0.85, 1.0)*pow(1.0 - ndv, 3.0)*0.9 + spec*2.0;
    col *= mix(0.7, 1.0, ao);
  } else if (mat == 2){     // Liquid Plasma
    float t = uClock;
    float f1 = abs(sin(p.x*13.0 + sin(p.y*7.0 + t)*2.2 + t*0.8));
    float f2 = abs(sin(p.y*11.0 - t*1.3 + sin(p.z*9.0 + p.x*3.0)*2.0));
    float fil = pow(1.0 - f1, 14.0) + pow(1.0 - f2, 14.0);
    vec3 base = vec3(0.05, 0.0, 0.11)*(0.3 + dif);
    col = base + vec3(0.75, 0.3, 1.0)*fil*(2.4 + 2.0*uBass) + er*(0.04 + 0.6*fr)*vec3(0.8, 0.6, 1.0);
    col += vec3(0.45, 0.15, 0.9)*pow(1.0 - ndv, 2.5)*0.8 + spec*0.8;
  } else if (mat == 3){     // Liquid Gold
    vec3 F0 = vec3(1.0, 0.72, 0.33);
    vec3 F = F0 + (1.0 - F0)*fr;
    col = er*F*ao*0.95 + vec3(1.0, 0.8, 0.5)*spec*2.2*ao + F0*0.025*dif;
  } else if (mat == 4){     // Crystal
    vec3 rf = refract(rd, n, 1.0/1.6);
    col = env(rf)*uTint*0.75 + uTint*0.06 + uTint*pow(1.0 - ndv, 2.0)*0.22;
    col += er*(0.10 + 0.9*fr) + spec*3.0;
    col += mix(vec3(1.0), uTint, 0.4)*pow(max(dot(r, normalize(vec3(-0.4, 0.9, 0.2))), 0.0), 220.0)*4.0;
    col *= mix(0.6, 1.0, ao);
    if (uMetal > 0.001){
      vec3 F = uTint + (1.0 - uTint)*fr;
      col = mix(col, er*F*ao*1.4 + uTint*spec*3.0*ao + uTint*0.14*(0.3 + dif), uMetal);
    }
  } else if (mat == 5){     // Fire
    float t = uClock;
    vec3 q = p*3.2 + vec3(0.0, -t*2.4, 0.0);
    float f = 0.5 + 0.5*sin(q.x*1.7 + sin(q.y*2.3 + t)*1.5)*sin(q.y*1.9 - sin(q.z*2.1)*1.2);
    f += 0.35*(0.5 + 0.5*sin(q.x*4.1 - q.y*3.3 + t*2.0)*sin(q.z*3.7 + q.y*2.9));
    f = clamp(f*0.75 + 0.25*(1.0 - ndv), 0.0, 1.0);
    vec3 fire = mix(vec3(0.35, 0.02, 0.0), vec3(1.6, 0.45, 0.04), smoothstep(0.15, 0.6, f));
    fire = mix(fire, vec3(2.6, 1.8, 0.7), smoothstep(0.65, 0.95, f));
    col = fire*(1.2 + uBass*1.2) + vec3(2.0, 1.1, 0.3)*pow(1.0 - ndv, 2.5);
    col += er*0.05*fr;
  } else if (mat == 6){     // Water
    float t = uClock;
    vec3 wn = normalize(n + 0.08*vec3(sin(p.y*23.0 + t*2.0), sin(p.x*19.0 - t*1.7), sin(p.z*21.0 + t*1.3)));
    vec3 rr = reflect(rd, wn), rf = refract(rd, wn, 1.0/1.33);
    float fw = pow(1.0 - max(dot(wn, -rd), 0.0), 5.0);
    col = env(rf)*vec3(0.20, 0.55, 0.75)*0.8 + vec3(0.0, 0.06, 0.10);
    col += env(rr)*(0.04 + 0.96*fw) + pow(max(dot(rr, L), 0.0), 160.0)*3.0;
    float caus = pow(0.5 + 0.5*sin(p.x*17.0 + t*1.5)*sin(p.y*15.0 - t*1.2 + p.z*9.0), 8.0);
    col += vec3(0.4, 0.8, 1.0)*caus*0.35;
    col *= mix(0.7, 1.0, ao);
  } else if (mat == 7){     // Air
    float t = uClock;
    float a = atan(p.z, p.x);
    float sw = pow(abs(sin(a*3.0 + p.y*7.0 - t*2.2 + sin(p.y*3.0 + t)*1.5)), 10.0);
    float sw2 = pow(abs(sin(a*5.0 - p.y*9.0 + t*1.6)), 16.0);
    vec3 rf = refract(rd, n, 1.0/1.05);
    col = env(rf)*0.35 + vec3(0.85, 0.92, 1.0)*(sw*0.55 + sw2*0.35);
    col += vec3(0.75, 0.85, 1.0)*pow(1.0 - ndv, 2.0)*0.9 + er*0.25*fr;
  } else if (mat == 8){     // Earth
    float g = 0.5 + 0.5*sin(p.x*21.0 + sin(p.y*17.0)*2.0)*sin(p.z*19.0 + p.y*13.0);
    float g2 = 0.5 + 0.5*sin(p.x*53.0 - p.y*41.0)*sin(p.z*47.0 + p.x*29.0);
    vec3 soil = mix(vec3(0.16, 0.09, 0.045), vec3(0.34, 0.22, 0.12), g)*mix(0.75, 1.15, g2);
    float moss = smoothstep(0.35, 0.8, n.y)*smoothstep(0.45, 0.7, g);
    soil = mix(soil, vec3(0.10, 0.24, 0.06), moss);
    col = soil*(dif*1.5 + 0.18)*mix(0.4, 1.0, ao) + env(n)*soil*0.6 + er*0.03*fr;
  } else if (mat == 9){     // Ether
    float t = uClock;
    vec3 iri = 0.5 + 0.5*cos(6.2832*(vec3(0.0, 0.33, 0.67) + (1.0 - ndv)*1.2 + p.y*0.6 + t*0.08));
    col = mix(vec3(1.0, 0.92, 0.75), iri, 0.55)*(0.35 + 0.65*pow(1.0 - ndv, 1.5))*1.4;
    col += vec3(1.0, 0.95, 0.85)*spec*2.0 + er*0.3*fr;
    vec3 cell = floor(p*40.0);
    float h = fract(sin(dot(cell, vec3(127.1, 311.7, 74.7)))*43758.5453);
    col += vec3(1.0, 0.95, 0.8)*step(0.985, h)*(0.6 + 0.4*sin(t*4.0 + h*50.0))*3.0;
  } else if (mat < 20){     // Periodic table metals (10..19)
    vec3 F0; float rough = 0.05;
    vec3 nn = n;
    if (mat == 10){ F0 = vec3(1.00, 0.71, 0.29); rough = 0.05; }        // Au gold
    else if (mat == 11){ F0 = vec3(0.97, 0.95, 0.91); rough = 0.06; }   // Ag silver
    else if (mat == 12){ F0 = vec3(0.95, 0.60, 0.48); rough = 0.12; }   // Cu copper
    else if (mat == 13){                                                 // Hg mercury: liquid mirror with ripples
      F0 = vec3(0.78, 0.79, 0.80); rough = 0.0;
      nn = normalize(n + 0.05*vec3(sin(p.y*30.0 + uClock*3.0), sin(p.x*27.0 - uClock*2.5), sin(p.z*29.0 + uClock*2.0)));
    }
    else if (mat == 14){                                                 // Fe iron: dark, rough, grainy
      float gr = 0.5 + 0.5*sin(p.x*61.0 + sin(p.y*47.0))*sin(p.z*53.0 - p.y*37.0);
      F0 = vec3(0.50, 0.48, 0.46)*(0.8 + 0.25*gr); rough = 0.55;
    }
    else if (mat == 15){ F0 = vec3(0.74, 0.71, 0.66); rough = 0.16; }   // Pt platinum
    else if (mat == 16){ F0 = vec3(0.62, 0.58, 0.55); rough = 0.35; }   // Ti titanium (brushed)
    else if (mat == 17){                                                 // Bi bismuth (iridescent)
      F0 = 0.55 + 0.45*cos(6.2832*(vec3(0.0, 0.33, 0.67) + (1.0 - ndv)*1.6 + dot(floor(p*9.0), vec3(0.11, 0.23, 0.17))));
      rough = 0.03;
    }
    else if (mat == 18){ F0 = vec3(0.68, 0.70, 0.74); rough = 0.0; }    // Cr chromium
    else { F0 = vec3(0.74, 0.77, 0.84); rough = 0.22; }                  // Ga gallium
    vec3 r2 = reflect(rd, nn);
    float fr2 = pow(1.0 - max(dot(nn, -rd), 0.0), 5.0);
    vec3 F = F0 + (1.0 - F0)*fr2;
    vec3 blur = (env(normalize(r2 + nn*1.2)) + env(nn))*0.65;
    vec3 refl = mix(env(r2), blur, clamp(rough*2.2, 0.0, 1.0));
    float sp = pow(max(dot(r2, L), 0.0), mix(160.0, 12.0, rough));
    col = refl*F*ao + F0*sp*mix(3.0, 0.8, rough)*ao + F0*(0.04 + 0.35*rough)*(dif*0.8 + 0.2);
  } else if (mat == 20){    // Ferrofluid
    col = vec3(0.003)*dif + er*(0.06 + 0.94*fr)*ao + vec3(1.0)*pow(max(dot(r, L), 0.0), 140.0)*2.2*ao;
  } else if (mat == 21){    // Oil slick
    float t = uClock;
    float film = (1.0 - ndv)*1.8 + 0.45*sin(p.x*4.0 + t*0.7) + 0.35*sin(p.y*5.0 - t*0.5 + p.z*3.0);
    vec3 iri = 0.5 + 0.5*cos(6.2832*(film + vec3(0.0, 0.33, 0.67)));
    col = vec3(0.004)*dif + er*(0.05 + 0.95*fr)*ao + iri*(0.02 + 0.16*pow(1.0 - ndv, 1.5))*ao + iri*er*0.12 + spec*1.2*ao;
  } else if (mat == 22){    // Holographic foil
    float h = dot(r, vec3(1.3, 0.7, 0.9))*1.6 + p.y*1.4 + uCamAz*0.8;
    vec3 rain = 0.5 + 0.5*cos(6.2832*(h + vec3(0.0, 0.33, 0.67)));
    float stripes = pow(abs(sin(dot(p, vec3(40.0, 31.0, 23.0)))), 30.0);
    vec3 F = rain*0.85 + (1.0 - rain*0.85)*fr;
    col = er*F*1.3*ao + rain*0.18*(0.4 + dif) + rain*stripes*0.6 + spec*2.0*ao;
  } else if (mat == 23){    // Lava
    float t = uClock;
    vec3 q = p*1.0;
    float c1 = abs(sin(q.x*9.0 + sin(q.y*7.0))*sin(q.y*8.0 + sin(q.z*9.0))*sin(q.z*7.0 + sin(q.x*6.0)));
    float c2 = abs(sin(q.x*17.0 - q.z*5.0)*sin(q.y*15.0 + q.x*4.0));
    float crack = smoothstep(0.10, 0.0, c1) + 0.6*smoothstep(0.06, 0.0, c2);
    float pulse = 0.75 + 0.25*sin(t*2.0 + p.y*4.0) + 0.5*uBass;
    vec3 crust = vec3(0.035, 0.03, 0.028)*(dif*1.4 + 0.25)*ao + er*0.04*fr;
    vec3 molten = mix(vec3(1.4, 0.25, 0.02), vec3(2.6, 1.3, 0.25), clamp(crack - 0.5, 0.0, 1.0));
    col = crust + molten*clamp(crack, 0.0, 1.2)*pulse;
  } else if (mat == 24){    // Bioluminescent
    float t = uClock;
    float v1 = 1.0 - abs(sin(p.x*10.0 + sin(p.y*6.0 + t)*2.0)*sin(p.z*9.0 - p.y*4.0));
    float v2 = 1.0 - abs(sin(p.y*13.0 + sin(p.z*7.0 - t*0.7)*2.0)*sin(p.x*8.0 + p.z*5.0));
    float veins = pow(v1, 18.0) + pow(v2, 22.0);
    float pulse = 0.55 + 0.45*sin(t*3.0 - length(p)*9.0) + uBass*1.2;
    col = vec3(0.004, 0.02, 0.04)*(0.4 + dif) + er*(0.04 + 0.6*fr);
    col += vec3(0.1, 1.0, 0.85)*veins*pulse*1.6 + vec3(0.05, 0.35, 0.6)*pow(1.0 - ndv, 3.0)*0.6;
  } else if (mat == 25){    // Galaxy inside
    vec3 rf = refract(rd, n, 1.0/1.25);
    vec3 gd = rotY(rf, uClock*0.15 + length(p)*2.0);
    vec3 gal = spaceField(gd)*3.0 + vec3(0.25, 0.08, 0.45)*pow(max(0.0, 1.0 - length(p)*1.4), 2.0);
    col = gal + er*(0.05 + 0.95*fr) + spec*1.5 + vec3(0.4, 0.3, 0.9)*pow(1.0 - ndv, 3.0)*0.4;
  } else if (mat == 26){    // Opal
    vec3 base = vec3(0.80, 0.82, 0.86)*(0.35 + 0.65*dif)*mix(0.6, 1.0, ao);
    vec3 cell = floor(p*11.0 + n*1.5);
    float h = hashS(cell);
    vec3 cdir = normalize(vec3(hashS(cell + 3.1), hashS(cell + 5.7), hashS(cell + 9.3)) - 0.5);
    vec3 hue = 0.5 + 0.5*cos(6.2832*(h + vec3(0.0, 0.33, 0.67)));
    float flash = pow(max(dot(r, cdir), 0.0), 6.0);
    col = base*0.55 + hue*flash*1.4 + er*(0.04 + 0.6*fr) + spec*1.2;
  } else if (mat == 27){    // Damascus steel
    float band = 0.5 + 0.5*sin((p.y + 0.15*sin(p.x*7.0) + 0.1*sin(p.z*9.0 + p.y*4.0))*55.0);
    vec3 F0 = mix(vec3(0.40, 0.41, 0.43), vec3(0.78, 0.79, 0.80), band);
    vec3 F = F0 + (1.0 - F0)*fr;
    vec3 blur = (env(normalize(r + n*1.2)) + env(n))*0.65;
    col = mix(er, blur, 0.3)*F*ao + F0*spec*2.0*ao + F0*0.12*(dif*0.8 + 0.2);
  } else if (mat == 28){    // Liquid light
    vec3 hue = 0.5 + 0.5*cos(6.2832*(uClock*0.05 + p.y*0.4 + vec3(0.0, 0.33, 0.67)));
    col = vec3(1.7, 1.6, 1.4)*(0.55 + 0.45*pow(1.0 - ndv, 1.2)) + hue*0.25 + vec3(0.6)*uBass;
  } else {                  // Cymatic water
    float t = uClock;
    float k = 22.0 + uBass*18.0;
    float rr = length(p.xy), aa = atan(p.y, p.x);
    float pat = cos(rr*k - t*2.0)*cos(aa*6.0 + sin(t*0.5)*2.0) + 0.5*cos(p.z*k*0.7 + t);
    vec3 wn = normalize(n + 0.12*vec3(sin(rr*k)*cos(aa), sin(rr*k)*sin(aa), cos(rr*k*0.5)));
    vec3 rr2 = reflect(rd, wn), rf = refract(rd, wn, 1.0/1.33);
    float fw = pow(1.0 - max(dot(wn, -rd), 0.0), 5.0);
    col = env(rf)*vec3(0.25, 0.6, 0.8)*0.75 + vec3(0.0, 0.05, 0.09) + env(rr2)*(0.04 + 0.96*fw);
    col += vec3(0.75, 0.95, 1.0)*pow(1.0 - abs(pat)*0.5, 14.0)*0.8 + pow(max(dot(rr2, L), 0.0), 150.0)*2.5;
  }
  return col;
}

vec3 shadeAll(vec3 p, vec3 n, vec3 rd, float ao){
  vec3 col = shadeMat(uMatA, p, n, rd, ao);
  if (uMatMix > 0.001) col = mix(col, shadeMat(uMatB, p, n, rd, ao), uMatMix);
  if (uAlchTex > 0.001){
    float w = uAlchTex;
    if (uAlchStyle == 1){
      float v = 0.5 + 0.5*sin(p.x*5.0 + sin(p.y*4.0 + uClock*0.3)*2.2 + sin(p.z*6.0 + p.x*2.0)*1.6);
      v = 0.65*v + 0.35*(0.5 + 0.5*sin(p.y*13.0 + sin(p.x*9.0)*1.5 + p.z*7.0));
      w = smoothstep(1.0 - uAlchTex - 0.07, 1.0 - uAlchTex + 0.07, v);
    }
    col = mix(col, shadeMat(uMatC, p, n, rd, ao), w);
  }
  return col;
}

// inverse of the ACES curve so a picked colour shows on screen as picked
vec3 invACES(vec3 y){
  y = clamp(y, 0.0, 0.985);
  vec3 a = 2.43*y - 2.51, b = 0.59*y - 0.03, c = 0.14*y;
  return (-b - sqrt(max(b*b - 4.0*a*c, 0.0)))/(2.0*a);
}
vec3 fromDisplay(vec3 srgb){ return invACES(pow(clamp(srgb, 0.0, 1.0), vec3(2.2))); }
float hash3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7)))*43758.5453); }

vec3 background(vec3 ro, vec3 rd, vec2 uv){
  if (uBgMode == 1){
    vec3 c = uBgCol*(0.78 + 0.22*smoothstep(-0.6, 0.5, uv.y));
    c += uBgCol*0.25*exp(-dot(uv*vec2(0.8, 1.3), uv*vec2(0.8, 1.3))*6.0);
    return fromDisplay(c);
  }
  if (uBgMode == 2){
    return fromDisplay(mix(uBgCol2, uBgCol, smoothstep(-0.5, 0.5, uv.y)));
  }
  if (uBgMode == 3) return spaceField(rd);
  if (uBgMode == 4){
    vec2 suv = vUv;
    float screenA = uRes.x/uRes.y;
    vec2 sc = uBgAspect > screenA ? vec2(screenA/uBgAspect, 1.0) : vec2(1.0, uBgAspect/screenA);
    return fromDisplay(texture2D(uBgTex, (suv - 0.5)*sc + 0.5).rgb);
  }
  if (uBgMode == 5) return fromDisplay(vec3(0.0, 1.0, 0.0));
  vec3 col = mix(vec3(0.0015, 0.0015, 0.002), vec3(0.006, 0.006, 0.0075), smoothstep(-0.6, 0.6, uv.y));
  col += vec3(0.050, 0.046, 0.042)*exp(-dot(uv*vec2(0.8, 1.3) - vec2(0.0, 0.06), uv*vec2(0.8, 1.3) - vec2(0.0, 0.06))*9.0);
  return col;
}

float march(vec3 ro, vec3 rd, float tmax, out float glow){
  float t = 0.0;
  glow = 0.0;
  // bounding sphere
  float b = dot(ro, rd);
  float c = dot(ro, ro) - 2.0*2.0;
  float h = b*b - c;
  if (h < 0.0) return -1.0;
  t = max(0.0, -b - sqrt(h));
  float tEnd = min(tmax, -b + sqrt(h));
  for (int i = uZero; i < 110; i++){
    vec3 p = ro + rd*t;
    float d = map(p);
    glow += 0.012/(1.0 + d*d*260.0);
    if (d < 0.0008*t) return t;
    t += d*0.82;
    if (t > tEnd) break;
  }
  return -1.0;
}

float matW(int id){
  return ((uMatA == id ? 1.0 - uMatMix : 0.0) + (uMatB == id ? uMatMix : 0.0))*(1.0 - uAlchTex) + (uMatC == id ? uAlchTex : 0.0);
}

void main(){
  vec2 frag = vUv*uRes;
  vec2 uv = (frag - 0.5*uRes)/uRes.y;
  float ang = uCamAz + sin(uClock*0.07)*0.26*uCamDrift + uCamAng;
  float elev = clamp(uCamEl + sin(uClock*0.05)*0.05*uCamDrift, -0.2, 1.35);
  float dist = uCamDist;
  vec3 ro = vec3(sin(ang)*cos(elev), sin(elev), cos(ang)*cos(elev))*dist;
  vec3 ta = vec3(0.0, -0.02, 0.0);
  vec3 ww = normalize(ta - ro);
  vec3 uu = normalize(cross(ww, vec3(0.0, 1.0, 0.0)));
  vec3 vv = cross(uu, ww);
  vec3 rd = normalize(uv.x*uu + uv.y*vv + 0.80*ww);

  vec3 col = background(ro, rd, uv);
  float floorY = -1.05;
  float glow;
  float t = march(ro, rd, 20.0, glow);
  float tFloor = rd.y < 0.0 ? (floorY - ro.y)/rd.y : 1e9;

  bool hitObj = false, hitFloor = false;
  if (uFloorMode == 3) tFloor = 1e9;
  if (t > 0.0 && t < tFloor){
    hitObj = true;
    vec3 p = ro + rd*t;
    vec3 n = calcNormal(p);
    if (uCrys > 0.5 && uFacet > 0.5) n = normalize(floor(n*2.6 + 0.5) + n*0.15);
    float ao = calcAO(p, n);
    col = shadeAll(p, n, rd, ao);
  } else if (tFloor < 1e8){
    hitFloor = true;
    vec3 p = ro + rd*tFloor;
    float fd = length(p.xz);
    vec3 fcol = (uBgMode == 0 ? vec3(0.004, 0.004, 0.005) : col*0.5)*exp(-fd*0.35);
    // glossy floor reflection of the liquid
    vec3 rr = reflect(rd, vec3(0.0, 1.0, 0.0));
    float g2;
    float t2 = uFloorMode == 2 ? -1.0 : march(p + rr*0.01, rr, 6.0, g2);
    float fres = uFloorMode == 0 ? 0.30 + 0.5*pow(1.0 - max(rr.y, 0.0), 4.0) : 0.03 + 0.3*pow(1.0 - max(rr.y, 0.0), 4.0);
    if (t2 > 0.0){
      vec3 q = p + rr*0.01 + rr*t2;
      vec3 n2 = calcNormal(q);
      vec3 rc = shadeAll(q, n2, rr, 1.0);
      fcol += rc*fres*exp(-t2*(uFloorMode == 0 ? 0.5 : 1.6));
    } else {
      fcol += (uFloorMode == 0 ? col*0.6 : vec3(0.01))*fres;
    }
    // contact shadow
    float occ = clamp(map(p + vec3(0.0, 0.35, 0.0))/0.45, 0.0, 1.0);
    fcol *= mix(0.25, 1.0, occ);
    float fade = smoothstep(4.5, 1.2, fd);
    col = mix(col, fcol, fade);
  }
  // plasma halo
  float plasmaW = matW(2);
  float fireW = matW(5);
  float etherW = matW(9);
  float airW = matW(7);
  col += vec3(0.5, 0.2, 1.0)*glow*plasmaW*(0.6 + uBass);
  col += vec3(1.4, 0.45, 0.06)*glow*fireW*(0.9 + uBass);
  col += vec3(1.0, 0.9, 0.7)*glow*etherW*0.8;
  col += vec3(0.6, 0.7, 0.9)*glow*airW*0.35;
  float lavaW = matW(23);
  float bioW = matW(24);
  float galW = matW(25);
  float lightW = matW(28);
  col += vec3(1.3, 0.35, 0.04)*glow*lavaW*(0.6 + uBass);
  col += vec3(0.1, 0.9, 0.8)*glow*bioW*(0.4 + uBass);
  col += vec3(0.4, 0.2, 0.9)*glow*galW*0.4;
  col += vec3(1.6, 1.5, 1.3)*glow*lightW*1.4;
  plasmaW += fireW + etherW + airW + lavaW + bioW + galW + lightW;
  col *= 1.0 + uFlash*0.25;

  // tone map (ACES approx) + vignette + grain
  col = (col*(2.51*col + 0.03))/(col*(2.43*col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0/2.2));
  col *= 1.0 - 0.55*uVignette*pow(length(uv*vec2(1.25, 0.85)), 2.2);
  float gr = fract(sin(dot(frag + uClock*61.0, vec2(12.9898, 78.233)))*43758.5453);
  if (uBgMode != 5) col += (gr - 0.5)*0.018;
  else if (!hitObj && glow*plasmaW < 0.02) col = vec3(0.0, 1.0, 0.0);   // clean key colour
  gl_FragColor = vec4(col, 1.0);
}
