# Fold: pictures and music

The paper, what is printed on it, the split pictures and the origami friends are drawn in code (the ink is solid, so it must match exactly). Painted on top of that:

| Config | Pictures | Style |
|---|---|---|
| `docs/fold-art/config.json` | home card, 6 desks (one a book, under the sheet) | `scene` |
| `docs/fold-trophies-art/config.json` | the Origami Fox Trophy in bronze, silver and gold | `epic` |
| `docs/fold-quests-art/config.json` | 2 class quest pictures | `scene` |

Without a painting the desk is drawn planks, so nothing breaks.

## How they are made
On James's gaming PC with ComfyUI (`http://127.0.0.1:8188`), `python scripts/game_art.py <config> paint OUT --tries 1`, home card first. Look at every picture; repaint only the weak ones (letters in it, a desk too busy in the middle, extra legs, scary). Then `picks.json`, then `tidy` with the rembg Python. Nothing over 400 KB.

## Music (ACE-Step on the same PC)
Two loops in `public/fold/music/`, 128 kbps mp3, about -18 LUFS, 55 to 90 s, no silence, clean join, with a `MAKING.json` in the shape of `public/shadow/music/MAKING.json`. Model `ace_step_v1_3.5b.safetensors`, 50 steps euler, cfg 5, shift 5, lyrics `[instrumental]`, seeds 72001 to 72003, 88 s each; keep the most even. Every prompt ends "steady unbroken groove, continuous beat, no stops, no breaks, instrumental, no vocals, kids game music".
- `book.mp3`: "light curious puzzle theme, kalimba and soft koto plucks, warm upright bass, brushed drums and finger snaps, sunny and playful, 100 bpm"
- `run.mp3`: "playful quick chase theme, bouncy marimba and pizzicato strings, funky bass, crisp light drums, exciting and cheerful, 134 bpm"

Check each finished file with `silencedetect n=-40dB:d=0.08`: no silence anywhere.
