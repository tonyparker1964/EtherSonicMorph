# Ether Sonic Morph

**Version:** v0.6
**Platform:** Mac, as one self-contained HTML file in Chrome

Ether Sonic Morph turns song cues into 3D motion. A dense mass of liquid stretches into a word such as **CONTROL**, a shape, a sacred geometry form or a crystal. It holds long enough to read, then melts back into a blob or flows straight into the next one. A separate caption track shows the lyrics without interrupting the 3D effect.

## Quick start

1. Open `index.html` in Chrome on your Mac. Press **Play** to see the built-in demo, or press **Import WAV…** to load your own song.
2. Under **Morph into**, choose **Word** or **Shape** and type a word such as `CONTROL`, or pick from the **Platonic solids**, **Crystals**, **Sacred & exotic**, **Elements** or **Textures** dropdowns. Press **4** where it should form. Tap again on each chorus.
3. Under **Lyric captions**, paste one line per cue and press **Load lyrics**. Press **5** as each line begins. You can also import an **LRC**, **SRT** or **VTT** file.
4. Pick a ratio, then press **Export video** for a set clip, or **● Record** to record live while you tap cues. Keep the window visible while it records.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| Space | Play or pause |
| Esc | Stop and go back to the start |
| L | Loop on or off |
| 1 / 2 / 3 | Sound, Light or Time visual cue |
| 4 | Word or shape morph cue |
| 5 | Time the next caption line |

Click outside text fields before using the shortcuts. On a phone, use the on-screen buttons.

## What it can do

**Morph targets**
- **Words:** any word, built from the liquid itself.
- **Shapes:** cup, star, heart, cube, sphere, pyramid, ring, diamond, moon, lightning, cross, cone, cylinder, infinity, flower, drop.
- **Platonic solids:** tetrahedron, cube, octahedron, dodecahedron, icosahedron.
- **Crystals:** clear quartz, amethyst, rose quartz, citrine, herkimer, pyrite, fluorite, selenite, tourmaline, emerald, geode. Each has its own shape and color.
- **Sacred & exotic:** flower of life, merkaba, Metatron's cube, torus vortex, gyroid, Klein bottle, Mandelbulb, DNA, Sri Yantra, seed of life, vesica piscis, lotus.

**Materials**
- **Liquids:** Black Glue, Liquid Glass, Liquid Plasma, Liquid Gold, Crystal.
- **Classical elements:** Fire, Water, Air, Earth, Ether.
- **Periodic table metals:** Gold, Silver, Copper, Mercury, Iron, Platinum, Titanium, Bismuth, Chromium, Gallium.
- **Exotic textures:** Ferrofluid, Oil Slick, Holographic, Lava, Bioluminescent, Galaxy Inside, Opal, Damascus Steel, Liquid Light, Cymatic Water.

**Alchemy**
- Blend a second shape into any word or shape: **Morph mix**, **Fuse**, **Carve out** or **Intersect**, with a blend amount.
- Blend a second texture: an **Even blend** or **Marbled veins**, with a blend amount.
- Set it under **⚗ Alchemy** for new cues, or per cue in the timeline editor, where changes show live.

**Timeline**
- Tap a bar on the timeline to change its word, shape, crystal, element, metal, texture or alchemy.
- **After hold:** melt back to the blob, or flow straight into the next word or shape.
- **Timeline length:** Fit song, 15, 30, 45, 60, 75 or 90 seconds, then continue, stop or loop.
- **⟲ Loop:** the whole song or the clip region.

**Look**
- **Camera:** front, low, high, overhead, three-quarter, close-up and wide, plus orbit, height, distance and drift sliders. Each cue can push in, pull back, orbit, rise or drop.
- **Background:** dark studio, studio color, gradient, space, your own image or green screen. Floor: mirror, glossy, matte or none.
- **Ratios:** 9:16, 16:9, 1:1, 4:5, 4:3, 21:9.
- **Thickness** sets how much material gathers around the center. Bass adds motion.

## Captions and export

- **Burned-in captions:** keep **Burn lyric captions into the video** on.
- **Closed captions:** turn it off and export an **SRT** or **VTT** file. **Current clip** rebases the timestamps to the clip start, **Whole song** keeps the song's timing.
- Video exports as MP4 when the browser supports it, otherwise WebM.

## Building from source

`index.html` is built from the files in `src/`:

```bash
npm install
python3 src/build.py
```

The build inlines Three.js 0.170.0, the shader and the app into one file that runs offline.

## Current limits

Runs offline and never uploads your audio. It does **not** transcribe vocals, detect choruses automatically or save cue edits between sessions, so export your work before closing. The built-in demo is a synthetic beat, not a real song. 3D needs WebGL 2; without it a simple 2D view is shown.
