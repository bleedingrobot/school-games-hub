# Tornado Simulator art plan (docs/TORNADO-PLAN.md)

The places, buildings and twister are made in code by the game (`src/games/tornado/storm/`); paintings add the six place cards and what the hub needs.

| Set | Config | Where it lands |
|---|---|---|
| Home card, six places | `docs/tornado-art/config.json` | `src/assets/home/tornado*.webp`, `src/games/tornado/storm/art/places/` (without one, the card shows a plain colour) |
| Quests (daily, total) | `docs/tornado-quests-art/config.json` | `src/quests/art/` |
| Trophy in bronze, silver, gold | `docs/tornado-trophies-art/config.json` | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/tornado-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones. Rebuild afterwards: `node scripts/tornado-storm.mjs`. No people, faces or animals in any of them: nobody is ever in the storm's way.

All twelve painted 22 Dec 2026 NZ. The first tries had no real tornado; the reworded prompts for the final ones are only on the gaming PC, so repainting from these configs brings back weaker pictures.
