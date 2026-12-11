(async function(){
'use strict';
const FRAG = /*SHADER_JSON*/;
const $ = id => document.getElementById(id);
const RATIOS = {
  '9:16': [720, 1280, 'Vertical: Reels, TikTok, Shorts'], '16:9': [1280, 720, 'Widescreen: YouTube'], '1:1': [1080, 1080, 'Square'],
  '4:5': [864, 1080, 'Portrait feed post'], '4:3': [1280, 960, 'Classic'], '21:9': [1680, 720, 'Cinematic']
};
let OUT_W = 720, OUT_H = 1280, RATIO = '9:16';
const MAT_NAMES = ['Black Glue','Liquid Glass','Liquid Plasma','Liquid Gold','Crystal',
  'Fire','Water','Air','Earth','Ether',
  'Gold (Au)','Silver (Ag)','Copper (Cu)','Mercury (Hg)','Iron (Fe)','Platinum (Pt)','Titanium (Ti)','Bismuth (Bi)','Chromium (Cr)','Gallium (Ga)',
  'Ferrofluid','Oil Slick','Holographic','Lava','Bioluminescent','Galaxy Inside','Opal','Damascus Steel','Liquid Light','Cymatic Water'];
const MAT_GROUPS = [['Liquids', [0, 1, 2, 3, 4]], ['Classical elements', [5, 6, 7, 8, 9]], ['Periodic table metals', [10, 11, 12, 13, 14, 15, 16, 17, 18, 19]], ['Exotic textures', [20, 21, 22, 23, 24, 25, 26, 27, 28, 29]]];
const MAT_COLORS = ['#2d2d33','#2b5a73','#5a2a8a','#7a5a1a','#4d5280','#8a3410','#1f5f80','#5d6b78','#4a3a22','#8a7a50',
  '#7a5a1a','#6b6e73','#7a4a35','#6a6d72','#4b4d50','#6b675f','#5a5550','#5a3a7a','#606468','#6d7078',
  '#1a1a22','#3a2a4a','#5a4a8a','#8a2a08','#0f6a6a','#3a2a7a','#8a8a9a','#5a5c60','#b0a070','#2a7a9a'];
function fillMatSelectInit(){ const m = document.getElementById('matIn'); fillMatSelect(m); m.value = '0'; }
function fillMatSelect(sel){
  sel.innerHTML = '';
  MAT_GROUPS.forEach(([g, ids]) => { const og = document.createElement('optgroup'); og.label = g; ids.forEach(i => { const o = document.createElement('option'); o.value = i; o.textContent = MAT_NAMES[i]; og.append(o); }); sel.append(og); });
}
const FORM = 1.3, MELT = 1.6;
const SHAPES = [
  ['cup', 'mug', 'chalice', 'grail'], ['star', 'stars'], ['heart', 'love'], ['cube', 'box', 'square', 'hexahedron', 'earth'], ['sphere', 'ball', 'orb', 'circle'],
  ['pyramid', 'triangle'], ['ring', 'torus', 'donut', 'halo'], ['diamond', 'gem', 'jewel', 'crystal gem'], ['moon', 'crescent'],
  ['lightning', 'bolt', 'thunder', 'flash'], ['cross'], ['cone'], ['cylinder', 'pillar', 'column'], ['infinity', 'eight', 'figure eight'],
  ['flower', 'bloom'], ['drop', 'droplet', 'teardrop', 'tear'],
  ['tetrahedron', 'tetra', 'fire'], ['octahedron', 'octa', 'air'], ['dodecahedron', 'dodeca', 'ether', 'aether'], ['icosahedron', 'icosa', 'water']
];
const PLATONIC = ['tetrahedron', 'cube', 'octahedron', 'dodecahedron', 'icosahedron'];
// crystal types: shape id, colour, metallic
const STONES = [
  ['clear quartz', 20, [0.90, 0.94, 1.00], 0, ['quartz', 'clear', 'quartz point']],
  ['amethyst', 21, [0.62, 0.36, 0.98], 0, ['amethyst cluster']],
  ['rose quartz', 22, [1.00, 0.62, 0.74], 0, ['rose']],
  ['citrine', 23, [1.00, 0.72, 0.28], 0, []],
  ['herkimer', 24, [0.96, 0.98, 1.00], 0, ['herkimer diamond']],
  ['pyrite', 25, [0.86, 0.74, 0.42], 1, ['fools gold']],
  ['fluorite', 26, [0.42, 0.92, 0.78], 0, []],
  ['selenite', 27, [0.96, 0.95, 0.90], 0, ['selenite wand']],
  ['tourmaline', 28, [0.10, 0.10, 0.12], 0, ['black tourmaline']],
  ['emerald', 29, [0.18, 0.85, 0.45], 0, []],
  ['geode', 30, [0.60, 0.35, 0.95], 0, ['amethyst geode']]
];
const DEFAULT_TINT = [0.78, 0.84, 1.0];
const EXOTIC = [
  ['flower of life', 31, ['fol']], ['merkaba', 32, ['merkabah', 'star tetrahedron']], ['metatron', 33, ["metatron's cube", 'metatrons cube', 'metatron cube']],
  ['torus vortex', 34, ['vortex', 'torus field']], ['gyroid', 35, []], ['klein bottle', 36, ['klein']], ['mandelbulb', 37, ['fractal', 'mandelbrot']],
  ['dna', 38, ['helix', 'double helix']], ['sri yantra', 39, ['yantra', 'shri yantra']], ['seed of life', 40, ['seed']], ['vesica piscis', 41, ['vesica']],
  ['lotus', 42, ['lotus flower', 'padma']]
];
function stoneOf(name){ name = (name || '').toLowerCase().trim(); return STONES.find(s => s[0] === name || s[4].includes(name)) || null; }
function tintOf(c){ const s = c && c.kind === 'shape' ? stoneOf(c.word) : null; return s ? [s[2], s[3]] : [DEFAULT_TINT, 0]; }
function shapeId(name){
  name = (name || '').toLowerCase().trim();
  const st = stoneOf(name); if (st) return st[1];
  const ex = EXOTIC.find(e => e[0] === name || e[2].includes(name)); if (ex) return ex[1];
  return SHAPES.findIndex(s => s.includes(name) || s.includes(name.replace(/s$/, '')));
}
function allShapeNames(){ return SHAPES.map(s => s[0]).join(', ') + '. Crystals: ' + STONES.map(s => s[0]).join(', ') + '. Sacred & exotic: ' + EXOTIC.map(e => e[0]).join(', '); }
function shapeName(id){ const st = STONES.find(s => s[1] === id) || EXOTIC.find(e => e[1] === id); return st ? st[0] : SHAPES[id][0]; }
function label(c){
  let s = c.kind === 'shape' ? '◆ ' + c.word.toLowerCase() : c.word;
  if (c.alch){ if (c.alch.shape) s += ' ⚗ ' + c.alch.shape; if (c.alch.mat >= 0) s += (c.alch.shape ? ' + ' : ' ⚗ ') + MAT_NAMES[c.alch.mat]; }
  return s;
}
const MOVES = [['', 'Cam: none'], ['push', 'Cam: push in'], ['pull', 'Cam: pull back'], ['orbit', 'Cam: orbit'], ['rise', 'Cam: rise'], ['drop', 'Cam: drop low']];
const CAM_PRESETS = {
  front: {az: 0, el: 9, dist: 3.45}, low: {az: 0, el: -9, dist: 3.5}, high: {az: 0, el: 34, dist: 3.5},
  overhead: {az: 0, el: 72, dist: 3.7}, left: {az: -40, el: 10, dist: 3.4}, right: {az: 40, el: 10, dist: 3.4},
  close: {az: 0, el: 6, dist: 2.5}, wide: {az: 0, el: 14, dist: 4.8}
};
function camState(){ return {az: +$('camAz').value, el: +$('camEl').value, dist: +$('camDist').value, drift: +$('camDrift').value}; }
let uid = 1;

// ---------------- state ----------------
const S = {
  buffer: null, duration: 0, songName: 'Built-in demo',
  playing: false, startCtx: 0, offset: 0,
  morphs: [], cues: [], caps: [], capCursor: 0,
  thick: 0.55, quality: 0.75, loop: false,
  exporting: false
};

// ---------------- audio ----------------
const AC = new (window.AudioContext || window.webkitAudioContext)();
const master = AC.createGain();
const analyser = AC.createAnalyser(); analyser.fftSize = 2048; analyser.smoothingTimeConstant = 0.6;
const recDest = AC.createMediaStreamDestination();
master.connect(analyser); analyser.connect(AC.destination); master.connect(recDest);
let src = null;
const freq = new Uint8Array(analyser.frequencyBinCount);
let bass = 0;
let peaks = null;

// ---- loop ----
let playWin = [0, 1];
let activeLoop = null; // {a, b} while the current source is looping
function loopRange(){
  if ($('loopMode').value === 'clip'){
    const a = Math.max(0, Math.min(S.duration - 0.25, +$('clipStart').value || 0));
    const b = Math.max(a + 0.25, Math.min(S.duration, a + (+$('clipLen').value || 0)));
    return {a, b};
  }
  return {a: 0, b: S.duration};
}
function now(){
  if (!S.playing) return S.offset;
  const raw = AC.currentTime - S.startCtx + S.offset;
  if (activeLoop && raw >= activeLoop.b){ const len = activeLoop.b - activeLoop.a; return activeLoop.a + ((raw - activeLoop.b) % len); }
  return Math.min(S.duration, raw);
}
function play(){
  if (!S.buffer) return;
  AC.resume();
  if (S.offset >= S.duration - 0.02) S.offset = 0;
  src = AC.createBufferSource(); src.buffer = S.buffer; src.connect(master);
  activeLoop = null;
  playWin = viewRange(S.offset);
  const tlEnd = $('tlEnd').value;
  if (tlEnd === 'loop' && !(S.exporting && !live)){
    const L = {a: playWin[0], b: Math.min(playWin[1], S.duration)};
    if (S.offset < L.a || S.offset >= L.b - 0.02) S.offset = L.a;
    src.loop = true; src.loopStart = L.a; src.loopEnd = L.b; activeLoop = L;
  } else if (S.loop && !(S.exporting && !live)){
    const L = loopRange();
    if (S.offset < L.a || S.offset >= L.b) S.offset = L.a;
    src.loop = true; src.loopStart = L.a; src.loopEnd = L.b; activeLoop = L;
  }
  src.start(0, S.offset);
  S.startCtx = AC.currentTime; S.playing = true;
  $('playBtn').textContent = 'Pause';
}
function pause(){
  if (!S.playing) return;
  S.offset = now(); S.playing = false;
  try { src.stop(); } catch(e){}
  src = null;
  $('playBtn').textContent = 'Play';
}
function seek(t){
  const was = S.playing; if (was) pause();
  S.offset = Math.max(0, Math.min(S.duration, t));
  if (was) play();
}
function toggle(){ S.playing ? pause() : play(); }

function computePeaks(){
  const ch = S.buffer.getChannelData(0), N = 1600, step = Math.max(1, Math.floor(ch.length / N));
  peaks = new Float32Array(N);
  for (let i = 0; i < N; i++){ let m = 0; const o = i*step; for (let j = 0; j < step; j += 4){ const v = Math.abs(ch[o+j] || 0); if (v > m) m = v; } peaks[i] = m; }
}
function setBuffer(buf, name){
  pause(); S.orig = buf; S.offset = 0; S.songName = name;
  applyLength();
  $('clipLen').value = Math.min(15, Math.floor(S.duration*10)/10);
  if (+$('clipStart').value > S.duration) $('clipStart').value = 0;
}
// ---- timeline length: fit the song, or 30 / 60 / 90 s ----
function viewLen(){ const v = $('tlLen').value; return v === 'fit' ? S.duration : +v; }
function applyLength(){
  if (!S.orig) return;
  const was = S.playing, t = now(); if (was) pause();
  const v = $('tlLen').value, src0 = S.orig;
  const len = v === 'fit' ? src0.duration : Math.max(src0.duration, +v);
  if (len > src0.duration + 0.01){
    const nb = AC.createBuffer(src0.numberOfChannels, Math.ceil(len*src0.sampleRate), src0.sampleRate);
    for (let c = 0; c < src0.numberOfChannels; c++) nb.getChannelData(c).set(src0.getChannelData(c));
    S.buffer = nb;
  } else S.buffer = src0;
  S.duration = S.buffer.duration;
  S.offset = Math.min(t, S.duration);
  computePeaks();
  const extra = S.duration > src0.duration + 0.01 ? ` (song ${fmt(src0.duration)}, rest is silent)` : '';
  $('songName').textContent = S.songName + ' · ' + fmt(S.duration) + extra;
  if (was) play();
}
function viewRange(t){
  const len = Math.max(0.5, viewLen());
  if (S.duration <= len + 0.01) return [0, len];
  const start = Math.min(Math.floor(t/len)*len, S.duration - len);
  return [start, start + len];
}

// synthetic demo beat (not a real song)
async function buildDemo(){
  const total = 90, dur = 10, sr = 44100; // render one 4-bar loop, then tile it to 90 s
  const oc = new OfflineAudioContext(2, dur*sr, sr);
  const out = oc.createGain(); out.gain.value = 0.8; out.connect(oc.destination);
  const noise = oc.createBuffer(1, sr, sr); const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random()*2 - 1;
  const beat = 60/96;
  for (let b = 0; b*beat < dur; b++){
    const t = b*beat;
    // kick
    const o = oc.createOscillator(), g = oc.createGain();
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    g.gain.setValueAtTime(1.0, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.5);
    // snare on 2 and 4
    if (b % 2 === 1){
      const n = oc.createBufferSource(); n.buffer = noise; const f = oc.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.7;
      const ng = oc.createGain(); ng.gain.setValueAtTime(0.55, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      n.connect(f); f.connect(ng); ng.connect(out); n.start(t); n.stop(t + 0.25);
    }
    // hats on 8ths
    for (let h = 0; h < 2; h++){
      const th = t + h*beat/2;
      const n = oc.createBufferSource(); n.buffer = noise; const f = oc.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
      const ng = oc.createGain(); ng.gain.setValueAtTime(h ? 0.12 : 0.2, th); ng.gain.exponentialRampToValueAtTime(0.001, th + 0.05);
      n.connect(f); f.connect(ng); ng.connect(out); n.start(th); n.stop(th + 0.06);
    }
  }
  // sub bass line
  const notes = [41.2, 41.2, 49.0, 36.7];
  for (let bar = 0; bar*beat*4 < dur; bar++){
    const t = bar*beat*4, f0 = notes[bar % 4];
    const o = oc.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f0;
    const lp = oc.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 180;
    const g = oc.createGain(); g.gain.setValueAtTime(0.0, t); g.gain.linearRampToValueAtTime(0.45, t + 0.02); g.gain.setTargetAtTime(0.0, t + beat*3.6, 0.08);
    o.connect(lp); lp.connect(g); g.connect(out); o.start(t); o.stop(t + beat*4);
  }
  // dark pad
  [110, 130.8, 164.8, 196].forEach((f, i) => {
    const o = oc.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = (i - 1.5)*6;
    const g = oc.createGain(); g.gain.value = 0.035;
    o.connect(g); g.connect(out); o.start(0); o.stop(dur);
  });
  const loop = await oc.startRendering();
  const outBuf = new AudioBuffer({numberOfChannels: 2, length: total*sr, sampleRate: sr});
  for (let c = 0; c < 2; c++){
    const src = loop.getChannelData(c), dst = outBuf.getChannelData(c);
    for (let o = 0; o < dst.length; o += src.length) dst.set(src.subarray(0, Math.min(src.length, dst.length - o)), o);
    for (let i = 0; i < sr*2; i++){ dst[dst.length - 1 - i] *= i/(sr*2); }
  }
  return outBuf;
}
function loadDemoCues(){
  S.morphs = [
    {id: uid++, t: 3.75, word: 'CONTROL', mat: 0, hold: 3, move: 'push'},
    {id: uid++, t: 11.25, word: 'CONTROL', mat: 0, hold: 3, flow: true},
    {id: uid++, t: 15.0, word: 'MINE', mat: 0, hold: 0.5},
    {id: uid++, t: 18.5, word: 'CONTROL', mat: 3, hold: 2.5, move: 'orbit'}
  ];
  S.cues = [{id: uid++, t: 0.05, type: 'sound'}, {id: uid++, t: 7.5, type: 'light'}, {id: uid++, t: 15.0, type: 'time'}];
  const lines = [
    [0.6, 3.6, 'Static in the wires, I can feel it rise'],
    [3.75, 7.4, 'Take back the control'],
    [7.5, 11.1, 'Every word I swallow turns to stone'],
    [11.25, 14.9, 'Take back the control'],
    [15.0, 18.4, 'Melt it down and make it mine'],
    [18.5, 22.6, 'Control']
  ];
  S.caps = lines.map(l => ({id: uid++, in: l[0], out: l[1], text: l[2]}));
  S.capCursor = S.caps.length;
  $('lyricsIn').value = lines.map(l => l[2]).join('\n');
  renderLists();
}

// ---------------- word distance fields ----------------
const WTEX_W = 1024, WTEX_H = 256, WORD_W = 1.7, WORD_H = WORD_W*WTEX_H/WTEX_W;
const wordCache = new Map();
function edt1d(f, n, d, v, z){
  let k = 0; v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
  for (let q = 1; q < n; q++){
    let s = ((f[q] + q*q) - (f[v[k]] + v[k]*v[k]))/(2*q - 2*v[k]);
    while (s <= z[k]){ k--; s = ((f[q] + q*q) - (f[v[k]] + v[k]*v[k]))/(2*q - 2*v[k]); }
    k++; v[k] = q; z[k] = s; z[k+1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++){ while (z[k+1] < q) k++; d[q] = (q - v[k])*(q - v[k]) + f[v[k]]; }
}
function edt(grid, w, h){
  const INF = 1e20, n = Math.max(w, h);
  const f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  for (let x = 0; x < w; x++){
    for (let y = 0; y < h; y++) f[y] = grid[y*w + x];
    edt1d(f, h, d, v, z);
    for (let y = 0; y < h; y++) grid[y*w + x] = d[y];
  }
  for (let y = 0; y < h; y++){
    for (let x = 0; x < w; x++) f[x] = grid[y*w + x];
    edt1d(f, w, d, v, z);
    for (let x = 0; x < w; x++) grid[y*w + x] = Math.sqrt(d[x]);
  }
}
function wordMask(word){
  const c = document.createElement('canvas'); c.width = WTEX_W; c.height = WTEX_H;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, WTEX_W, WTEX_H);
  let size = 200;
  const font = s => `900 ${s}px "Arial Black","Helvetica Neue",Arial,sans-serif`;
  g.font = font(size);
  try { g.letterSpacing = '4px'; } catch(e){}
  const w = g.measureText(word).width;
  size = Math.min(size, size*(WTEX_W*0.9)/Math.max(1, w));
  g.font = font(size);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(word, WTEX_W/2, WTEX_H/2 + size*0.04);
  return g.getImageData(0, 0, WTEX_W, WTEX_H).data;
}
function wordField(word){
  const px = wordMask(word), N = WTEX_W*WTEX_H;
  const outside = new Float64Array(N), inside = new Float64Array(N);
  for (let i = 0; i < N; i++){ const on = px[i*4] > 127; outside[i] = on ? 0 : 1e20; inside[i] = on ? 1e20 : 0; }
  edt(outside, WTEX_W, WTEX_H); edt(inside, WTEX_W, WTEX_H);
  const sd = new Float32Array(N), scale = WORD_W/WTEX_W;
  for (let y = 0; y < WTEX_H; y++) for (let x = 0; x < WTEX_W; x++){
    const i = y*WTEX_W + x, gi = (WTEX_H - 1 - y)*WTEX_W + x; // flip for GL
    sd[gi] = (outside[i] - inside[i] + (outside[i] > 0 ? -0.5 : 0.5))*scale;
  }
  return {sd, mask: px};
}

// ---------------- renderer (3D or 2D compat) ----------------
const out = $('out'), octx = out.getContext('2d');
let R3 = null; // {renderer, scene, cam, mat}
let THREE = window.THREE;
function wordTex(word){
  word = (word || '').toUpperCase().trim() || ' ';
  if (wordCache.has(word)) return wordCache.get(word);
  const f = wordField(word);
  let tex = null;
  if (R3){
    const half = new Uint16Array(f.sd.length);
    for (let i = 0; i < half.length; i++) half[i] = THREE.DataUtils.toHalfFloat(f.sd[i]);
    tex = new THREE.DataTexture(half, WTEX_W, WTEX_H, THREE.RedFormat, THREE.HalfFloatType);
    tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
  }
  const entry = {tex, mask: f.mask, word};
  wordCache.set(word, entry);
  return entry;
}
function init3D(){
  if (!THREE) throw new Error('Three.js missing');
  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl2', {antialias: false, alpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance'});
  if (!gl) throw new Error('WebGL 2 unavailable');
  const renderer = new THREE.WebGLRenderer({canvas: cv, context: gl});
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    uRes: {value: new THREE.Vector2(540, 960)}, uTime: {value: 0}, uClock: {value: 0},
    uMorph: {value: 0}, uMelt: {value: 0}, uBass: {value: 0}, uThick: {value: 0.55},
    uMatA: {value: 0}, uMatB: {value: 0}, uMatMix: {value: 0}, uCrys: {value: 0},
    uWord: {value: null}, uWord2: {value: null}, uWordMix: {value: 0}, uKindA: {value: 0}, uKindB: {value: 0}, uShapeA: {value: 0}, uShapeB: {value: 0}, uStretch: {value: 1}, uTint: {value: new THREE.Vector3(0.78, 0.84, 1.0)}, uBgMode: {value: 0}, uBgCol: {value: new THREE.Vector3(0.1, 0.1, 0.3)}, uBgCol2: {value: new THREE.Vector3(0, 0, 0)}, uBgTex: {value: null}, uBgAspect: {value: 1}, uEnvTint: {value: new THREE.Vector3(0, 0, 0)}, uFloorMode: {value: 1}, uVignette: {value: 1}, uMetal: {value: 0}, uFire: {value: 0}, uFerro: {value: 0}, uAlchShapeA: {value: 0}, uAlchMixA: {value: 0}, uAlchModeA: {value: 0}, uAlchShapeB: {value: 0}, uAlchMixB: {value: 0}, uAlchModeB: {value: 0}, uMatC: {value: 0}, uZero: {value: 0}, uFour: {value: 4}, uAlchTex: {value: 0}, uAlchStyle: {value: 0}, uFacet: {value: 1}, uWordSize: {value: new THREE.Vector2(WORD_W, WORD_H)},
    uCamAz: {value: 0}, uCamEl: {value: 0.16}, uCamDist: {value: 3.45}, uCamDrift: {value: 1}, uRippleAge: {value: -1}, uRippleAmt: {value: 0}, uFlash: {value: 0}, uFlashAge: {value: 0}, uCamAng: {value: 0}
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: FRAG, depthTest: false, depthWrite: false
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  R3 = {renderer, scene, cam, mat, uniforms, canvas: cv};
  uniforms.uWord.value = uniforms.uWord2.value = wordTex('CONTROL').tex;
  resize3D();
  renderer.render(scene, cam);
  const progs = renderer.info.programs || [];
  if (progs.some(p => p.diagnostics && p.diagnostics.runnable === false)) throw new Error('shader failed to compile');
  const e = gl.getError(); if (e === gl.CONTEXT_LOST_WEBGL) throw new Error('context lost');
  cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); R3 = null; setMode(); });
}
function resize3D(){
  if (!R3) return;
  const w = Math.round(OUT_W*S.quality), h = Math.round(OUT_H*S.quality);
  R3.renderer.setSize(w, h, false);
  R3.uniforms.uRes.value.set(w, h);
}
function setMode(){
  $('modePill').textContent = R3 ? '3D · WebGL 2' : '2D compatibility mode';
  $('modePill').title = R3 ? '' : 'WebGL 2 could not start, so 3D word morphs are off. The 2D view is a stand-in.';
}
try { init3D(); } catch(err){ console.warn('3D unavailable:', err); R3 = null; }
setMode();

