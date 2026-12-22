# Wave Riders art plan (docs/WAVERIDERS-PLAN.md)

The sea, sky, islands and boats are 3D and made in the game (`src/games/waveriders/sea/`); paintings add the rivals, the course cards and what the hub needs.

| Set | Config | Where it lands |
|---|---|---|
| Home card, nine rivals, eleven courses | `docs/waveriders-art/config.json` | `src/assets/home/waveriders*.webp`, `src/games/waveriders/sea/art/faces/`, `.../art/courses/` (without one, the game shows a plain colour) |
| Quests (daily, total) | `docs/quests-art/config.json` (`quest-waveriders-*`) | `src/quests/art/` |
| Trophy in bronze, silver, gold | `docs/waveriders-trophies-art/config.json` | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py waveriders paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones. Rebuild afterwards: `node scripts/waveriders-sea.mjs`.
