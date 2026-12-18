# Paper Boat art plan (docs/BOAT-PLAN.md)

The original draws everything in code (the shader water, neon signs, boat, lanterns, debris), and that stays: it is the look. Paintings add the parts the original never had.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card + Boat Shed | `docs/boat-art/config.json` | home card; 11 paper boats for the shed (plain + the 10 looks in `river/stash.ts`) | `src/assets/home/boat*.webp`, `src/games/boat/art/looks/` |
| Trophy | `docs/boat-trophies-art/config.json` | Golden Boat Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-boat-*`) | Sail Day, Sail Week | quests art |
| Music | `src/games/classlive/music/MAKING.json` (`game-boat`) | calm rainy-night lofi tune (ACE-Step on JamesGaming) | `src/games/classlive/music/game-boat.mp3` |

In the game, each look is drawn in code (`river.ts` `drawBoat`: its paper colours, a pattern and a flag), so a new look needs both a `LOOKS` entry and a painting. Painting: JamesGaming, `python3 scripts/game_art.py docs/<set>/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
