# Tiny Weather: pictures and music

The village, its people, the cloud and the weather are drawn in code (they move, get wet and freeze). Painted on top of that:

| Config | Pictures | Style |
|---|---|---|
| `docs/weather-art/config.json` | home card, 6 places (behind the forecast picker) | `scene` |
| `docs/weather-trophies-art/config.json` | the Golden Cloud Trophy in bronze, silver and gold | `epic` |
| `docs/weather-quests-art/config.json` | 2 class quest pictures | `scene` |

Without a painting the picker shows a plain sky colour, so nothing breaks.

## How they are made
On James's gaming PC with ComfyUI (`http://127.0.0.1:8188`), `python scripts/game_art.py <config> paint OUT --tries 1`, home card first. Look at every picture; repaint only the weak ones (letters in it, extra limbs, scary, a cloud with two faces). Then `picks.json`, then `tidy` with the rembg Python. Nothing over 400 KB.

## Music (ACE-Step on the same PC)
Two loops in `public/weather/music/`, 128 kbps mp3, about -18 LUFS, 55 to 90 s, no silence, clean join, with a `MAKING.json` in the shape of `public/shadow/music/MAKING.json`. Model `ace_step_v1_3.5b.safetensors`, 50 steps euler, cfg 5, shift 5, lyrics `[instrumental]`, seeds 72001 to 72003, 88 s each; keep the most even. Every prompt ends "steady unbroken groove, continuous beat, no stops, no breaks, instrumental, no vocals, kids game music".
- `village.mp3`: "sunny cheerful village theme, ukulele and whistling, soft marimba, light hand claps, bouncy bass, happy and breezy, 108 bpm"
- `storm.mp3`: "busy playful adventure theme, plucky strings and accordion, quick light drums, bouncy tuba bass, exciting but friendly, 138 bpm"

Check each finished file with `silencedetect n=-40dB:d=0.08`: no silence anywhere.
