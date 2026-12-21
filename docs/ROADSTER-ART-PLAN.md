# Roadster Flip art plan (docs/ROADSTER-PLAN.md)

The car, ramps, parked cars and smoke are made in code by the game (MIT, `src/games/roadster/stunt/`); paintings add what the hub needs around them.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/roadster-art/config.json` | a red cartoon sports car flipping above a giant J-ramp on a sunny day, parked cars far below, bright flat storybook style, no text or badges | `src/assets/home/roadster*.webp` |
| Quests | `docs/quests-art/config.json` (`quest-roadster-*`) | Stunt Day (a car flying off the J-ramp), Stunt Week (a car jumping five parked cars) | `src/quests/art/` |
| Trophy | `docs/roadster-trophies-art/config.json` | Golden Roadster Trophy in bronze, silver, gold (a sports car flipping off a ramp, on a stand) | `src/avatar/art/trophies/` |

Painted on JamesGaming 21 Dec 2026 NZ, one try each; the two quest pictures were repainted twice (cars kept coming out with faces) with their own plain "road" style in docs/quests-art/config.json. Painting: JamesGaming, `python3 scripts/game_art.py docs/roadster-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
