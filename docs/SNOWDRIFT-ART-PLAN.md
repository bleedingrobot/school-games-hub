# Snowdrift Valley art plan (docs/SNOWDRIFT-PLAN.md)

The original builds the whole valley in code (terrain, cabins, penguins, fish, the café, sky and aurora) and synthesises every
sound and its music, and that stays: it is the look. Paintings add only what the hub needs around it.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/snowdrift-art/config.json` | a penguin in a Santa hat belly-sliding into a snowy Christmas town | `src/assets/home/snowdrift*.webp` |
| Trophy | `docs/snowdrift-trophies-art/config.json` | Snowflake Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-snowdrift-*`) | Snow Day, Snow Week | `src/quests/art/` |

No music file: the original makes its own music in code (a marimba in town, chords in the café, chimes on the Peaks).
Painting: JamesGaming, `python3 scripts/game_art.py <config> paint <inbox> --tries 1`, then `tidy`; one try each, repaint
only weak ones (James, 14 Dec 2026). Then take `snowdrift` out of `NOT_PAINTED_YET` in `src/games/art.test.ts`.

**Status (21 Dec 2026 NZ):** painted, one try each; the home card was repainted once (try 2, the first sat on a wheeled board).
