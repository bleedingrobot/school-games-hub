# Wobble Rush art plan (docs/WOBBLE-PLAN.md)

The 3D course, the wobblers, obstacles and sky are made in code by the game (MIT, `src/games/wobble/course/`); paintings add what the hub needs around them.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/wobble-art/config.json` | five round egg-shaped racers leaping across a bright toy obstacle course in the sky to a golden finish gate, bright flat storybook style, no text | `src/assets/home/wobble*.webp` |
| Quests | `docs/quests-art/config.json` (`quest-wobble-*`) | Wobble Day, Wobble Week | `src/quests/art/` |
| Trophy | `docs/wobble-trophies-art/config.json` | Golden Wobbler Trophy in bronze, silver, gold (a bouncy egg-shaped cup with a finish flag and an antenna) | `src/avatar/art/trophies/` |

Until the home card is painted the game is listed in `NOT_PAINTED_YET` in `src/games/art.test.ts` (take it out when `src/assets/home/wobble.webp` and `wobble-small.webp` land). Painting: JamesGaming, `python3 scripts/game_art.py docs/wobble-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
