# Saucer Snatch art plan (docs/SAUCER-PLAN.md)

The saucer, animals, buildings and places are 3D models (`src/games/saucer/ship/`); paintings add the captains, the place cards and what the hub needs.

| Set | Config | Where it lands |
|---|---|---|
| Home card, the duck captain, five rival captains, five places | `docs/saucer-art/config.json` | `src/assets/home/saucer*.webp`, `src/games/saucer/ship/art/faces/`, `.../art/places/` (without one, the game shows a plain colour) |
| Quests (daily, total) | `docs/saucer-art/quests.json` (kept apart from the shared list) | `src/quests/art/` |
| Trophy in bronze, silver, gold | `docs/saucer-trophies-art/config.json` | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/saucer-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones. Rebuild afterwards: `node scripts/saucer-ship.mjs`.
Music: three loops from ACE-Step on the same PC (`src/games/saucer/ship/music/`).
