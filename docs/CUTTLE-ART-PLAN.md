# Cuttle Cove art plan (docs/CUTTLE-PLAN.md)

The cards are drawn in code (corner, suit, power name); paintings are the creature on each rank, the seas behind the table, the rivals, and what the hub needs. Paint in this order:

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/cuttle-art/config.json` (`home-cuttle`) | a cheeky cuttlefish with a fan of cards | `src/assets/home/cuttle*.webp` |
| Trophy | `docs/cuttle-trophies-art/config.json` | Golden Cuttlefish in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/cuttle-quests-art/config.json` | Cove Day, Cove Week | `src/quests/art/` |
| Ranks | `docs/cuttle-art/config.json` (`rank-*`) | 13 pictures, one creature each | `src/games/cuttle/art/ranks/` (without one, its emoji) |
| Seas | `docs/cuttle-art/config.json` (`sea-*`) | six backdrops, empty in the middle | `src/games/cuttle/art/seas/` (without one, the sea's own colours) |
| Rivals | `docs/cuttle-art/config.json` (`rival-*`) | 24 portraits | `src/games/cuttle/art/rivals/` (without one, its emoji) |

Funny sea creatures only: no weapons, no money, no gambling (no chips, casino green or dollar signs).

Painting: JamesGaming, `python3 scripts/game_art.py docs/cuttle-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones.

All painted 23 Dec 2026. The seas and some ranks were repainted with reworded prompts that are only on JamesGaming (`cuttle-art\work`), so painting again from the config gives different, weaker pictures.
