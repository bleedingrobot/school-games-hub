# Blob Knight: pictures and music

Config: `docs/blob-art/config.json` (120 pictures, one try each), `docs/blob-trophies-art/config.json` (the Gloom Breaker
Trophy in bronze, silver and gold, style `epic`) and the two `quest-blob-*` pictures in `docs/quests-art/config.json`.

## How they are made
On James's gaming PC (JamesGaming, `C:\Users\Giant\Games Hub`), with ComfyUI at `http://127.0.0.1:8188`:
1. `python scripts/game_art.py blob paint OUT --tries 1`, then look at every picture and repaint only the weak ones
   (wrong thing, words or letters in it, a second creature, cut off, scary, or a white part that vanishes when cut out).
   White or very pale creatures that lose body when cut out: set `cut_by` or repaint with a stronger outline.
2. `docs/blob-art/picks.json` = the chosen try for each name; then `tidy` with the rembg Python.
3. The same for `blob-trophies` (style `epic`) and for `quests` (only `quest-blob-daily quest-blob-total`).
4. Nothing over 400 KB (floors come in 1600 and 800 px).

What to look for: every creature stands alone, faces the viewer and reads at 60 px on a dark or a light floor; it looks
grumpy, never frightening. Upright weapons (sword, chainblade, broom, hammer, leech, echo, saber) must stand straight up,
because the game turns them in the blob's hand. Floors must be empty in the middle and seen from straight above.

## Music (ACE-Step on the same PC)
Three loops in `public/blob/music/`, 128 kbps mp3, about -18 LUFS, 55 to 90 s, no silence, clean join, `MAKING.json`
in the shape of `public/fluff/music/MAKING.json`. Model `ace_step_v1_3.5b.safetensors`, 50 steps euler, cfg 5, shift 5,
lyrics `[instrumental]`, seeds 64001 to 64003, 88 s each; keep the most even. Every prompt ends "steady unbroken groove,
continuous driving beat, no stops, no breaks, instrumental, no vocals, kids game music".
- `adventure.mp3`: "bouncy fantasy dungeon adventure theme, plucky marimba, pizzicato strings, warm synth bass, light
  drums, flute melody, curious and brave, 116 bpm"
- `boss.mp3`: "heroic comic boss battle theme, driving drums, brass stabs, fast strings, bouncy bass, glockenspiel
  sparkles, exciting not scary, 144 bpm"
- `deep.mp3`: "mysterious underground dive theme, pulsing synth bass, echoing kalimba, soft choir pads, steady electronic
  drums, magical and cool, 124 bpm"
Check each finished file with `silencedetect n=-40dB:d=0.08`: no silence anywhere.

## How it was finished (22 Dec 2026)
The heroes, foes, items and blocks were cut out along their dark outlines by a small script, not by `game_art.py tidy`, so
don't run `tidy --force` on `blob`: it would bring back halos and floor shadows. `item-bow` try 5 is a repaired painting,
`item-crossbow` try 5 is drawn by hand, and the spear is mirrored. The bronze and gold trophies are the silver one recoloured.
