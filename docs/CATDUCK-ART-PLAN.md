# CatDuck Pinball art plan (docs/CATDUCK-PLAN.md)

The original draws the whole pond table in code (water, lily-pad bumpers, fish targets, ramps, the cat and the duck) and
synthesises every sound, and that stays: it is the look. Paintings add only what the hub needs around it.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/catduck-art/config.json` | the pond pinball table with the cat and the duck | `src/assets/home/catduck*.webp` |
| Trophy | `docs/catduck-trophies-art/config.json` | Golden Lily Pad Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-catduck-*`) | Pinball Day, Pinball Week | `src/quests/art/` |

No music file: the original has none (only synthesised effects). Painting: JamesGaming, `python3 scripts/game_art.py <config>
paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Then take `catduck` out of
`NOT_PAINTED_YET` in `src/games/art.test.ts`.

**Status (20 Dec 2026 NZ):** painted and tidied. One try each; the home card uses try 2 (try 1 had fish on the grass). The
home card reads as a pond tub more than a pinball table, so it is the one to reword if it is ever repainted.
