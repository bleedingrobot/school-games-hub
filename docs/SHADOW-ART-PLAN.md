# Shadow Shift: pictures and music

The toys, their shadows, the lamp and the paper people are drawn in code (a toy's outline is the solid shadow, so it must match exactly). Painted on top of that:

| Config | Pictures | Style |
|---|---|---|
| `docs/shadow-art/config.json` | home card, 6 walls (one a night, behind the light and shadows) | `scene` |
| `docs/shadow-trophies-art/config.json` | the Golden Lamp Trophy in bronze, silver and gold | `epic` |
| `docs/shadow-quests-art/config.json` | 2 class quest pictures | `scene` |

Without a painting the wall is drawn wallpaper, so nothing breaks.

## How they are made
On James's gaming PC with ComfyUI (`http://127.0.0.1:8188`), `python scripts/game_art.py <config> paint OUT --tries 1`, home card first. Look at every picture; repaint only the weak ones (letters in it, a wall too busy in the middle, extra limbs, scary). Then `picks.json`, then `tidy` with the rembg Python. Nothing over 400 KB.

## Music (ACE-Step on the same PC)
Two loops in `public/shadow/music/`, 128 kbps mp3, about -18 LUFS, 55 to 90 s, no silence, clean join, with a `MAKING.json` in the shape of `public/ember/music/MAKING.json`. Model `ace_step_v1_3.5b.safetensors`, 50 steps euler, cfg 5, shift 5, lyrics `[instrumental]`, seeds 71001 to 71003, 88 s each; keep the most even. Every prompt ends "steady unbroken groove, continuous beat, no stops, no breaks, instrumental, no vocals, kids game music".
- `night.mp3`: "gentle curious bedtime puzzle theme, soft music box and marimba, warm upright bass, light brushed drums, playful and dreamy, 96 bpm"
- `run.mp3`: "playful sneaky chase theme, pizzicato strings, clarinet, bouncy bass, quick light drums, exciting but cosy, 132 bpm"

Check each finished file with `silencedetect n=-40dB:d=0.08`: no silence anywhere.
