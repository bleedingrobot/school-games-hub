# Boundshot art plan (docs/BOUNDSHOT-PLAN.md)

The tanks, hills, skies and booms are drawn in code (`src/games/boundshot/draw.ts`), because the hills change with every shot. Paintings are only what the hub needs:

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/boundshot-art/config.json` (`home-boundshot`) | two cartoon tanks lobbing balls over a hill | `src/assets/home/boundshot*.webp` |
| Quests | `docs/boundshot-quests-art/config.json` | Boom Day, Boom Week | `src/quests/art/` |
| Trophy | `docs/boundshot-trophies-art/config.json` | Golden Boom Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/boundshot-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).

Until the paintings are in, the six pictures are drawn by the game's own drawing code (22 Dec 2026).