// ---------------- background ----------------
const BG_MODES = {studio: 0, color: 1, gradient: 2, space: 3, image: 4, green: 5};
const FLOORS = {mirror: 0, glossy: 1, matte: 2, none: 3};
let bgImg = null, bgTex = null, bgAvg = [0, 0, 0];
const hex3 = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)/255);
const lin = c => c.map(v => Math.pow(v, 2.2));
function applyBg(u){
  const mode = $('bgMode').value;
  let m = BG_MODES[mode] ?? 0;
  if (m === 4 && !bgTex) m = 0;
  const c1 = hex3($('bgCol').value), c2 = hex3($('bgCol2').value);
  u.uBgMode.value = m;
  u.uBgCol.value.set(...c1); u.uBgCol2.value.set(...c2);
  if (bgTex){ u.uBgTex.value = bgTex; u.uBgAspect.value = bgImg.width/bgImg.height; }
  else if (!u.uBgTex.value) u.uBgTex.value = u.uWord.value; // any valid texture
  let tint = [0, 0, 0];
  if (m === 1) tint = lin(c1).map(v => v*0.08);
  else if (m === 2) tint = lin(c1).map((v, i) => (v + lin(c2)[i])*0.04);
  else if (m === 3) tint = [0.006, 0.003, 0.012];
  else if (m === 4) tint = lin(bgAvg).map(v => v*0.08);
  u.uEnvTint.value.set(...tint);
  u.uFloorMode.value = m === 5 ? 3 : (FLOORS[$('floorMode').value] ?? 1);
  u.uVignette.value = m === 0 || m === 3 ? 1 : m === 5 ? 0 : 0.3;
}
function syncBgUi(){
  const m = $('bgMode').value;
  $('bgColRow').classList.toggle('hidden', !(m === 'color' || m === 'gradient'));
  $('bgCol2Wrap').classList.toggle('hidden', m !== 'gradient');
  $('bgImgRow').classList.toggle('hidden', m !== 'image');
  $('floorRow').classList.toggle('hidden', m === 'green');
  $('bgNote').textContent = m === 'green' ? 'Pure green (#00FF00) with no floor, vignette or grain, so you can key it out in your video editor and put anything behind the liquid.'
    : m === 'image' && !bgImg ? 'Choose an image from your Mac.' : '';
}
function loadBgImage(file){
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const max = 2048, s = Math.min(1, max/Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width*s); c.height = Math.round(img.height*s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const one = document.createElement('canvas'); one.width = one.height = 1; const og = one.getContext('2d'); og.drawImage(c, 0, 0, 1, 1);
    const d = og.getImageData(0, 0, 1, 1).data; bgAvg = [d[0]/255, d[1]/255, d[2]/255];
    bgImg = c;
    if (R3){ if (bgTex) bgTex.dispose(); bgTex = new THREE.CanvasTexture(c); bgTex.colorSpace = THREE.NoColorSpace; bgTex.minFilter = THREE.LinearFilter; bgTex.generateMipmaps = false; bgTex.needsUpdate = true; }
    $('bgImgName').textContent = file.name; URL.revokeObjectURL(url); syncBgUi();
  };
  img.onerror = () => { $('bgNote').textContent = 'Could not open that image. Try a JPG or PNG.'; };
  img.src = url;
}

