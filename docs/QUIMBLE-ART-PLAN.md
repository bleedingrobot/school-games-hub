# Quimbleshaw art plan (docs/QUIMBLE-PLAN.md)

The original draws the whole ballroom in code (pixel sprites for the four players, the hats, the ledges and the chandelier)
and synthesises every sound, and that stays: it is the look. Paintings add only what the hub needs around it.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/quimble-art/config.json` | Lord Quimbleshaw's ballroom: the lord's hat tower, the Duchess and the Baron leaping | `src/assets/home/quimble*.webp` |
| Trophy | `docs/quimble-trophies-art/config.json` | Golden Hat Stand Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-quimble-*`) | Hat Day, Hat Week | `src/quests/art/` |

No music file: the original has none (only synthesised effects). Painting: JamesGaming, `python3 scripts/game_art.py <config>
paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Then take `quimble` out of
`NOT_PAINTED_YET` in `src/games/art.test.ts`.

**Status (20 Dec 2026 NZ):** painted and filed. The home card's pick (2) is try 1 with a painted white frame cropped off, not a new painting; Hat Week is a
repaint (2) with clearer words for the hat tower.
