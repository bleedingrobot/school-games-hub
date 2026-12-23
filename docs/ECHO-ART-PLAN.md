# Echo Cave: pictures and music

The caves, Pip, the Grumps and everything a squeak lights up are drawn in code (the walls you see must match the walls you bump). Painted on top of that:

| Config | Pictures | Style |
|---|---|---|
| `docs/echo-art/config.json` | home card, 6 places (behind the cave list) | `scene` |
| `docs/echo-trophies-art/config.json` | the Golden Bat Trophy in bronze, silver and gold | `epic` |
| `docs/echo-quests-art/config.json` | 2 class quest pictures | `scene` |

Without a painting the cave list has a plain dark background, so nothing breaks.

## How they are made
On James's gaming PC with ComfyUI (`http://127.0.0.1:8188`), `python scripts/game_art.py <config> paint OUT --tries 1`, home card first. Look at every picture; repaint only the weak ones (letters in it, extra wings or ears, scary teeth or claws, a place too busy in the middle). Then `picks.json`, then `tidy` with the rembg Python. Nothing over 400 KB.

## Music (ACE-Step on the same PC)
Two loops in `public/echo/music/`, 128 kbps mp3, about -18 LUFS, 55 to 90 s, no silence, clean join, with a `MAKING.json` in the shape of `public/shadow/music/MAKING.json`. Model `ace_step_v1_3.5b.safetensors`, 50 steps euler, cfg 5, shift 5, lyrics `[instrumental]`, seeds 72001 to 72003, 88 s each; keep the most even. Every prompt ends "steady unbroken groove, continuous beat, no stops, no breaks, instrumental, no vocals, kids game music".
- `cave.mp3`: "quiet curious cave exploring theme, soft kalimba and marimba, warm round bass, gentle shaker, a little echo, mysterious but cosy, 92 bpm"
- `run.mp3`: "playful sneaky running theme, pizzicato strings, marimba, bouncy bass, light quick drums, exciting but friendly, 128 bpm"

Check each finished file with `silencedetect n=-40dB:d=0.08`: no silence anywhere.
