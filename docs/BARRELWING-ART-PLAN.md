# Barrelwing art plan (docs/BARRELWING-PLAN.md)

The game is pixel art. The CC0 pictures by Ansimuz (SunnyLand) and Kenney stay; everything that came from the "Sideview Fantasy" pack was replaced by our own ("Art and sound licence check" in docs/handover/open-source-games.md).

| Set | Config | Where it lands |
|---|---|---|
| Home card | `docs/barrelwing-art/config.json` | `src/assets/home/barrelwing*.webp` |
| Storm Baron, storm sky, five courier faces | the same | `src/games/barrelwing/engine/paint/`, then made into pixel pictures by `scripts/barrelwing-art.py` |
| Clover, Reed, lane drake, bird, wisp, fireball, bursts, bubble, swipes, gems, clouds | drawn in code by `scripts/barrelwing-art.py` | `src/games/barrelwing/engine/public/assets/` |
| Quests (daily, total) | `docs/barrelwing-quests-art/config.json` | `src/quests/art/` |
| Trophy in bronze, silver, gold | `docs/barrelwing-trophies-art/config.json` | `src/avatar/art/trophies/` |

Painting: JamesGaming, one try each, repaint only weak ones. After painting: `python3 scripts/barrelwing-art.py`, then `node scripts/barrelwing-engine.mjs`.
