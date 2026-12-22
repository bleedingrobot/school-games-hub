# Kitchen Sync art plan (docs/KITCHEN-PLAN.md)

The kitchens, food, chefs, hats and effects are drawn in code by the game, so nothing waits for a painting. Paintings add what the hub needs and a banner for each place on the map. Nothing comes from the original repo's pictures or sounds. Our chefs are a salt shaker (Salty) and a pepper shaker (Pepper), never human chefs.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card (first) | `docs/kitchen-art/config.json` (`home-kitchen`) | Salty and Pepper cooking together | `src/assets/home/kitchen*.webp` |
| Place banners | same (`kitchen-cafe`, `-lodge`, `-beach`, `-market`, `-palace`) | the five places | `src/games/kitchen/art/places/` (without one, the place's own colours) |
| Quests | `docs/kitchen-quests-art/config.json` | Kitchen Day, Kitchen Week | `src/quests/art/` |
| Trophy | `docs/kitchen-trophies-art/config.json` | Golden Whisk Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Music | ACE-Step | one looping tune, `theme` | `src/games/kitchen/music/theme.mp3` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/kitchen-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
