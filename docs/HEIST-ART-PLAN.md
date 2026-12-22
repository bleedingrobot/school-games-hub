# Carrot Heist art plan (docs/HEIST-PLAN.md)

The rabbits, possums, carrots and ledges are drawn in code by the game. Paintings add what the hub needs and the sky behind each place; without one, the place is drawn in code too.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card (first) | `docs/heist-art/config.json` (`home-heist`) | the two rabbits sneaking off with a giant golden carrot | `src/assets/home/heist*.webp` |
| Backdrops | same (`heist-garden`, `-windmill`, `-farm`, `-woods`, `-market`) | the five places | `src/games/heist/art/places/` |
| Quests | `docs/heist-quests-art/config.json` | Heist Day, Heist Week | `src/quests/art/` |
| Trophy | `docs/heist-trophies-art/config.json` | Golden Carrot Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/heist-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
