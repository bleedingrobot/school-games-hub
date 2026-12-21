# Battle Tank Arena art plan (docs/TANKS-PLAN.md)

The arena, tanks, bosses, gems and effects are drawn in code by the game (MIT, `public/tanks/js/game.js`); paintings add what the hub needs around them.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/tanks-art/config.json` | a chunky green toy tank in a sunny arena, a purple boss tank behind, gems and coins, bright flat storybook style, no text | `src/assets/home/tanks*.webp` |
| Quests | `docs/quests-art/config.json` (`quest-tanks-*`) | Tank Day, Tank Week | `src/quests/art/` |
| Trophy | `docs/tanks-trophies-art/config.json` | Golden Tank Trophy in bronze, silver, gold (a toy tank on a stand) | `src/avatar/art/trophies/` |

Until the home card is painted the game is listed in `NOT_PAINTED_YET` in `src/games/art.test.ts` (take it out when `src/assets/home/tanks.webp` and `tanks-small.webp` land). Painting: JamesGaming, `python3 scripts/game_art.py docs/tanks-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
