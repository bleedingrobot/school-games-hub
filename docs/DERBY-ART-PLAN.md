# Demolition Derby art plan (docs/DERBY-PLAN.md)

The cars (five MIT models built by Blender scripts), both arenas, crowds, signs and sky are made by the game (`vendor/demolition-derby/`); paintings add what the hub needs around them. Cars are always plain toy-like machines: no faces, no drivers (James's quest pictures for Roadster Flip kept getting faces until the `road` style).

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/derby-art/config.json` | three dented toy-like derby cars bumping on a dirt arena at dusk under floodlights, Ferris wheel behind | `src/assets/home/derby*.webp` |
| Quests | `docs/quests-art/config.json` (`quest-derby-*`, style `road`) | Derby Day (figure 8 race), Derby Week (the Bowl at night) | `src/quests/art/` |
| Trophy | `docs/derby-trophies-art/config.json` | Golden Derby Trophy in bronze, silver, gold (a little derby car on a stand) | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py <config> paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
