# Bite art plan (docs/BITE-PLAN.md)

The candies, trays, sprinkles, hats and cakes are drawn in code by the game (`src/games/bite/tray/`); paintings add what the hub needs and a banner for each tray on the Sweet Road.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/bite-art/config.json` (`home-bite`) | a pink jelly candy chomping a big blue one | `src/assets/home/bite*.webp` |
| Tray banners | same (`bite-choco`, `-berry`, `-mint`, `-gold`) | the four lands of the Sweet Road | `src/games/bite/tray/art/worlds/` (without one, the tray's own colours) |
| Quests | `docs/quests-art/config.json` (`quest-bite-*`) | Bite Day, Bite Week | `src/quests/art/` |
| Trophy | `docs/bite-trophies-art/config.json` | Golden Tooth Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |

Music and sounds: the original's own (its tune is played live by the game; the bites are its earshot recordings). Left out: the original studio's splash video, its sound and its "O" logo.

Painting: JamesGaming, `python3 scripts/game_art.py docs/bite-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
