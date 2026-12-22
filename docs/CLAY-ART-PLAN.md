# Clay Brigade art plan (docs/CLAY-PLAN.md)

The original's sprites, cover and music were made with Google's tools and its licence line covers only the code, so **none of them are used**. Everything the pupil sees or hears is ours.

| Set | Where it's made | What | Where it lands |
|---|---|---|---|
| Game sprites (every soldier, vehicle, boss, gate, crate, prop and road tile) | `scripts/clay-sprites/` | our own chubby clay toys, modelled in code with three.js and rendered to pictures (so each walk cycle matches) | `public/clay/sprites.js` |
| Home card and title picture | `docs/clay-art/config.json` | a clay toy army on a sandy road, blue and red arches, a red clay castle | `src/assets/home/clay*.webp`, `public/clay/cover.webp` |
| Quests | `docs/quests-art/config.json` (`quest-clay-*`) | Clay Parade Day, Clay Parade Week | `src/quests/art/` |
| Trophy | `docs/clay-trophies-art/config.json` | Golden Clay Trophy in bronze, silver, gold (a chubby toy tank on a stand) | `src/avatar/art/trophies/` |
| Music | `docs/clay-art/MUSIC.json` | four loops: menu, march, clockwork, boss (ACE-Step on JamesGaming) | `public/clay/music/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/clay-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Music: check for dropouts with `ffmpeg -i x.mp3 -af silencedetect=n=-40dB:d=0.08 -f null -`.
