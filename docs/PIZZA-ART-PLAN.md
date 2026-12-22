# Block City Pizza Dash art plan (docs/PIZZA-PLAN.md)

The city, karts, rivals, traffic and blocks are made in code by the game (`src/games/pizza/city/`); paintings add the cards and what the hub needs.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/pizza-art/config.json` (`home-pizza`) | a red block kart with a pizza flying off a ramp in a sunny block city | `src/assets/home/pizza*.webp` |
| Area cards | same (`pizza-town`, `-beach`, `-snow`, `-dino`, `-moon`) | one place each, on top of its shift cards | `src/games/pizza/city/art/areas/` (without one, a plain sky) |
| Quests | `docs/quests-art/config.json` (`quest-pizza-*`) | Pizza Day, Pizza Week | `src/quests/art/` |
| Trophy | `docs/pizza-trophies-art/config.json` | Golden Slice Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Music | `src/games/pizza/city/music/MAKING.json` | the game's theme, an upbeat loop (ACE-Step on JamesGaming) | `src/games/pizza/city/music/theme.mp3` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/pizza-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Music: check for dropouts with `ffmpeg -i theme.mp3 -af silencedetect=n=-40dB:d=0.08 -f null -`.
