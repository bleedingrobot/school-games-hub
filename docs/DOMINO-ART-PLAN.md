# Domino Topple art plan (docs/DOMINO-PLAN.md)

The tables, dominoes and rooms are 3D and drawn in code (`src/games/domino/table/scene/`); paintings are for the menu and the hub.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/domino-art/config.json` (`home-domino`) | a ring of rainbow dominoes knocking a toy castle down | `src/assets/home/domino*.webp` |
| Rooms | same (`domino-desk`, `-workshop`, `-playroom`, `-party`, `-moon`) | the picture behind each room's levels in the menu | `src/games/domino/art/rooms/` (without one, a plain colour) |
| Quests | `docs/domino-quests-art/config.json` | the day and week quest pictures | `src/quests/art/` |
| Trophy | `docs/domino-trophies-art/config.json` | Golden Domino Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Music | `src/games/domino/music/MAKING.json` | a building tune and a faster one for the Topple Party (ACE-Step on JamesGaming) | `src/games/domino/music/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/domino-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Painted 22 Dec 2026; only the home card was painted again, for a livelier one.
