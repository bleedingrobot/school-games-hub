# Delivery Dash art plan (docs/DASH-PLAN.md)

The city, cars, ramps, gates and effects are the original's own 3D models and drawing code (MIT, `src/games/dash/city3d/`). Paintings add only what the hub needs.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card (paint first) | `docs/dash-art/config.json` | two taxis racing by the bay | `src/assets/home/dash*.webp` |
| Trophy | `docs/dash-trophies-art/config.json` | Golden Taxi Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/dash-quests-art/config.json` | Dash Day, Dash Week | `src/quests/art/` |

The original's cover painting (`public/rush.webp`) is not used. Painting: JamesGaming, `python3 scripts/game_art.py docs/<set>/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones.
