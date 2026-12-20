# Rugby Goal Kick art plan (docs/RUGBY-PLAN.md)

The 3D park, posts, ball, crowd and cabbage trees are drawn in code by the game (MIT, `src/games/rugby/kick/`); paintings add what the hub needs around them.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/rugby-art/config.json` | a sunny Kiwi park: white rugby posts, a ball flying between them, a kicking tee, green hills and cabbage trees, bright flat storybook style, no text | `src/assets/home/rugby*.webp` |
| Quests | `docs/quests-art/config.json` (`quest-rugby-*`) | Kicking Day, Goal Kick Week | `src/quests/art/` |
| Trophy | `docs/rugby-trophies-art/config.json` | Golden Boot Trophy in bronze, silver, gold (a rugby boot and ball on a stand) | `src/avatar/art/trophies/` |

Until the home card is painted the game is listed in `NOT_PAINTED_YET` in `src/games/art.test.ts` (take it out when `src/assets/home/rugby.webp` and `rugby-small.webp` land). Painting: JamesGaming, `python3 scripts/game_art.py docs/rugby-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
