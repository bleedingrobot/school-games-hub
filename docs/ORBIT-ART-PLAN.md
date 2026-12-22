# Spellbound Orbit: pictures and music

The game itself is pixel art made in code (wizards, foes, planets, spells), as in the original. Painted on top of that:

| Config | Pictures | Style |
|---|---|---|
| `docs/orbit-art/config.json` | home card, 5 skies (shown as pixels behind the play), 8 wizards (picking and spellbook screens) | set on each picture |
| `docs/orbit-trophies-art/config.json` | the Sky Guardian Trophy in bronze, silver and gold | `epic` |
| `quest-orbit-*` in `docs/quests-art/config.json` | 2 class quest pictures | the file's own |

Without a painting the game uses its own pixel sky and pixel wizard, so nothing breaks.

## How they are made
On James's gaming PC with ComfyUI (`http://127.0.0.1:8188`), `python scripts/game_art.py <config> paint OUT --tries 1`, home card first.
Look at every picture; repaint only the weak ones (letters or numbers in it, extra limbs or a second character, cut off, scary,
or a sky with something in the middle). Then `picks.json`, then `tidy` with the rembg Python. Nothing over 400 KB.

- Wizards: one child wizard alone, whole body, the staff not cut off, reads at 120 px.
- Skies: the middle must be dark and empty, because the planet and the wizards are drawn there.

## Music (ACE-Step on the same PC)
Three loops in `public/orbit/music/`, 128 kbps mp3, about -18 LUFS, 55 to 90 s, no silence, clean join, with a `MAKING.json`
in the shape of `public/fluff/music/MAKING.json`. Model `ace_step_v1_3.5b.safetensors`, 50 steps euler, cfg 5, shift 5, lyrics
`[instrumental]`, seeds 65001 to 65003, 88 s each; keep the most even. Every prompt ends "steady unbroken groove, continuous
driving beat, no stops, no breaks, instrumental, no vocals, kids game music".
- `calm.mp3`: "dreamy magical night sky theme, chiptune arpeggios, soft celesta, warm synth pads, gentle bouncy bass, light
  drums, wonder and stars, 100 bpm"
- `battle.mp3`: "exciting retro chiptune wizard battle theme, bright square wave melody, punchy drums, bouncy synth bass,
  sparkling bells, heroic and fun, 132 bpm"
- `boss.mp3`: "epic chiptune boss battle theme, fast driving drums, big synth brass, church organ, racing arpeggios, dramatic
  but fun, not scary, 150 bpm"
Check each finished file with `silencedetect n=-40dB:d=0.08`: no silence anywhere.
