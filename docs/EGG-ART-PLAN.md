# Egg Attack art plan (docs/EGG-PLAN.md)

The backdrops, creatures and T-rexes are the original game's pixel art (MIT); food and hats are drawn in code. Paintings add only what the hub needs. Until they are back, drawn pictures put together from the game’s own pixel art stand in for them, in the same places.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/egg-art/config.json` (`home-egg`) | two T-rexes guarding a spotted egg | `src/assets/home/egg*.webp` |
| Quests | `docs/egg-quests-art/config.json` | Nest Day, Nest Week | `src/quests/art/` |
| Trophy | `docs/egg-trophies-art/config.json` | Golden Egg Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/egg-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
