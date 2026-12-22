# Malina art plan (docs/MALINA-PLAN.md)

The heroes, nibblers, towers, tools and lands are drawn in code by the game, in 3D; paintings add what the hub needs and a banner for each land. Paint the home card first: the PC's queue is long, and everything else has a drawn stand-in.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/malina-art/config.json` (`home-malina`) | Prickle and Brock in front of the raspberry bush | `src/assets/home/malina*.webp` |
| Trophy | `docs/malina-trophies-art/config.json` | Golden Raspberry Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Quests | `docs/malina-quests-art/config.json` | Berry Day, Berry Week | `src/quests/art/` |
| Land banners | `docs/malina-art/config.json` (`malina-garden`, `-glade`, `-orchard`, `-ember`, `-isle`) | the five lands | `src/games/malina/art/lands/` (without one, the land's own colour) |

Painting: JamesGaming, `python3 scripts/game_art.py docs/malina-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
