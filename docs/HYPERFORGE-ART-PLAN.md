# Hyperforge art plan (docs/HYPERFORGE-PLAN.md)

The tracks, craft and worlds are made in code by the game (`src/games/hyperforge/engine/`); paintings add the pilots, the race cards and what the hub needs. The original's pilot portraits are not used.

| Set | Config | Where it lands |
|---|---|---|
| Home card, ten pilot faces, five worlds | `docs/hyperforge-art/config.json` | `src/assets/home/hyperforge*.webp`, `src/games/hyperforge/engine/art/faces/`, `.../art/worlds/` (without one, the game shows a plain colour) |
| Quests (daily, total) | `docs/quests-art/config.json` (`quest-hyperforge-*`) | `src/quests/art/` |
| Trophy in bronze, silver, gold | `docs/hyperforge-trophies-art/config.json` | `src/avatar/art/trophies/` |

Music (ACE-Step on JamesGaming): `engine/music/race.mp3` and `forge.mp3`, made as `engine/music/MAKING.json` says.

Painting: JamesGaming, `python3 scripts/game_art.py docs/hyperforge-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones. Rebuild afterwards: `node scripts/hyperforge-engine.mjs`.
