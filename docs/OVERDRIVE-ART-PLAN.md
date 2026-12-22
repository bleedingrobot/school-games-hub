# Overdrive Riot art plan (docs/OVERDRIVE-PLAN.md)

The cars, tracks and planets are made in code by the game (`src/games/overdrive/riot/`); paintings add the drivers, the race cards and what the hub needs.

| Set | Config | Where it lands |
|---|---|---|
| Home card, nine driver faces, four planets | `docs/overdrive-art/config.json` | `src/assets/home/overdrive*.webp`, `src/games/overdrive/riot/art/faces/`, `.../art/planets/` (without one, the game shows a plain colour) |
| Quests (daily, total) | `docs/quests-art/config.json` (`quest-overdrive-*`) | `src/quests/art/` |
| Trophy in bronze, silver, gold | `docs/overdrive-trophies-art/config.json` | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/overdrive-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones. Rebuild afterwards: `node scripts/overdrive-riot.mjs`.
