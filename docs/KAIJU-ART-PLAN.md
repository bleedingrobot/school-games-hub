# Kaiju Dokan art plan (docs/KAIJU-PLAN.md)

The 3D city, the kaiju, tanks, helicopters, sky and sea are made in code by the game (MIT, `vendor/kaiju-dokan/`); paintings add what the hub needs around them.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/kaiju-art/config.json` | a friendly green kaiju stomping a toy-like block city at sunset, a cartoon tank and helicopter, no people, bright flat storybook style, no text | `src/assets/home/kaiju*.webp` |
| Quests | `docs/quests-art/config.json` (`quest-kaiju-*`) | Stomp Day, Stomp Week | `src/quests/art/` |
| Trophy | `docs/kaiju-trophies-art/config.json` | Golden Kaiju Trophy in bronze, silver, gold (a little kaiju on a block, on a stand) | `src/avatar/art/trophies/` |

Until the home card is painted the game is listed in `NOT_PAINTED_YET` in `src/games/art.test.ts` (take it out when `src/assets/home/kaiju.webp` and `kaiju-small.webp` land). Painting: JamesGaming, `python3 scripts/game_art.py docs/kaiju-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
