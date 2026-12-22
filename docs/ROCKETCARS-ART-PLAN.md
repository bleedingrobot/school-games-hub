# Rocket Cars art plan (docs/ROCKETCARS-PLAN.md)

The cars, tracks and faces are the original's pixel art (`public/rocketcars/assets.js`); paintings add the place cards and what the hub needs.

| Set | Config | Where it lands |
|---|---|---|
| Home card, six places | `docs/rocketcars-art/config.json` | `src/assets/home/rocketcars*.webp`, `public/rocketcars/art/places/` (without one, the game shows the original's small picture) |
| Quests (daily, total) | `docs/rocketcars-quests-art/config.json` | `src/quests/art/` |
| Trophy in bronze, silver, gold | `docs/rocketcars-trophies-art/config.json` | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/rocketcars-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones. Cars must have no faces (the first tries looked like a film's).
Music: two loops from ACE-Step on the same PC (`public/rocketcars/music/race.mp3`, `menu.mp3`).
