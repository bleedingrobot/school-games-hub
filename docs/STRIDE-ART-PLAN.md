# Iron Stride art plan (docs/STRIDE-PLAN.md)

The original's sky, ground and armour pictures were made with AI tools and aren't clearly licensed, so none are used. The robots, land, sky and textures are made in our own code (`src/games/stride/mech/js/`); paintings add the faces, the place cards and what the hub needs.

| Set | Config | Where it lands |
|---|---|---|
| Home card, Grandad Cog, five robot bosses, five places | `docs/stride-art/config.json` | `src/assets/home/stride*.webp`, `src/games/stride/mech/art/faces/`, `.../art/places/` (without one, the game shows a plain colour) |
| Quests (daily, total) | `docs/stride-quests-art/config.json` | `src/quests/art/` |
| Trophy in bronze, silver, gold | `docs/stride-trophies-art/config.json` | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/stride-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones. Rebuild afterwards: `node scripts/stride-mech.mjs`.
Music: four loops from ACE-Step on the same PC (`src/games/stride/mech/music/stride-menu.mp3`, `-day`, `-night`, `-boss`).
