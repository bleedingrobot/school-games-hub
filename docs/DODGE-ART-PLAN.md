# Dodgeball Duel art plan (docs/DODGE-PLAN.md)

The animals, balls and courts are drawn in code (`src/games/dodge/animals.ts`, `stage.ts`), so paintings are only what the hub needs. All six were painted on 23 Dec 2026. Nothing from the original's icon is used.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card (first) | `docs/dodge-art/config.json` | cat, frog, duck and pig playing dodgeball in a gym | `src/assets/home/dodge*.webp` |
| Quests | `docs/dodge-quests-art/config.json` | Dodge Day, Dodge Week | `src/quests/art/` |
| Trophy | `docs/dodge-trophies-art/config.json` | Golden Dodgeball Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py dodge paint`, then `tidy`; one try each, repaint only weak ones.
