# Skateboard Halfpipe art plan

The original draws the three parks, the riders, the crowd and the dog in code; that stays. Painted pictures are only the
hub's own:

| What | Config | Picture | Files |
|---|---|---|---|
| Home card | `docs/halfpipe-art/config.json` | a sunny skate park, a skater flying over the halfpipe, scooter and BMX friends | `src/assets/home/halfpipe*.webp` |
| Trophy | `docs/halfpipe-trophies-art/config.json` | Golden Skateboard Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-halfpipe-*`) | Skate Day, Skate Week | `src/quests/art/` |

Painted on James's PC with ComfyUI (one try each, then repaint only weak ones). When the home card lands, take `halfpipe`
out of `NOT_PAINTED_YET` in `src/games/art.test.ts`.
