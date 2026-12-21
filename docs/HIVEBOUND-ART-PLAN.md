# Hivebound art plan (docs/HIVEBOUND-PLAN.md)

The original makes the island, the bees, the hive and the music in code, and that stays: it is the game. Paintings add only
what the hub needs around it.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/hivebound-art/config.json` | a chubby bee over a floating hex island with a golden hive | `src/assets/home/hivebound*.webp` |
| Trophy | `docs/hivebound-trophies-art/config.json` | Golden Honeycomb Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-hivebound-*`) | Hive Day, Hive Week | `src/quests/art/` |

No music file: the original synthesises its own music. Painting: JamesGaming, `python3 scripts/game_art.py <config> paint
<inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).

**Status (21 Dec 2026 NZ):** all painted on JamesGaming, first tries: the home card, the Golden Honeycomb Trophy in bronze, silver and gold, and the two quest pictures. Small oddities kept: the trophy bees keep their stripes, Hive Day shows two hives, Hive Week has two crowned bees, the home card's small bees are all yellow.