// ---------------- timeline evaluation ----------------
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x*x*(3 - 2*x);
function morphEnv(c, t){
  const a = t - c.t;
  if (a < 0) return {m: 0, melt: 0};
  if (a < FORM) return {m: ease(a/FORM), melt: 0};
  if (a < FORM + c.hold) return {m: 1, melt: 0};
  const b = (a - FORM - c.hold)/MELT;
  if (b < 1) return {m: 1 - ease(b), melt: Math.min(1, b*1.6)};
  return {m: 0, melt: 0};
}
function evalScene(t){
  let best = null, bm = 0, bmelt = 0, next = null, wmix = 0;
  const sorted = S.morphs.slice().sort((a, b) => a.t - b.t);
  // cues that melt back to the blob: strongest envelope wins
  sorted.forEach((c, i) => {
    const nx = sorted[i+1];
    if (c.flow && nx && t >= nx.t) return;            // handed over to the next word
    const flowIn = i > 0 && sorted[i-1].flow;
    const a = t - c.t;
    let e;
    if (flowIn && a >= 0 && a < FORM) e = {m: 1, melt: 0};
    else if (c.flow && nx && a >= FORM) e = {m: 1, melt: 0}; // hold until the next word arrives
    else e = morphEnv(c, t);
    if (e.m > bm || (e.m === bm && e.m > 0)){
      bm = e.m; bmelt = e.melt; best = c;
      if (flowIn && a >= 0 && a < FORM){ next = c; best = sorted[i-1]; wmix = ease(a/FORM); }
      else { next = null; wmix = 0; }
    }
  });
  // material: from the most recent cue that has started; crossfade over 0.8 s
  let cur = null, prev = null;
  for (const c of sorted){ if (c.t <= t){ prev = cur; cur = c; } }
  const defMat = +$('matIn').value;
  let matA = cur ? cur.mat : defMat, matB = matA, mix = 0;
  if (cur){
    const pm = prev ? prev.mat : defMat;
    const a = (t - cur.t)/0.8;
    if (a < 1 && pm !== cur.mat){ matA = pm; matB = cur.mat; mix = ease(a); }
  }
  // alchemy texture blend comes from the cue that drives the material
  let matC = 0, alchTex = 0, alchStyle = 0;
  if (cur && cur.alch && cur.alch.mat >= 0){
    matC = cur.alch.mat; alchStyle = cur.alch.style === 'veins' ? 1 : 0;
    alchTex = cur.alch.texMix*ease(Math.min(1, Math.max(0, (t - cur.t)/0.8)));
  }
  const w = id => ((matA === id ? 1 - mix : 0) + (matB === id ? mix : 0))*(1 - alchTex) + (matC === id ? alchTex : 0);
  const crys = w(4), fire = w(5), ferro = w(20);
  // visual cues
  let rip = -1, ripAmt = 0, flash = 0, flashAge = 0, cam = 0;
  for (const c of S.cues){
    const age = t - c.t; if (age < 0) continue;
    if (c.type === 'sound' && age < 3){ rip = age; ripAmt = 1; }
    if (c.type === 'light' && age < 1.8){ flash = Math.max(flash, Math.exp(-age*1.6)); flashAge = age; }
    if (c.type === 'time' && age < 3.2){ cam += Math.sin(Math.PI*age/3.2)*0.55; }
  }
  // per-cue camera move, driven by the active word cue
  let mv = {az: 0, el: 0, dist: 1};
  if (best && best.move && bm > 0){
    const life = FORM + best.hold + MELT, prog = Math.max(0, Math.min(1, (t - best.t)/life));
    if (best.move === 'push') mv.dist = 1 - 0.15*bm;
    else if (best.move === 'pull') mv.dist = 1 + 0.38*bm;
    else if (best.move === 'orbit') mv.az = (prog - 0.5)*1.1*Math.min(1, bm*2);
    else if (best.move === 'rise') mv.el = 0.38*bm;
    else if (best.move === 'drop') mv.el = -0.26*bm;
  }
  const fallback = {kind: 'word', word: ($('wordIn').value || 'CONTROL').toUpperCase()};
  const A = best || cur || fallback;
  let tint = DEFAULT_TINT, metal = 0;
  if (cur){
    const [tc, mc] = tintOf(cur), [tp, mp] = tintOf(prev);
    const k = ease(Math.min(1, Math.max(0, (t - cur.t)/0.8)));
    tint = tc.map((v, i) => tp[i] + (v - tp[i])*k); metal = mp + (mc - mp)*k;
  }
  const MODES = {mix: 0, fuse: 1, carve: 2, intersect: 3};
  const alchOf = c => (c && c.alch && c.alch.shape && shapeId(c.alch.shape) >= 0) ? {sid: shapeId(c.alch.shape), mix: c.alch.shapeMix, mode: MODES[c.alch.mode] || 0} : {sid: 0, mix: 0, mode: 0};
  const alchA = alchOf(best || cur), alchB = alchOf(next || best || cur);
  return {alchA, alchB, matC, alchTex, alchStyle, ferro, fire, tint, metal, mv, A, B: next, wmix, word: label(A), word2: next ? label(next) : null, m: bm, melt: bmelt, matA, matB, mix, crys, rip, ripAmt, flash, flashAge, cam};
}
function activeCaption(t){
  for (const c of S.caps) if (c.in != null && c.out != null && t >= c.in && t < c.out) return c;
  return null;
}

