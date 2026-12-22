# Magnet Mates art plan (docs/MATES-PLAN.md)

The robots, levels and hats are drawn in code by the game, in 3D; paintings add what the hub needs and a banner for each world.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/mates-art/config.json` (`home-mates`) | the orange and blue robots helping each other | `src/assets/home/mates*.webp` |
| World banners | same (`mates-meadow`, `-harbour`, `-frost`, `-foundry`, `-moon`) | the five worlds | `src/games/mates/art/worlds/` (without one, the world's own colours) |
| Quests | `docs/mates-quests-art/config.json` | Mate Day, Mate Week | `src/quests/art/` |
| Trophy | `docs/mates-trophies-art/config.json` | Golden Magnet Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/mates-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
