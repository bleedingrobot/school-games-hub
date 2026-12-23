# Booster Draft art plan (docs/BOOSTER-PLAN.md)

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/booster-art/config.json` (`home-booster`) | a packet bursting open, creatures leaping out | `src/assets/home/booster*.webp` |
| Trophy | `docs/booster-trophies-art/config.json` | Golden Booster Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/booster-quests-art/config.json` | Draft Day, Draft Week | `src/quests/art/` |
| Backdrop | `docs/booster-art/config.json` (`table`) | a lantern garden at dusk, empty in the middle | `src/games/booster/art/back/` (without it, plain colours) |
| Creatures | `docs/booster-art/config.json` (`card-*`) | 48 pictures, one creature each | `src/games/booster/art/cards/` (without one, its emoji) |

Our own creatures only: nothing from Magic: The Gathering or any other card game, no weapons, no people.

Painting: JamesGaming, `python3 scripts/game_art.py docs/booster-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones.
