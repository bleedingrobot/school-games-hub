# Cinderwatch: art plan

The 3D battle is drawn by the engine (three.js, from kevintngo/cinderwatch, MIT) and needs no paintings. Paintings are for
the screens around it. Until a picture exists, `src/games/cinderwatch/art.ts` falls back to each land's two colours.

- **List and prompts:** [cinderwatch-art/config.json](cinderwatch-art/config.json), 13 pictures: home card, map backdrop,
  5 land cards (`src/games/cinderwatch/art/land-<key>.webp`),
  2 trophies in bronze, silver and gold (Cinderwatch Keeper, Golden Beacon).
  The 2 class quest banners (`quest-cinderwatch-daily`, `-total`) are in `docs/quests-art/config.json`.
- **How:** `python3 scripts/game_art.py cinderwatch paint OUT --tries 1` through ComfyUI on JamesGaming (Remote Control).
  One try per picture, then repaint only weak ones (James, 14 Dec 2026). Fetch files yourself. Then add the trophies to
  `src/avatar/paintedArt.ts` and take `cinderwatch` out of `NOT_PAINTED_YET` in `src/games/art.test.ts`.
- **Voice:** Bella clips from `src/games/cinderwatch/voiceLines.ts`: `python3 -I scripts/voice-clips.py cinderwatch`.
- **Music:** the engine has its own Web Audio sounds; no music track needed.
