# Little Lines art plan (docs/LINES-PLAN.md)

The original builds the whole country in code (land, rivers, woods, track, viaducts, stations, towns and trains), and that
stays: it is the look. Paintings add only what the hub needs around it.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/lines-art/config.json` | a little red steam train on a curving line through hills, a village by its station | `src/assets/home/lines*.webp` |
| Trophy | `docs/lines-trophies-art/config.json` | Golden Locomotive Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-lines-*`) | Railway Day, Railway Week | `src/quests/art/` |

No music file: the game makes its own tune and sounds in code (AUDIO_CREDITS.md). Painting: JamesGaming, `python3
scripts/game_art.py <config> paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
