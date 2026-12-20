# Doodle Drive art plan (docs/DOODLE-PLAN.md)

The original draws the paper, the courses, the machines and the sky in code in its felt-tip look, and that stays: it is the
game. Paintings add only what the hub needs around it.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/doodle-art/config.json` | a doodled red car rolling over crayon hills to a chequered flag | `src/assets/home/doodle*.webp` |
| Trophy | `docs/doodle-trophies-art/config.json` | Golden Crayon Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-doodle-*`) | Doodle Day, Doodle Week | `src/quests/art/` |

No music file: the original has only small synthesised sounds. Painting: JamesGaming, `python3 scripts/game_art.py <config>
paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Then take `doodle` out of
`NOT_PAINTED_YET` in `src/games/art.test.ts`.

**Status (20 Dec 2026 NZ):** all painted on JamesGaming: the home card, the Golden Crayon Trophy in bronze, silver and gold, and the
two quest pictures. The card and quests are first tries; the trophies are try 2, after try 1 put letters on bronze and gold and a
red crayon on silver (the config holds the new words). Small oddities kept: the home card's flag is behind the car, and the
silver trophy's car is partly hidden behind the crayon.
