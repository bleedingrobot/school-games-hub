# Sea Battle art plan (docs/SEABATTLE-PLAN.md)

The seas, boats, balls, dolphin and splashes are 3D models made in code; paintings add only what the hub needs and a banner for each sea. Paint in this order:

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/seabattle-art/config.json` (`home-seabattle`) | two toy boats in a water ball fight, a dolphin between them | `src/assets/home/seabattle*.webp` |
| Trophy | `docs/seabattle-trophies-art/config.json` | Golden Anchor Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/seabattle-quests-art/config.json` | Sea Day, Sea Week | `src/quests/art/` |
| Sea banners | `docs/seabattle-art/config.json` (`sea-bay`, `-coral`, `-lagoon`, `-ice`, `-deep`) | the five seas on the chart | `src/games/seabattle/art/seas/` (without one, the sea's own colour) |

Toy boats and water balls only: no guns, fire, smoke or warships.

Painting: JamesGaming, `python3 scripts/game_art.py docs/seabattle-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
