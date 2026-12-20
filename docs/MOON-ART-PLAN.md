# Moon Touchdown art plan (docs/MOON-PLAN.md)

The 3D Moon, lander and Earth are drawn in code by the original (MIT, `src/games/moon/flight/`); paintings add what the hub needs around them.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/moon-art/config.json` | a little gold lander touching down on the grey Moon, the blue Earth in a starry sky, bright flat storybook style, no text | `src/assets/home/moon*.webp` |
| Quests | `docs/quests-art/config.json` (`quest-moon-*`) | Touchdown Day, Moon Week | `src/quests/art/` |
| Trophy | `docs/moon-trophies-art/config.json` | Golden Lander Trophy in bronze, silver, gold (a little lander on a stand) | `src/avatar/art/trophies/` |

Until the home card is painted the game is listed in `NOT_PAINTED_YET` in `src/games/art.test.ts` (take it out when `src/assets/home/moon.webp` and `moon-small.webp` land). Painting: JamesGaming, `python3 scripts/game_art.py docs/moon-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
