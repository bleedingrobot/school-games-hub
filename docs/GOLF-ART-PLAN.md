# Mini Golf art plan (docs/GOLF-PLAN.md)

The original builds every hole, the ball, the flag and the sky in code with three.js, and that stays: it is the look. Paintings
add only what the hub needs around it.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/golf-art/config.json` | a sunny cartoon mini golf lane with a ball rolling to the flag | `src/assets/home/golf*.webp` |
| Trophy | `docs/golf-trophies-art/config.json` | Golden Putter Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-golf-*`) | Tee Time, Golf Week | `src/quests/art/` |

No music file: the original has only small synthesised sounds. Painting: JamesGaming, `python3 scripts/game_art.py <config>
paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Then take `golf` out of
`NOT_PAINTED_YET` in `src/games/art.test.ts`.

**Status (20 Dec 2026 NZ):** all painted on JamesGaming, one try each, nothing repainted: the home card, the Golden Putter
Trophy in bronze, silver and gold, and the two quest pictures. Small oddities kept: the home card has a windmill, and the silver
trophy has a thin gold card frame round it that bronze and gold do not.
