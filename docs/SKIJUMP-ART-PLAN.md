# Extreme Ski Jumping art plan (docs/SKIJUMP-PLAN.md)

The hills, ramps, crowds, trees, towers, monsters and skier are made in code by the game (`src/games/skijump/hill/`); paintings add the far view and what the hub needs.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/skijump-art/config.json` (`home-skijump`) | a red ski jumper in a V high over a snowy hill | `src/assets/home/skijump*.webp` |
| Backdrops | same (`skijump-sheep`, `-pine`, `-neon`, `-monster`, `-space`) | the far view in each place | `src/games/skijump/hill/art/backdrops/` (without one, a plain sky) |
| Quests | `docs/quests-art/config.json` (`quest-skijump-*`) | Ski Jump Day, Ski Jump Week | `src/quests/art/` |
| Trophy | `docs/skijump-trophies-art/config.json` | Golden Skis Trophy in bronze, silver, gold | `src/avatar/art/trophies/` |
| Music | `src/games/skijump/hill/music/MAKING.json` | the theme, an upbeat winter loop (ACE-Step on JamesGaming) | `src/games/skijump/hill/music/theme.mp3` |

Painting: JamesGaming, `python3 scripts/game_art.py docs/skijump-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026).
