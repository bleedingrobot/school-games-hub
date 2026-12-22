# Bumper Car Battle: pictures and music

Config: `docs/bumper-art/config.json` (52 pictures, one try each), `docs/bumper-trophies-art/config.json` (the Golden
Bumper Trophy in bronze, silver and gold, style `epic`) and `docs/bumper-quests-art/config.json` (two quest pictures).
The cars, water rings, splashes and star bursts are drawn in code (as in the original), so the game works before any
picture is there.

## How they are made
On James's gaming PC (JamesGaming, `C:\Users\Giant\Games Hub`), with ComfyUI at `http://127.0.0.1:8188`:
1. `python scripts/game_art.py bumper paint OUT --tries 1`, the home card first. Look at every picture and repaint only the
   weak ones (wrong thing, words or letters, a second creature, cut off, scary).
2. `docs/bumper-art/picks.json` = the chosen try for each name; then `tidy` with the rembg Python.
3. The same for `bumper-trophies` (style `epic`) and `bumper-quests`.
4. Nothing over 400 KB.

What to look for:
- **Heads** (`head-*`, `boss-*`) sit in a round car seat about 40 to 90 px wide: one head, facing straight at us, no neck,
  shoulders or body, complete outline all round, happy or cheeky, never scary. White fur must not vanish when cut out.
- **Rink floors** (`floor-*`) are cut to a circle by the game: flat, seen from straight above, soft contrast, nothing standing
  on them. `floor-6`'s stripes must meet at the exact centre, because it spins.
- **Surroundings** (`around-*`): straight from above, empty middle, details only at the edges.
- **Items** (`item-*`) read at 40 px.

## Music (ACE-Step on the same PC)
Three loops in `public/bumper/music/`, 128 kbps mp3, about -18 LUFS, 55 to 90 s, no silence, clean join, and `MAKING.json`
in the shape of `public/blob/music/MAKING.json`. Model `ace_step_v1_3.5b.safetensors`, 50 steps euler, cfg 5, shift 5,
lyrics `[instrumental]`, seeds 67001 to 67003, 88 s each; keep the most even. Every prompt ends "steady unbroken groove,
continuous driving beat, no stops, no breaks, instrumental, no vocals, kids game music".
- `menu.mp3`: "sunny funfair theme, bouncy ukulele, whistling melody, hand claps, warm bass, light drums, happy and relaxed, 112 bpm"
- `battle.mp3`: "fast funny party game battle theme, slap bass, bright brass stabs, cowbell, funky drums, cheeky synth lead, high energy, 138 bpm"
- `boss.mp3`: "comic boss battle theme, big drums, tuba bassline, fairground organ riff, brass hits, exciting and silly, not scary, 146 bpm"
Check each finished file with `silencedetect n=-40dB:d=0.08`: no silence anywhere.
