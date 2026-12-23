# Tower Tussle art plan (docs/TUSSLE-PLAN.md)

The castles are drawn in code so any height and look fits; paintings are the cards, the lands and what the hub needs. Paint in this order:

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/tussle-art/config.json` (`home-tussle`) | two funny towers, animals charging between them | `src/assets/home/tussle*.webp` |
| Trophy | `docs/tussle-trophies-art/config.json` | Golden Tower Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/tussle-quests-art/config.json` | Tower Day, Tower Week | `src/quests/art/` |
| Lands | `docs/tussle-art/config.json` (`land-*`) | five backdrops, empty in the middle | `src/games/tussle/art/lands/` (without one, the land's own colours) |
| Cards | `docs/tussle-art/config.json` (`card-*`) | 44 pictures, one simple thing each | `src/games/tussle/art/cards/` (without one, its emoji) |

Funny animals, toys and stars only: no swords, cannons, fire or people, and nothing from the original game.

Painting: JamesGaming, `python3 scripts/game_art.py docs/tussle-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones.
