# Crayon Contraptions art plan (docs/CRAYON-PLAN.md)

The original draws the paper, the levels, the machines and the crayon lines in code in its crayon look, and that stays: it
is the game. Paintings add only what the hub needs around it.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/crayon-art/config.json` | a crayon chain-reaction machine coming to life on paper taped to a desk | `src/assets/home/crayon*.webp` |
| Trophy | `docs/crayon-trophies-art/config.json` | Golden Gizmo Trophy (a crayon with a gear and a ball on a ramp) in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-crayon-*`) | Tinker Day, Tinker Week | `src/quests/art/` |

No music file: the original has only small synthesised sounds. Painting: JamesGaming, `python3 scripts/game_art.py <config>
paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Then take `crayon` out of
`NOT_PAINTED_YET` in `src/games/art.test.ts`.

**Status (21 Dec 2026 NZ):** all painted: home card, bronze, silver and gold trophies and both quest pictures. Only
`quest-crayon-daily` was repainted (try 2: try 1 had lettering on a book and a second ball); the rest are first tries.
