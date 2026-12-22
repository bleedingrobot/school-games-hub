# Tandem Drift art plan (docs/TANDEM-PLAN.md)

The cars, drivers, tracks and worlds are drawn in code by the game, in 3D, and the world banners are pictures of the game itself. Paintings add only what the hub needs, a short list because the PC's queue is long.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/tandem-art/config.json` (`home-tandem`) | the fox and the penguin in one buggy | `src/assets/home/tandem*.webp` |
| Quests | `docs/tandem-quests-art/config.json` | Drive Day, Drive Week | `src/quests/art/` |
| Trophy | `docs/tandem-trophies-art/config.json` | Golden Steering Wheel in bronze, silver, gold | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/tandem-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
