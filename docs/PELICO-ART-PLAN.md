# Pelico Mania art plan (docs/PELICO-PLAN.md)

The pelican, bikes, track, plants and gadgets are drawn in code by the game (`src/games/pelico/bike/`); paintings add the far view and what the hub needs.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/pelico-art/config.json` (`home-pelico`) | the pelican leaping a pier on its bike | `src/assets/home/pelico*.webp` |
| Backdrops | same (`pelico-bay`, `-canyon`, `-reef`, `-fjord`, `-atoll`, `-volcano`) | the far view in each world | `src/games/pelico/bike/art/backdrops/` (without one, drawn hills) |
| Quests | `docs/quests-art/config.json` (`quest-pelico-*`) | Pelican Day, Pelican Week | `src/quests/art/` |
| Trophy | `docs/pelico-trophies-art/config.json` | Golden Fish Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Music | `src/games/pelico/bike/music/MAKING.json` | a riding tune and a faster one for Fish Rush (ACE-Step on JamesGaming) | `src/games/pelico/bike/music/` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/pelico-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
