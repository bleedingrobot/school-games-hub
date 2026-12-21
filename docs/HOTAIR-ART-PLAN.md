# Hot Air art plan (docs/HOTAIR-PLAN.md)

The 3D countryside, balloons, windmills, villages and Alps are made in code by the game (MIT, `src/games/hotair/flight/`, models built in Blender from code by the original author); paintings add what the hub needs around them.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/hotair-art/config.json` | a red and yellow striped balloon over Dutch fields, canals and a windmill, two smaller balloons, bright flat storybook style, no text | `src/assets/home/hotair*.webp` |
| Quests | `docs/quests-art/config.json` (`quest-hotair-*`) | Balloon Day, Balloon Week | `src/quests/art/` |
| Trophy | `docs/hotair-trophies-art/config.json` | Golden Balloon Trophy in bronze, silver, gold (a striped balloon on a stand) | `src/avatar/art/trophies/` |

Until the home card is painted the game is listed in `NOT_PAINTED_YET` in `src/games/art.test.ts` (take it out when `src/assets/home/hotair.webp` and `hotair-small.webp` land). Painting: JamesGaming, `python3 scripts/game_art.py docs/hotair-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
