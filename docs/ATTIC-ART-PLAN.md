# Magic Attic art plan (docs/ATTIC-PLAN.md)

The original draws every room, object and the golden mouse in code and synthesises its music and sounds, and that stays: it
is the look. Paintings add only what the hub needs around it.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/attic-art/config.json` | the cosy witch's attic with a golden mouse | `src/assets/home/attic*.webp` |
| Trophy | `docs/attic-trophies-art/config.json` | Golden Mouse Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-attic-*`) | Attic Day, Attic Week | `src/quests/art/` |

No music file: the original synthesises its own music. Painting: JamesGaming, `python3 scripts/game_art.py <config> paint
<inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Then take `attic` out of
`NOT_PAINTED_YET` in `src/games/art.test.ts`.

**Status (20 Dec 2026 NZ):** not painted yet.
