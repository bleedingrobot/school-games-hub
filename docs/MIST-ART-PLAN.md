# Marble Mist art plan (docs/MIST-PLAN.md)

The courses, marbles, fog and sounds are made in code by the game (MIT, `public/mist/index.html`); paintings add what the hub needs around it.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/mist-art/config.json` | a chrome marble leading coloured marbles down a checked track in the clouds, no people, no text (try 2: try 1 had floating marbles) | `src/assets/home/mist*.webp` |
| Quests | `docs/quests-art/config.json` (`quest-mist-*`) | Marble Day, Marble Week | `src/quests/art/` |
| Trophy | `docs/mist-trophies-art/config.json` | Golden Marble Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/mist-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
