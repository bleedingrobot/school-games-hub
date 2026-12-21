# Disc Dogs art plan (docs/DISCDOGS-PLAN.md)

The park, the city lot, the dogs and cats (LuizMelo's CC0 pixel packs) and the discs are the game's own (`public/discdogs/`); paintings add what the hub needs around them.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/discdogs-art/config.json` | dogs in blue bibs leaping for a red frisbee in a sunny park, cats in orange bibs trying to block, bright flat storybook style, no text | `src/assets/home/discdogs*.webp` |
| Quests | `docs/quests-art/config.json` (`quest-discdogs-*`) | Frisbee Day, Disc Dogs Week | `src/quests/art/` |
| Trophy | `docs/discdogs-trophies-art/config.json` | Golden Frisbee Trophy in bronze, silver, gold (a frisbee on its edge with a paw print, on a stand) | `src/avatar/art/trophies/` |

Until the home card is painted the game is listed in `NOT_PAINTED_YET` in `src/games/art.test.ts` (take it out when `src/assets/home/discdogs.webp` and `discdogs-small.webp` land). Painting: JamesGaming, `python3 scripts/game_art.py docs/discdogs-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
