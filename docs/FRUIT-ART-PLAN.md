# Fruit Slice Party art plan (docs/FRUIT-PLAN.md)

The original draws its nine fruit, the bombs and the orchard in code and makes every sound in code, and that stays: it
is the look. Paintings add only what the hub needs around it.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/fruit-art/config.json` | fruit flying over a sunny orchard, one sliced, one bomb | `src/assets/home/fruit*.webp` |
| Trophy | `docs/fruit-trophies-art/config.json` | Golden Melon Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/quests-art/config.json` (`quest-fruit-*`) | Fruit Day, Fruit Week | `src/quests/art/` |

No music file. Painting: JamesGaming, `python3 scripts/game_art.py <config> paint <inbox> --tries 1`, then `tidy`; one
try each, repaint only weak ones. Then take `fruit` out of `NOT_PAINTED_YET` in `src/games/art.test.ts`.

**Status (20 Dec 2026 NZ):** all painted on JamesGaming: the home card, the trophy in bronze, silver and gold, and both quest
pictures. First tries kept, except bronze (try 2). Prompt lesson: "collectible-card" can paint a picture frame; say the
background runs right to every edge.
