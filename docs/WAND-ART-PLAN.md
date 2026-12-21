# Wand Duel art plan (docs/WAND-PLAN.md)

The duelling circle, wizards, spells and the Duelmaster are drawn in code by the game (MIT, `public/wand/index.html`); paintings add what the hub needs around them.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/wand-art/config.json` | two friendly cartoon wizards duelling in a glowing stone circle on a moonlit castle terrace, sparks meeting in a burst of gold stars, no text | `src/assets/home/wand*.webp` |
| Quests | `docs/quests-art/config.json` (`quest-wand-*`) | Duel Day, Duel Week | `src/quests/art/` |
| Trophy | `docs/wand-trophies-art/config.json` | Golden Wand Trophy in bronze, silver, gold (a star-tipped wand on a stand) | `src/avatar/art/trophies/` |

Until the home card is painted the game is listed in `NOT_PAINTED_YET` in `src/games/art.test.ts` (take it out when `src/assets/home/wand.webp` and `wand-small.webp` land). Painting: JamesGaming, `python3 scripts/game_art.py docs/wand-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
