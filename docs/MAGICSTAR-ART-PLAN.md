# Magic Star Adventure art plan (docs/MAGICSTAR-PLAN.md)

The 3D floating islands, heroes, stars, blobs and skies are made in code by the game (MIT, `vendor/magic-star/`); paintings add what the hub needs around them.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/magicstar-art/config.json` | a little explorer leaping between floating grassy islands toward a giant golden star, bunny and fox friends, stars, coins and gems, bright storybook style, no text | `src/assets/home/magicstar*.webp` |
| Quests | `docs/quests-art/config.json` (`quest-magicstar-*`) | Star Day, Star Week | `src/quests/art/` |
| Trophy | `docs/magicstar-trophies-art/config.json` | Golden Star Trophy in bronze, silver, gold (a smiling star on a little floating island, on a stand) | `src/avatar/art/trophies/` |

Painted 22 Dec 2026 NZ on JamesGaming, one try each, all six kept. Repaint: `python3 scripts/game_art.py docs/magicstar-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
