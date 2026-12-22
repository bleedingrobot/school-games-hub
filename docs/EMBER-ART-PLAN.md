# Ember Rescue: pictures and music

The game itself is 3D made in code (helicopters, land, people, animals, fires). Painted on top of that:

| Config | Pictures | Style |
|---|---|---|
| `docs/ember-art/config.json` | home card, 5 lands (behind the mission map) | `scene` |
| `docs/ember-trophies-art/config.json` | the Golden Rotor Trophy in bronze, silver and gold | `epic` |
| `docs/ember-quests-art/config.json` | 2 class quest pictures | `scene` |

Without a painting the map uses plain colours, so nothing breaks.

## How they are made
On James's gaming PC with ComfyUI (`http://127.0.0.1:8188`), `python scripts/game_art.py <config> paint OUT --tries 1`, home card first.
Look at every picture; repaint only the weak ones (letters or numbers in it, a helicopter with extra tails or rotors in the wrong
place, a face on the helicopter, extra limbs, scary). Then `picks.json`, then `tidy` with the rembg Python. Nothing over 400 KB.

## Music (ACE-Step on the same PC)
Three loops in `public/ember/music/`, 128 kbps mp3, about -18 LUFS, 55 to 90 s, no silence, clean join, with a `MAKING.json`
in the shape of `public/fluff/music/MAKING.json`. Model `ace_step_v1_3.5b.safetensors`, 50 steps euler, cfg 5, shift 5, lyrics
`[instrumental]`, seeds 67001 to 67003, 88 s each; keep the most even. Every prompt ends "steady unbroken groove, continuous
driving beat, no stops, no breaks, instrumental, no vocals, kids game music".
- `base.mp3`: "warm hopeful adventure theme for a rescue base, acoustic guitar, soft brass, light hand drums, whistled melody,
  sunny and calm, 100 bpm"
- `fly.mp3`: "uplifting heroic flying adventure theme, bright brass and strings melody, bouncy bass, driving drums, soaring and
  fun, 126 bpm"
- `danger.mp3`: "exciting rescue chase theme, fast driving drums, urgent strings, bold brass, electric bass, heroic and fun,
  not scary, 146 bpm"
Check each finished file with `silencedetect n=-40dB:d=0.08`: no silence anywhere.