// ---------------- drawing ----------------
let clockBase = performance.now();
function updateBass(){
  analyser.getByteFrequencyData(freq);
  const binHz = AC.sampleRate/analyser.fftSize;
  const n = Math.max(2, Math.round(140/binHz));
  let s = 0; for (let i = 1; i <= n; i++) s += freq[i];
  const v = S.playing ? Math.max(0, (s/n/255 - 0.35)/0.65) : 0;
  bass += (v - bass)*(v > bass ? 0.5 : 0.12);
}
function draw2DCompat(sc, clock){
  const g = octx, W = OUT_W, H = OUT_H, mode = $('bgMode').value;
  const bg = g.createLinearGradient(0, 0, 0, H);
  if (mode === 'color'){ bg.addColorStop(0, $('bgCol').value); bg.addColorStop(1, $('bgCol').value); }
  else if (mode === 'gradient'){ bg.addColorStop(0, $('bgCol').value); bg.addColorStop(1, $('bgCol2').value); }
  else if (mode === 'green'){ bg.addColorStop(0, '#00ff00'); bg.addColorStop(1, '#00ff00'); }
  else { bg.addColorStop(0, '#08080a'); bg.addColorStop(1, '#030304'); }
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (mode === 'image' && bgImg){ const s = Math.max(W/bgImg.width, H/bgImg.height); g.drawImage(bgImg, (W - bgImg.width*s)/2, (H - bgImg.height*s)/2, bgImg.width*s, bgImg.height*s); }
  const cols = [['#2a2a2e','#020202'],['#cfeeff','#2a5d7a'],['#d39bff','#2a0844'],['#ffe3a3','#7a4a10'],['#eef2ff','#5a5f90']];
  const cc = cols[sc.matB] || cols[0];
  const R = (150 + 110*S.thick)*(1 + bass*0.15)*(1 - sc.m*0.6);
  g.save(); g.translate(W/2, H*0.47);
  if (R > 4){
    g.beginPath();
    for (let i = 0; i <= 64; i++){
      const a = i/64*Math.PI*2;
      const r = R*(1 + 0.08*Math.sin(a*3 + clock) + 0.05*Math.sin(a*5 - clock*1.3) + bass*0.06*Math.sin(a*7));
      const x = Math.cos(a)*r*(1 + sc.m*1.5), y = Math.sin(a)*r;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    const gr = g.createRadialGradient(-R*0.3, -R*0.4, R*0.1, 0, 0, R*1.3); gr.addColorStop(0, cc[0]); gr.addColorStop(1, cc[1]);
    g.fillStyle = gr; g.fill();
  }
  if (sc.m > 0.01){
    g.globalAlpha = sc.m; g.fillStyle = cc[0];
    g.font = `900 ${Math.round(110 - sc.word.length*4)}px "Arial Black",Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (sc.word2){ g.globalAlpha = sc.m*(1 - sc.wmix); g.fillText(sc.word.toUpperCase(), 0, 0); g.globalAlpha = sc.m*sc.wmix; g.fillText(sc.word2.toUpperCase(), 0, 0); }
    else g.fillText(sc.word.toUpperCase(), 0, sc.melt*30);
  }
  g.restore(); g.globalAlpha = 1;
}
function wrap(g, text, maxW){
  const words = text.split(/\s+/), lines = []; let line = '';
  for (const w of words){ const tst = line ? line + ' ' + w : w; if (g.measureText(tst).width > maxW && line){ lines.push(line); line = w; } else line = tst; }
  if (line) lines.push(line);
  return lines;
}
function drawCaption(t){
  const c = activeCaption(t); if (!c || !c.text) return;
  const fade = Math.min(1, (t - c.in)/0.15, (c.out - t)/0.15);
  const g = octx;
  g.save(); g.globalAlpha = Math.max(0, fade);
  const k = Math.min(OUT_W, OUT_H)/720;
  g.font = `700 ${Math.round(44*k)}px -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const lines = wrap(g, c.text, Math.min(OUT_W*0.84, 1000*k)), lh = 56*k, h = lines.length*lh + 28*k;
  let wmax = 0; lines.forEach(l => wmax = Math.max(wmax, g.measureText(l).width));
  const y0 = OUT_H*(OUT_W > OUT_H ? 0.84 : 0.80) - h/2;
  g.fillStyle = 'rgba(0,0,0,0.5)';
  const bw = wmax + 48*k, bx = (OUT_W - bw)/2;
  g.beginPath(); g.roundRect(bx, y0, bw, h, 16*k); g.fill();
  g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,0.8)'; g.shadowBlur = 8;
  lines.forEach((l, i) => g.fillText(l, OUT_W/2, y0 + 14*k + lh/2 + i*lh));
  g.restore();
}
function frame(){
  const t = now();
  const clock = (performance.now() - clockBase)/1000;
  updateBass();
  const sc = evalScene(t);
  if (R3){
    const u = R3.uniforms;
    u.uTime.value = t; u.uClock.value = clock; u.uMorph.value = sc.m; u.uMelt.value = sc.melt;
    u.uBass.value = bass; u.uThick.value = S.thick;
    u.uMatA.value = sc.matA; u.uMatB.value = sc.matB; u.uMatMix.value = sc.mix; u.uCrys.value = sc.crys;
    u.uAlchShapeA.value = sc.alchA.sid; u.uAlchMixA.value = sc.alchA.mix; u.uAlchModeA.value = sc.alchA.mode;
    u.uAlchShapeB.value = sc.alchB.sid; u.uAlchMixB.value = sc.alchB.mix; u.uAlchModeB.value = sc.alchB.mode;
    u.uMatC.value = sc.matC; u.uAlchTex.value = sc.alchTex; u.uAlchStyle.value = sc.alchStyle; u.uFire.value = sc.fire; u.uFerro.value = sc.ferro;
    const isShape = c => c && c.kind === 'shape' && shapeId(c.word) >= 0;
    if (sc.m > 0){
      u.uKindA.value = isShape(sc.A) ? 1 : 0; u.uShapeA.value = Math.max(0, shapeId(sc.A.word));
      if (!u.uKindA.value) u.uWord.value = wordTex(sc.A.word).tex;
      const B = sc.B || sc.A;
      u.uKindB.value = isShape(B) ? 1 : 0; u.uShapeB.value = Math.max(0, shapeId(B.word));
      u.uWord2.value = u.uKindB.value ? u.uWord.value : wordTex(B.word).tex;
      const st = k => k ? 0.12 : 1;
      u.uStretch.value = st(u.uKindA.value) + (st(u.uKindB.value) - st(u.uKindA.value))*sc.wmix;
    }
    u.uWordMix.value = sc.wmix;
    applyBg(u);
    u.uTint.value.set(sc.tint[0], sc.tint[1], sc.tint[2]); u.uMetal.value = sc.metal;
    u.uFacet.value = (u.uKindA.value === 1 && u.uShapeA.value >= 16 && sc.m > 0.5) ? 0 : 1;
    u.uRippleAge.value = sc.rip; u.uRippleAmt.value = sc.ripAmt; u.uFlash.value = sc.flash; u.uFlashAge.value = sc.flashAge; u.uCamAng.value = sc.cam;
    const D2R = Math.PI/180, cam = camState();
    u.uCamAz.value = cam.az*D2R + sc.mv.az; u.uCamEl.value = cam.el*D2R + sc.mv.el;
    u.uCamDist.value = cam.dist*sc.mv.dist; u.uCamDrift.value = cam.drift;
    R3.renderer.render(R3.scene, R3.cam);
    octx.drawImage(R3.canvas, 0, 0, OUT_W, OUT_H);
  } else {
    draw2DCompat(sc, clock);
  }
  if (!S.exporting || $('burnIn').checked) drawCaption(t);
  if (S.playing && t >= S.duration - 0.005 && !S.exporting){ pause(); S.offset = S.duration; }
  if (S.playing && !S.exporting && $('tlEnd').value === 'stop' && t >= Math.min(playWin[1], S.duration) - 0.03){ pause(); S.offset = playWin[0]; }
  drawTimeline(t);
  $('time').textContent = fmt(t) + ' / ' + fmt(S.duration);
  if (S.exporting) exportTick(t);
  requestAnimationFrame(frame);
}

// ---------------- timeline ----------------
const tl = $('tl'), tg = tl.getContext('2d');
function drawTimeline(t){
  const dpr = window.devicePixelRatio || 1, W = tl.clientWidth, H = tl.clientHeight;
  if (tl.width !== Math.round(W*dpr)){ tl.width = Math.round(W*dpr); tl.height = Math.round(H*dpr); }
  tg.setTransform(dpr, 0, 0, dpr, 0, 0);
  tg.clearRect(0, 0, W, H);
  const [v0, v1] = viewRange(t), VL = v1 - v0, X = s => (s - v0)/VL*W;
  tlView = [v0, v1];
  // clip region
  const cs = +$('clipStart').value || 0, cl = +$('clipLen').value || 0;
  tg.fillStyle = 'rgba(201,164,106,0.08)'; tg.fillRect(X(cs), 0, X(cs + cl) - X(cs), H);
  // timeline loop / stop markers
  const tlEndV = $('tlEnd').value;
  if (tlEndV !== 'continue'){
    const xe = X(Math.min(v1, S.duration));
    tg.fillStyle = tlEndV === 'loop' ? '#6fb7ff' : '#e0645a';
    tg.fillRect(Math.max(0, xe - 3), 0, 3, H);
    if (tlEndV === 'loop'){ tg.fillRect(0, 0, 3, H); }
  }
  // loop region
  if (S.loop){
    const L = loopRange(), xa = X(L.a), xb = X(L.b);
    tg.fillStyle = 'rgba(111,183,255,0.10)'; tg.fillRect(xa, 0, xb - xa, H);
    tg.fillStyle = '#6fb7ff'; tg.fillRect(xa, 0, 2, H); tg.fillRect(xb - 2, 0, 2, H);
    tg.fillRect(xa, 0, 8, 2); tg.fillRect(xb - 8, 0, 8, 2); tg.fillRect(xa, H - 2, 8, 2); tg.fillRect(xb - 8, H - 2, 8, 2);
  }
  // waveform
  const wy = 30, wh = 24;
  if (peaks){
    tg.fillStyle = '#4a4a55';
    for (let i = 0; i < W; i++){ const ts = v0 + i/W*VL; const p = ts < S.duration ? (peaks[Math.floor(ts/S.duration*peaks.length)] || 0) : 0; const h = Math.max(1, p*wh); tg.fillRect(i, wy - h, 1, h*2); }
  }
  // time ruler
  tg.font = '10px -apple-system,Arial';
  const step = VL <= 30 ? 1 : VL <= 90 ? 5 : VL <= 240 ? 10 : 30, labelEvery = VL <= 30 ? 5 : VL <= 90 ? 10 : VL <= 240 ? 30 : 60;
  for (let s = Math.ceil(v0/step)*step; s <= v1 + 0.001; s += step){
    const x = X(s), big = Math.abs(s/labelEvery - Math.round(s/labelEvery)) < 1e-6;
    tg.fillStyle = big ? '#77757a' : '#3c3b40'; tg.fillRect(x, H - (big ? 10 : 5), 1, big ? 10 : 5);
    if (big && x < W - 24) tg.fillText(s >= 60 ? fmt(s).replace(/\.00$/, '') : s + 's', x + 3, H - 2);
  }
  if (S.duration > VL + 0.01){ tg.fillStyle = '#6d6b67'; tg.fillText(`${fmt(v0).replace(/\.00$/, '')}–${fmt(v1).replace(/\.00$/, '')} of ${fmt(S.duration).replace(/\.\d\d$/, '')}`, W - 110, 10); }
  // labels
  tg.font = '10px -apple-system,Arial'; tg.fillStyle = '#6d6b67';
  
  // visual cues
  const cc = {sound: '#6fb7ff', light: '#ffe08a', time: '#9cff9c'};
  for (const c of S.cues){ tg.fillStyle = cc[c.type]; tg.fillRect(X(c.t) - 1, 2, 3, 56); tg.fillText(c.type[0].toUpperCase(), X(c.t) + 4, 10); }
  // morphs
  morphSpans(W).forEach(({c, x0, x1, flows}) => {
    tg.fillStyle = MAT_COLORS[c.mat] || '#2d2d33';
    tg.fillRect(x0, 60, Math.max(2, x1 - x0), 18);
    if (editing === c){ tg.strokeStyle = '#c9a46a'; tg.lineWidth = 2; tg.strokeRect(x0 + 1, 61, Math.max(2, x1 - x0) - 2, 16); }
    tg.save(); tg.beginPath(); tg.rect(x0, 60, Math.max(2, x1 - x0 - 3), 18); tg.clip();
    tg.fillStyle = '#e9e7e3'; tg.fillText(label(c) + (flows ? ' →' : ''), x0 + 3, 73); tg.restore();
    if (flows){ tg.fillStyle = '#c9a46a'; tg.fillRect(x1 - 2, 60, 2, 18); }
  });
  // captions
  S.caps.forEach((c, i) => {
    if (c.in == null) return;
    const x0 = X(c.in), x1 = X(c.out != null ? c.out : c.in + 0.5);
    tg.fillStyle = i % 2 ? '#3a3430' : '#463d33'; tg.fillRect(x0, 82, Math.max(2, x1 - x0 - 1), 22);
    tg.save(); tg.beginPath(); tg.rect(x0, 82, Math.max(2, x1 - x0 - 2), 22); tg.clip();
    tg.fillStyle = '#e9e7e3'; tg.fillText(c.text, x0 + 3, 96); tg.restore();
  });
  // playhead
  tg.fillStyle = '#c9a46a'; tg.fillRect(X(t) - 1, 0, 2, H);
}
let dragging = false;
let tlView = [0, 1];
function morphSpans(W){
  const v0 = tlView[0], VL = (tlView[1] - tlView[0]) || 1, X = s => (s - v0)/VL*W;
  const ms = S.morphs.slice().sort((a, b) => a.t - b.t);
  return ms.map((c, i) => {
    const nx = ms[i+1], flows = !!(c.flow && nx);
    return {c, flows, x0: X(c.t), x1: flows ? X(nx.t) : X(c.t + FORM + c.hold + MELT)};
  });
}
// ---- edit a morph cue right on the timeline ----
let editing = null;
function openTlEdit(c, xPx){
  editing = c;
  const box = $('tlEdit');
  $('tlKind').value = c.kind || 'word';
  setTlWordMode();
  $('tlWord').value = c.kind === 'shape' ? c.word.toLowerCase() : c.word;
  $('tlMat').value = c.mat;
  writeAlch('tl', c.alch || null);
  $('tlAlch').open = !!c.alch;
  $('tlMsg').textContent = '';
  box.classList.remove('hidden');
  const wrap = $('bottom').getBoundingClientRect(), tr = tl.getBoundingClientRect();
  const left = Math.max(0, Math.min(tr.left - wrap.left + xPx - 20, wrap.width - box.offsetWidth - 4));
  box.style.left = left + 'px';
  box.style.top = Math.max(8 - wrap.top, tr.top - wrap.top - box.offsetHeight - 6) + 'px';
  $('tlWord').focus(); $('tlWord').select();
}
function setTlWordMode(){
  const sh = $('tlKind').value === 'shape', w = $('tlWord');
  w.style.textTransform = sh ? 'none' : 'uppercase';
  if (sh) w.setAttribute('list', 'shapeList'); else w.removeAttribute('list');
  w.placeholder = sh ? 'cup, star, heart…' : 'Word';
}
function closeTlEdit(){ editing = null; $('tlEdit').classList.add('hidden'); }
function applyTlEdit(){
  const c = editing; if (!c) return;
  const kind = $('tlKind').value, v = $('tlWord').value.trim();
  if (kind === 'shape'){
    const id = shapeId(v);
    if (id < 0){ $('tlMsg').textContent = `No “${v}” shape. Try: ${allShapeNames()}.`; return; }
    c.word = shapeName(id);
  } else { if (!v){ $('tlMsg').textContent = 'Type a word.'; return; } c.word = v.toUpperCase(); wordTex(c.word); }
  c.kind = kind; c.mat = +$('tlMat').value;
  closeTlEdit(); renderLists();
}
$('tlKind').addEventListener('change', () => {
  setTlWordMode();
  const sh = $('tlKind').value === 'shape';
  if (sh && shapeId($('tlWord').value) < 0) $('tlWord').value = 'star';
  $('tlMsg').textContent = sh ? 'Shapes: ' + allShapeNames() + '.' : '';
});
$('tlOk').onclick = applyTlEdit;
$('tlCancel').onclick = closeTlEdit;
$('tlDel').onclick = () => { if (!editing) return; S.morphs = S.morphs.filter(x => x !== editing); closeTlEdit(); renderLists(); };
$('tlWord').addEventListener('keydown', e => { if (e.key === 'Enter') applyTlEdit(); if (e.key === 'Escape') closeTlEdit(); });
fillMatSelect($('tlMat')); fillMatSelectInit();

tl.addEventListener('pointerdown', e => {
  const r = tl.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  if (y >= 56 && y <= 82 && !S.exporting){
    const hit = morphSpans(r.width).reverse().find(s => x >= s.x0 - 4 && x <= Math.max(s.x1, s.x0 + 24));
    if (hit){ openTlEdit(hit.c, x); return; }
  }
  if (editing) closeTlEdit();
  dragging = true; tl.setPointerCapture(e.pointerId); seekFromEvent(e);
});
tl.addEventListener('pointermove', e => { if (dragging) seekFromEvent(e); });
tl.addEventListener('pointerup', () => dragging = false);
function seekFromEvent(e){ if (S.exporting) return; const r = tl.getBoundingClientRect(); const f = Math.max(0, Math.min(1, (e.clientX - r.left)/r.width)); seek(tlView[0] + f*(tlView[1] - tlView[0])); }

// ---------------- lists / editing ----------------
function fmt(s){ s = Math.max(0, s || 0); const m = Math.floor(s/60), r = s - m*60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(2); }
function numInput(val, on, step){ const i = document.createElement('input'); i.type = 'number'; i.step = step || 0.01; i.min = 0; i.value = val == null ? '' : (+val).toFixed(2); i.addEventListener('change', () => { on(i.value === '' ? null : +i.value); }); return i; }
function del(on){ const b = document.createElement('button'); b.className = 'x'; b.textContent = '×'; b.title = 'Delete'; b.onclick = on; return b; }
function jump(t){ const b = document.createElement('button'); b.className = 'small'; b.textContent = '▸'; b.title = 'Jump here'; b.onclick = () => seek(t()); return b; }
function renderLists(){
  // morphs
  const ml = $('morphList'); ml.innerHTML = '';
  S.morphs.sort((a, b) => a.t - b.t).forEach(c => {
    const d = document.createElement('div'); d.className = 'item';
    d.append(jump(() => c.t), numInput(c.t, v => { c.t = v || 0; renderLists(); }));
    const k = document.createElement('select'); k.title = 'Word or shape';
    [['word', 'Word'], ['shape', 'Shape']].forEach(([v, n]) => { const o = document.createElement('option'); o.value = v; o.textContent = n; k.append(o); });
    k.value = c.kind || 'word';
    const w = document.createElement('input'); w.type = 'text'; w.maxLength = 14;
    const sync = () => { w.value = c.kind === 'shape' ? c.word.toLowerCase() : c.word; w.style.textTransform = c.kind === 'shape' ? 'none' : 'uppercase'; if (c.kind === 'shape') w.setAttribute('list', 'shapeList'); else w.removeAttribute('list'); w.style.borderColor = ''; };
    const apply = () => {
      const v = w.value.trim();
      if (c.kind === 'shape'){
        const id = shapeId(v);
        if (id < 0){ w.style.borderColor = 'var(--danger)'; w.title = 'Not in the shape library: ' + allShapeNames(); return; }
        c.word = shapeName(id); w.title = '';
      } else c.word = v.toUpperCase() || 'CONTROL';
      sync();
    };
    k.addEventListener('change', () => { c.kind = k.value; if (c.kind === 'shape' && shapeId(c.word) < 0) c.word = 'star'; if (c.kind === 'word' && shapeId(c.word) >= 0 && c.word === c.word.toLowerCase()) c.word = c.word.toUpperCase(); sync(); });
    w.addEventListener('change', apply);
    sync();
    d.append(k);
    const s = document.createElement('select'); fillMatSelect(s); s.value = c.mat;
    s.addEventListener('change', () => c.mat = +s.value);
    const h = numInput(c.hold, v => c.hold = Math.max(0.25, v || 0.25), 0.25); h.title = 'Hold (s), used when it melts to the blob'; h.style.width = '56px';
    const f = document.createElement('select'); f.title = 'After hold';
    [['0', '→ blob'], ['1', '→ next']].forEach(([v, n]) => { const o = document.createElement('option'); o.value = v; o.textContent = n; f.append(o); });
    f.value = c.flow ? '1' : '0'; f.addEventListener('change', () => { c.flow = f.value === '1'; });
    const mvSel = document.createElement('select'); mvSel.title = 'Camera move during this word';
    MOVES.forEach(([v, n]) => { const o = document.createElement('option'); o.value = v; o.textContent = n; mvSel.append(o); });
    mvSel.value = c.move || ''; mvSel.addEventListener('change', () => c.move = mvSel.value);
    d.append(w, s, h, f, mvSel, del(() => { S.morphs = S.morphs.filter(x => x !== c); renderLists(); }));
    ml.append(d);
  });
  if (!S.morphs.length) ml.innerHTML = '<div class="muted">No morph cues yet. Press 4 where the word should form.</div>';
  // cues
  const cl = $('cueList'); cl.innerHTML = '';
  S.cues.sort((a, b) => a.t - b.t).forEach(c => {
    const d = document.createElement('div'); d.className = 'item';
    const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = {sound: 'S', light: 'L', time: 'T'}[c.type];
    const name = document.createElement('span'); name.textContent = {sound: 'Sound', light: 'Light', time: 'Time'}[c.type]; name.style.flex = '1';
    d.append(tag, jump(() => c.t), numInput(c.t, v => { c.t = v || 0; renderLists(); }), name, del(() => { S.cues = S.cues.filter(x => x !== c); renderLists(); }));
    cl.append(d);
  });
  // captions
  const pl = $('capList'); pl.innerHTML = '';
  S.caps.forEach((c, i) => {
    const d = document.createElement('div'); d.className = 'item' + (i === S.capCursor ? ' next' : '');
    const tx = document.createElement('input'); tx.type = 'text'; tx.value = c.text; tx.addEventListener('change', () => c.text = tx.value);
    const a = numInput(c.in, v => c.in = v), b = numInput(c.out, v => c.out = v);
    a.title = 'In (s)'; b.title = 'Out (s)'; a.style.width = b.style.width = '64px';
    d.append(jump(() => c.in || 0), a, b, tx, del(() => { S.caps.splice(i, 1); if (S.capCursor > i) S.capCursor--; renderLists(); }));
    pl.append(d);
  });
  const nx = S.caps[S.capCursor];
  $('nextInfo').textContent = S.caps.length ? (nx ? `Next line (5): “${nx.text}”` : 'All lines timed. Edit in/out times below, or Load lyrics to start over.') : 'Paste lyrics and press Load lyrics, or import a timed file.';
}

function addMorph(){
  const kind = $('kindIn').value;
  let word = ($('wordIn').value || '').trim();
  if (kind === 'shape'){
    const id = shapeId(word);
    if (id < 0){ $('morphMsg').textContent = `“${word}” isn't in the shape library yet. Try: ${allShapeNames()}.`; return; }
    word = shapeName(id);
  } else { word = word.toUpperCase() || 'CONTROL'; wordTex(word); }
  $('morphMsg').textContent = '';
  S.morphs.push({id: uid++, t: +now().toFixed(2), kind, word, mat: +$('matIn').value, hold: Math.max(0.25, +$('holdIn').value || 3), flow: $('afterIn').value === '1', move: $('moveIn').value, alch: readAlch('p')});
  renderLists();
}
function addCue(type){ S.cues.push({id: uid++, t: +now().toFixed(2), type}); renderLists(); }
function timeNext(){
  if (S.capCursor >= S.caps.length) return;
  const t = +now().toFixed(2), c = S.caps[S.capCursor];
  for (let j = S.capCursor - 1; j >= 0; j--){ const p = S.caps[j]; if (p.in != null){ if (p.out == null || p.out > t) p.out = t; break; } }
  c.in = t; c.out = Math.min(S.duration || t + 4, t + 4);
  S.capCursor++;
  renderLists();
  const items = $('capList').children; if (items[S.capCursor]) items[S.capCursor].scrollIntoView({block: 'nearest'});
}

// ---------------- caption import / export ----------------
function parseTime(s){
  s = s.trim().replace(',', '.');
  const p = s.split(':').map(Number);
  if (p.some(isNaN)) return null;
  return p.length === 3 ? p[0]*3600 + p[1]*60 + p[2] : p.length === 2 ? p[0]*60 + p[1] : p[0];
}
function parseCaptions(text, name){
  text = text.replace(/\r/g, '').replace(/^﻿/, '');
  const res = [];
  if (/\.lrc$/i.test(name) || /^\s*\[\d+:\d+/m.test(text) && !/-->/.test(text)){
    for (const line of text.split('\n')){
      const tags = [...line.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
      if (!tags.length) continue;
      const tx = line.replace(/\[[^\]]*\]/g, '').trim();
      for (const m of tags) res.push({in: +m[1]*60 + +m[2], out: null, text: tx});
    }
    res.sort((a, b) => a.in - b.in);
    res.forEach((c, i) => c.out = res[i+1] ? res[i+1].in : c.in + 4);
    return res.filter(c => c.text);
  }
  for (const block of text.split(/\n\s*\n/)){
    const lines = block.split('\n').filter(l => l.trim() !== '');
    const k = lines.findIndex(l => l.includes('-->'));
    if (k < 0) continue;
    const [a, b] = lines[k].split('-->');
    const tin = parseTime(a), tout = parseTime(b.trim().split(/\s+/)[0]);
    const tx = lines.slice(k + 1).join(' ').replace(/<[^>]+>/g, '').trim();
    if (tin != null && tout != null && tx) res.push({in: tin, out: tout, text: tx});
  }
  return res;
}
function stamp(s, vtt){
  s = Math.max(0, s); const h = Math.floor(s/3600), m = Math.floor(s%3600/60), sec = Math.floor(s%60), ms = Math.round((s - Math.floor(s))*1000);
  const p = (n, l) => String(n).padStart(l, '0');
  return `${p(h,2)}:${p(m,2)}:${p(sec,2)}${vtt ? '.' : ','}${p(Math.min(ms,999),3)}`;
}
function captionsForScope(){
  const scope = document.querySelector('input[name=scope]:checked').value;
  const timed = S.caps.filter(c => c.in != null && c.out != null && c.out > c.in && c.text).sort((a, b) => a.in - b.in);
  if (scope === 'song') return timed.map(c => ({in: c.in, out: c.out, text: c.text}));
  const cs = +$('clipStart').value || 0, ce = cs + (+$('clipLen').value || 0);
  return timed.filter(c => c.out > cs && c.in < ce).map(c => ({in: Math.max(c.in, cs) - cs, out: Math.min(c.out, ce) - cs, text: c.text}));
}
function download(blob, name){
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
}
function baseName(){ return 'EtherSonicMorph-' + (S.songName || 'song').replace(/\.[^.]+$/, '').replace(/[^A-Za-z0-9 _-]+/g, '').trim().replace(/\s+/g, '-'); }
function exportSubs(vtt){
  const caps = captionsForScope();
  if (!caps.length){ $('nextInfo').textContent = 'No timed captions in that range to export.'; return; }
  let s = vtt ? 'WEBVTT\n\n' : '';
  caps.forEach((c, i) => { s += (vtt ? '' : (i + 1) + '\n') + stamp(c.in, vtt) + ' --> ' + stamp(c.out, vtt) + '\n' + c.text + '\n\n'; });
  download(new Blob([s], {type: vtt ? 'text/vtt' : 'application/x-subrip'}), baseName() + (vtt ? '.vtt' : '.srt'));
}

// ---------------- video export ----------------
let rec = null, recChunks = [], expEnd = 0, expMime = '';
function pickMime(){
  const c = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  for (const m of c) if (window.MediaRecorder && MediaRecorder.isTypeSupported(m)) return m;
  return '';
}
let live = false;
function startExport(isLive){
  if (S.exporting || !S.buffer) return;
  live = !!isLive;
  if (!window.MediaRecorder){ $('status').textContent = 'This browser cannot record video. Use Chrome.'; return; }
  const cs = Math.max(0, Math.min(S.duration - 0.5, +$('clipStart').value || 0));
  const len = Math.max(0.5, Math.min(S.duration - cs, +$('clipLen').value || 15));
  expEnd = live ? Infinity : cs + len;
  expMime = pickMime();
  const stream = new MediaStream([...out.captureStream(30).getVideoTracks(), ...recDest.stream.getAudioTracks()]);
  recChunks = [];
  rec = new MediaRecorder(stream, expMime ? {mimeType: expMime, videoBitsPerSecond: 8e6, audioBitsPerSecond: 192e3} : undefined);
  rec.ondataavailable = e => { if (e.data && e.data.size) recChunks.push(e.data); };
  rec.onstop = finishExport;
  pause(); if (!live) S.offset = cs;
  if (S.offset >= S.duration - 0.05) S.offset = 0;
  recStart = S.offset;
  S.exporting = true;
  S.burnLive = $('burnIn').checked;
  $('recBtn').textContent = '■ Stop'; $('recBtn').classList.add('on');
  $('saveLink').classList.add('hidden');
  $('exportBtn').disabled = true; $('cancelExp').classList.remove('hidden'); $('ratioIn').disabled = true;
  AC.resume().then(() => { rec.start(250); play(); });
}
let recStart = 0;
function exportTick(t){
  $('status').textContent = live ? `Recording live… ${fmt(t - recStart)}. Tap cues as you go, press ● Stop or Space to finish.`
    : `Recording… ${fmt(Math.max(0, t - recStart))} of ${fmt(expEnd - recStart)}. Keep this window visible.`;
  if (t >= expEnd || t >= S.duration - 0.01 || !S.playing) stopExport(false);
}
let cancelled = false;
function stopExport(cancel){
  if (!S.exporting) return;
  cancelled = cancel; S.exporting = false;
  pause();
  if (rec && rec.state !== 'inactive') rec.stop();
}
function finishExport(){
  $('ratioIn').disabled = false;
  $('exportBtn').disabled = false; $('cancelExp').classList.add('hidden');
  $('recBtn').textContent = '● Record'; $('recBtn').classList.remove('on');
  if (cancelled){ $('status').textContent = 'Export cancelled.'; return; }
  const type = (rec.mimeType || expMime || 'video/webm').split(';')[0];
  const blob = new Blob(recChunks, {type});
  const ext = type.includes('mp4') ? 'mp4' : 'webm';
  const a = $('saveLink');
  if (a.href.startsWith('blob:')) URL.revokeObjectURL(a.href);
  a.href = URL.createObjectURL(blob);
  a.download = `${baseName()}-${RATIO.replace(':', 'x')}-${recStart.toFixed(1)}s.${ext}`;
  a.textContent = `Save video (${ext.toUpperCase()}, ${(blob.size/1048576).toFixed(1)} MB)`;
  a.classList.remove('hidden');
  $('status').textContent = `Done. ${OUT_W} × ${OUT_H} (${RATIO}) ${ext.toUpperCase()}${ext === 'webm' ? ' (this Chrome cannot record MP4)' : ''}. Downloading to your Downloads folder; use the link if it didn't start.`;
  a.click();
}

// ---------------- wiring ----------------
$('playBtn').onclick = toggle;
function stopAll(){
  if (S.exporting){ stopExport(false); }   // finishes and saves the recording
  pause();
  S.offset = S.loop ? loopRange().a : 0;
}
$('stopBtn').onclick = stopAll;
function restartIfPlaying(){ if (S.playing && !S.exporting){ const t = now(); pause(); S.offset = t; play(); } }
$('tlEnd').onchange = () => { if ($('tlEnd').value === 'loop' && S.loop) setLoop(false); restartIfPlaying(); };
$('tlLen').onchange = () => { applyLength(); if (+$('clipStart').value > S.duration) $('clipStart').value = 0; restartIfPlaying(); };
const ELEMS = [[5, 'Fire'], [6, 'Water'], [7, 'Air'], [8, 'Earth'], [9, 'Ether']];
const METALS = [[10, 'Au'], [11, 'Ag'], [12, 'Cu'], [13, 'Hg'], [14, 'Fe'], [15, 'Pt'], [16, 'Ti'], [17, 'Bi'], [18, 'Cr'], [19, 'Ga']];
function setRatio(key){
  const r = RATIOS[key]; if (!r || S.exporting) return;
  RATIO = key; OUT_W = r[0]; OUT_H = r[1];
  out.width = OUT_W; out.height = OUT_H;
  resize3D();
  const q = $('quality').options;
  [0.5, 0.75, 1].forEach((f, i) => { q[i].textContent = ['Fast', 'Balanced', 'Full'][i] + ` (${Math.round(OUT_W*f)}×${Math.round(OUT_H*f)})`; });
  $('ratioInfo').textContent = `${OUT_W} × ${OUT_H} · ${r[2]}`;
  $('exportBtn').textContent = `Export ${key} video`;
  if (!S.exporting) $('status').textContent = `${OUT_W} × ${OUT_H} (${key}). Keep this window visible during export.`;
}
$('ratioIn').onchange = e => setRatio(e.target.value);
setRatio('9:16');
$('bgMode').onchange = syncBgUi;
$('bgImgBtn').onclick = () => $('bgImgIn').click();
$('bgImgIn').onchange = e => { const f = e.target.files[0]; if (f) loadBgImage(f); e.target.value = ''; };
syncBgUi();
function setLoop(on){
  S.loop = on;
  if (on && $('tlEnd').value === 'loop') $('tlEnd').value = 'continue';
  $('loopBtn').classList.toggle('on', on);
  $('loopBtn').textContent = on ? '⟲ Loop on' : '⟲ Loop';
  if (S.playing && !S.exporting){ const t = now(); pause(); S.offset = t; play(); }
}
$('loopBtn').onclick = () => setLoop(!S.loop);
$('loopMode').onchange = () => { if (S.loop) setLoop(true); };
['clipStart', 'clipLen'].forEach(id => $(id).addEventListener('change', () => { if (S.loop && $('loopMode').value === 'clip') setLoop(true); }));
$('importBtn').onclick = () => $('fileIn').click();
$('fileIn').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  $('songName').textContent = 'Decoding ' + f.name + '…';
  try {
    const buf = await AC.decodeAudioData(await f.arrayBuffer());
    setBuffer(buf, f.name);
    S.morphs = []; S.cues = []; S.caps.forEach(c => { c.in = null; c.out = null; }); S.capCursor = 0;
    renderLists();
  } catch(err){ $('songName').textContent = 'Could not decode ' + f.name + '. Try a 16- or 24-bit WAV.'; }
  e.target.value = '';
};
$('demoBtn').onclick = async () => { setBuffer(await buildDemo(), 'Built-in demo (synthetic beat)'); loadDemoCues(); };
$('quality').onchange = e => { S.quality = +e.target.value; resize3D(); };
$('thickIn').oninput = e => { S.thick = +e.target.value; $('thickVal').textContent = S.thick.toFixed(2); };
$('addMorph').onclick = addMorph;
function showCam(){ $('camAzV').textContent = $('camAz').value + '°'; $('camElV').textContent = $('camEl').value + '°'; $('camDistV').textContent = (+$('camDist').value).toFixed(1); $('camDriftV').textContent = (+$('camDrift').value).toFixed(2); }
$('camPreset').onchange = e => { const p = CAM_PRESETS[e.target.value]; if (!p) return; $('camAz').value = p.az; $('camEl').value = p.el; $('camDist').value = p.dist; showCam(); };
['camAz', 'camEl', 'camDist', 'camDrift'].forEach(id => $(id).addEventListener('input', () => { if (id !== 'camDrift') $('camPreset').value = 'custom'; showCam(); }));
showCam();
$('cueS').onclick = () => addCue('sound'); $('cueL').onclick = () => addCue('light'); $('cueT').onclick = () => addCue('time');
$('loadLyrics').onclick = () => {
  const lines = $('lyricsIn').value.split('\n').map(l => l.trim()).filter(Boolean);
  S.caps = lines.map(text => ({id: uid++, in: null, out: null, text})); S.capCursor = 0; renderLists();
};
$('timeNext').onclick = timeNext;
$('importCap').onclick = () => $('capFile').click();
$('capFile').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  const caps = parseCaptions(await f.text(), f.name);
  if (!caps.length){ $('nextInfo').textContent = 'No timed lines found in ' + f.name + '.'; e.target.value = ''; return; }
  S.caps = caps.map(c => ({id: uid++, ...c})); S.capCursor = S.caps.length;
  $('lyricsIn').value = caps.map(c => c.text).join('\n');
  renderLists(); e.target.value = '';
};
$('expSrt').onclick = () => exportSubs(false);
$('expVtt').onclick = () => exportSubs(true);
$('clipFromHead').onclick = () => $('clipStart').value = now().toFixed(2);
$('exportBtn').onclick = () => startExport(false);
$('recBtn').onclick = () => S.exporting ? stopExport(false) : startExport(true);
$('cancelExp').onclick = () => stopExport(true);
$('wordIn').addEventListener('change', () => { if ($('kindIn').value === 'word') wordTex($('wordIn').value); });
$('kindIn').addEventListener('change', () => {
  const sh = $('kindIn').value === 'shape', w = $('wordIn');
  w.style.textTransform = sh ? 'none' : 'uppercase';
  if (sh){ w.setAttribute('list', 'shapeList'); if (shapeId(w.value) < 0) w.value = 'cup'; w.placeholder = 'cup, star, heart…'; }
  else { w.removeAttribute('list'); if (shapeId(w.value) >= 0) w.value = 'CONTROL'; w.placeholder = 'Word'; }
  $('morphMsg').textContent = sh ? 'Shapes: ' + allShapeNames() + '.' : '';
});
(() => { const dl = $('shapeList'); [...SHAPES.map(s => s[0]), ...STONES.map(s => s[0]), ...EXOTIC.map(e => e[0])].forEach(n => { const o = document.createElement('option'); o.value = n; dl.append(o); }); })();

