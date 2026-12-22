# Maze Duel art plan (docs/MAZEDUEL-PLAN.md)

The mazes, explorers, keys and bag things are drawn in code (`src/games/mazeduel/board.ts`, `critters.ts`); paintings add what the hub needs and a banner for each place on Maze Road. Kept short on purpose: the painting queue is long.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card (first) | `docs/mazeduel-art/config.json` (`home-mazeduel`) | a fox and a panda racing to the golden gate | `src/assets/home/mazeduel*.webp` |
| Trophy | `docs/mazeduel-trophies-art/config.json` | Golden Key Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/mazeduel-quests-art/config.json` | Maze Day, Maze Week | `src/quests/art/` |
| Places | `docs/mazeduel-art/config.json` (`mazeduel-garden`, `-beach`, `-ice`, `-night`, `-manor`, `-space`) | the six places | `src/games/mazeduel/art/worlds/` (without one, the place's own colour) |

Painting: JamesGaming, `python3 scripts/game_art.py docs/mazeduel-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones.
