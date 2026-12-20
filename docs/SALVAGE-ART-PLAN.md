# Deep Salvage art plan (docs/SALVAGE-PLAN.md)

The 3D sea, wrecks, submarine and music are the original's own models (MIT, `src/games/salvage/sea/`); paintings add what the hub needs around them.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/salvage-art/config.json` | a little yellow submarine with its lamps on over a coral reef and a sunken wreck, light rays from above, bright flat storybook style, no text | `src/assets/home/salvage*.webp` |
| Quests | `docs/quests-art/config.json` (`quest-salvage-*`) | Dive Day, Dive Week | `src/quests/art/` |
| Trophy | `docs/salvage-trophies-art/config.json` | Golden Helmet Trophy in bronze, silver, gold (a brass diving helmet on a stand) | `src/avatar/art/trophies/` |

Until the home card is painted the game is listed in `NOT_PAINTED_YET` in `src/games/art.test.ts` (take it out when `src/assets/home/salvage.webp` and `salvage-small.webp` land). Painting: JamesGaming, `python3 scripts/game_art.py docs/salvage-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