// ---------------- dropdown pickers + alchemy ----------------
const PLATONIC_LIST = ['tetrahedron', 'cube', 'octahedron', 'dodecahedron', 'icosahedron'];
const SHAPE_GROUPS = [
  ['Shapes', SHAPES.slice(0, 16).map(s => s[0])],
  ['Platonic solids', PLATONIC_LIST],
  ['Crystals', STONES.map(s => s[0])],
  ['Sacred & exotic', EXOTIC.map(e => e[0])]
];
const ALCH_MODES = [['mix', 'Morph mix'], ['fuse', 'Fuse'], ['carve', 'Carve out'], ['intersect', 'Intersect']];
const cap = s => s.replace(/\b\w/g, c => c.toUpperCase());
function opts(list, placeholder){ return (placeholder ? `<option value="">${placeholder}</option>` : '') + list.map(([v, n]) => `<option value="${v}">${n}</option>`).join(''); }
function groupedShapes(placeholder){
  return (placeholder ? `<option value="">${placeholder}</option>` : '') + SHAPE_GROUPS.map(([g, l]) => `<optgroup label="${g}">${l.map(n => `<option value="${n}">${cap(n)}</option>`).join('')}</optgroup>`).join('');
}
function groupedMats(placeholder, groups){
  return (placeholder ? `<option value="-1">${placeholder}</option>` : '') + MAT_GROUPS.filter(g => !groups || groups.includes(g[0])).map(([g, ids]) => `<optgroup label="${g}">${ids.map(i => `<option value="${i}">${MAT_NAMES[i]}</option>`).join('')}</optgroup>`).join('');
}
const PICKERS = {
  plat: PLATONIC_LIST.map(n => [n, cap(n)]),
  crys: STONES.map(s => [s[0], cap(s[0])]),
  exo: EXOTIC.map(e => [e[0], cap(e[0])]),
  elem: [5, 6, 7, 8, 9].map(m => [m, MAT_NAMES[m]]),
  metal: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map(m => [m, MAT_NAMES[m]]),
  tex: [20, 21, 22, 23, 24, 25, 26, 27, 28, 29].map(m => [m, MAT_NAMES[m]])
};
const PICK_LABEL = {plat: 'Platonic solids…', crys: 'Crystals…', exo: 'Sacred & exotic…', elem: 'Elements…', metal: 'Metals…', tex: 'Textures…'};
// panel pickers
['plat', 'crys', 'exo', 'elem', 'tex'].forEach(k => {
  const sel = $('pick_' + k); sel.innerHTML = opts(PICKERS[k], PICK_LABEL[k]);
  sel.addEventListener('change', () => {
    const v = sel.value; if (v === '') return;
    if (k === 'elem' || k === 'tex'){
      $('matIn').value = v; $('morphMsg').textContent = MAT_NAMES[v] + ' selected. New cues will use it.';
    } else {
      $('kindIn').value = 'shape'; $('kindIn').dispatchEvent(new Event('change'));
      $('wordIn').value = v; if (k === 'crys') $('matIn').value = '4';
      $('morphMsg').textContent = 'Press Add morph at playhead (or 4) to place the ' + v + '.';
    }
    sel.value = '';
  });
});
// timeline editor pickers (apply straight away)
['plat', 'crys', 'exo', 'elem', 'metal', 'tex'].forEach(k => {
  const sel = $('tlpick_' + k); sel.innerHTML = opts(PICKERS[k], PICK_LABEL[k]);
  sel.addEventListener('change', () => {
    const v = sel.value; sel.value = ''; if (v === '' || !editing) return;
    if (k === 'elem' || k === 'metal' || k === 'tex'){ editing.mat = +v; $('tlMat').value = v; renderLists(); return; }
    $('tlKind').value = 'shape'; setTlWordMode(); $('tlWord').value = v; if (k === 'crys') $('tlMat').value = '4';
    applyTlEdit();
  });
});
// alchemy controls (panel = for new cues, editor = live on the selected cue)
function fillAlch(prefix){
  $(prefix + 'AlchShape').innerHTML = groupedShapes('No shape blend');
  $(prefix + 'AlchMode').innerHTML = opts(ALCH_MODES);
  $(prefix + 'AlchMat').innerHTML = groupedMats('No texture blend');
  $(prefix + 'AlchStyle').innerHTML = opts([['even', 'Even blend'], ['veins', 'Marbled veins']]);
}
fillAlch('p'); fillAlch('tl');
function readAlch(prefix){
  const shape = $(prefix + 'AlchShape').value, mat = +$(prefix + 'AlchMat').value;
  if (!shape && mat < 0) return null;
  return {shape, shapeMix: +$(prefix + 'AlchShapeMix').value, mode: $(prefix + 'AlchMode').value,
          mat, texMix: +$(prefix + 'AlchTexMix').value, style: $(prefix + 'AlchStyle').value};
}
function writeAlch(prefix, a){
  $(prefix + 'AlchShape').value = a ? a.shape : '';
  $(prefix + 'AlchShapeMix').value = a ? a.shapeMix : 0.5;
  $(prefix + 'AlchMode').value = a ? a.mode : 'mix';
  $(prefix + 'AlchMat').value = a ? a.mat : -1;
  $(prefix + 'AlchTexMix').value = a ? a.texMix : 0.5;
  $(prefix + 'AlchStyle').value = a ? a.style : 'even';
  showAlchVals(prefix);
}
function showAlchVals(prefix){
  $(prefix + 'AlchShapeMixV').textContent = Math.round(+$(prefix + 'AlchShapeMix').value*100) + '%';
  $(prefix + 'AlchTexMixV').textContent = Math.round(+$(prefix + 'AlchTexMix').value*100) + '%';
}
['p', 'tl'].forEach(prefix => {
  ['AlchShape', 'AlchShapeMix', 'AlchMode', 'AlchMat', 'AlchTexMix', 'AlchStyle'].forEach(f => $(prefix + f).addEventListener('input', () => {
    showAlchVals(prefix);
    if (prefix === 'tl' && editing){ editing.alch = readAlch('tl'); renderLists(); }
  }));
});
writeAlch('p', null);
$('pAlchClear').onclick = () => writeAlch('p', null);
$('tlAlchClear').onclick = () => { writeAlch('tl', null); if (editing){ editing.alch = null; renderLists(); } };

document.addEventListener('keydown', e => {
  const tag = (document.activeElement && document.activeElement.tagName) || '';
  if (/INPUT|TEXTAREA|SELECT/.test(tag) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (S.exporting && !live && e.code !== 'Space' && e.key !== 'Escape') return;
  if (e.code === 'Space'){ e.preventDefault(); if (S.exporting){ if (live) stopExport(false); return; } if (tag === 'BUTTON') document.activeElement.blur(); toggle(); }
  else if (e.key === '1') addCue('sound');
  else if (e.key === '2') addCue('light');
  else if (e.key === '3') addCue('time');
  else if (e.key === '4') addMorph();
  else if (e.key === '5') timeNext();
  else if (e.key === 'Escape'){ stopAll(); }
  else if (e.key === 'l' || e.key === 'L'){ if (!S.exporting) setLoop(!S.loop); }
});

// ---------------- boot ----------------
setBuffer(await buildDemo(), 'Built-in demo (synthetic beat)');
loadDemoCues();
wordTex('CONTROL');
window.__versecue = {S, seek, evalScene, now, R3: () => R3};
requestAnimationFrame(frame);
})();
