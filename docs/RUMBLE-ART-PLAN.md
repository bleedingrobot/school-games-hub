# Rumblewild art plan (docs/RUMBLE-PLAN.md)

Without a picture a card shows its emoji and a land its own colour, so the game always works.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/rumble-art/config.json` (`home-rumble`) | critters springing out of cards on to a board | `src/assets/home/rumble*.webp` |
| Champions | same | Cinder, Bramble, Marina, Zephyr | `src/games/rumble/art/champions/` |
| Cards | same | all 55, square, one critter or thing filling the picture (they are also the pieces on the board) | `src/games/rumble/art/cards/` |
| Lands | same | the five lands, seen from above behind the board | `src/games/rumble/art/lands/` |
| Trophy | `docs/rumble-trophies-art/config.json` | Golden Paw Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/rumble-quests-art/config.json` | Rumble Day, Rumble Week | `src/quests/art/` |

Friendly and funny: no weapons, blood or scary faces.

Painting: JamesGaming, `python3 scripts/game_art.py docs/rumble-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
