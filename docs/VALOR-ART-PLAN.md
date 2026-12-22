# Valor Party art plan (docs/VALOR-PLAN.md)

The heroes, bosses and arenas are 3D and made in the game (`src/games/valor/arena/`); paintings add the title and Boss Rush screens and what the hub needs.

| Set | Config | Where it lands |
|---|---|---|
| Home card, title, Boss Rush and the game's other pictures | `docs/valor-art/config.json` | `src/assets/home/valor.webp`, `src/games/valor/arena/art/` |
| Quests (daily, total) | `docs/valor-quests-art/config.json` (`quest-valor-*`) | `src/quests/art/` |
| Trophy in bronze, silver, gold | `docs/valor-trophies-art/config.json` | `src/avatar/art/trophies/` |

Painting: JamesGaming, `python3 scripts/game_art.py valor paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones. Rebuild the game's page afterwards.
