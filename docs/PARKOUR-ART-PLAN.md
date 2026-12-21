# Parkour Universe art plan (docs/PARKOUR-PLAN.md)

The platforms, planets and worlds are drawn in code by the game (MIT, `src/games/parkour/course/`); paintings add what it lacked.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/parkour-art/config.json` (`home-parkour`) | runner leaping between floating platforms to a golden beacon | `src/assets/home/parkour*.webp` |
| Sky | same (`sky`, scene 2:1) | a nebula panorama wrapped round the world | `src/games/parkour/course/art/sky.webp` |
| Floor | same (`ground`, mirrored texture) | space-station floor panels for campaign and code levels | `course/art/ground.webp` |
| Runners | same (`skin-0` … `skin-6`) | the seven runners for the Runner tab | `course/art/skin-<n>.webp` |
| Quests | `docs/quests-art/config.json` (`quest-parkour-*`) | Parkour Day, Parkour Week | `src/quests/art/` |
| Trophy | `docs/parkour-trophies-art/config.json` | Golden Sneaker Trophy, bronze/silver/gold | `src/avatar/art/trophies/` |

After painting into `course/art/`, run `node scripts/parkour-course.mjs`. Until the home card lands the game is in `NOT_PAINTED_YET` (`src/games/art.test.ts`). Paint on JamesGaming: `python3 scripts/game_art.py docs/parkour-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones.
