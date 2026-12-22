# Pom Patrol art plan (docs/POM-PLAN.md)

The Poms, cats, roads and forests are 3D models made in code (`src/games/pom/field/`); paintings add the faces, the place cards and what the hub needs.

| Set | Config | Where it lands |
|---|---|---|
| Home card, Captain Biscuit, five boss cats, five places | `docs/pom-art/config.json` | `src/assets/home/pom*.webp`, `src/games/pom/field/art/faces/`, `.../art/places/` (without one, the game shows a plain colour) |
| Quests (daily, total) | `docs/pom-quests-art/config.json` | `src/quests/art/` |
| Golden Paw Trophy in bronze, silver, gold | `docs/pom-trophies-art/config.json` | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/pom-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones. Rebuild afterwards: `node scripts/pom-field.mjs`.
Music: three loops from ACE-Step on the same PC (`src/games/pom/field/music/`).
