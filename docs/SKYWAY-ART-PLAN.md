# Monster Skyway art plan (docs/SKYWAY-PLAN.md)

The 3D trucks, track, woods, loop, bay, toy cars and robots are made in code by the game (MIT, `vendor/monster-skyway/`); the garage portraits in `vendor/monster-skyway/public/trucks/` are renders of those same models. Paintings add what the hub needs around them.

| Set | Config | What | Where it lands |
|---|---|---|---|
| Home card | `docs/skyway-art/config.json` | a chunky orange monster truck flying off a ramp on a sky track, clouds, treetops and a bay below, no people, no faces on the truck, bright flat storybook style, no text | `src/assets/home/skyway*.webp` |
| Quests | `docs/quests-art/config.json` (`quest-skyway-*`) | Truck Day, Truck Week | `src/quests/art/` |
| Trophy | `docs/skyway-trophies-art/config.json` | Golden Monster Truck Trophy in bronze, silver, gold (a little monster truck in a wheelie, on a stand) | `src/avatar/art/trophies/` |

Until the home card is painted the game is listed in `NOT_PAINTED_YET` in `src/games/art.test.ts` (take it out when `src/assets/home/skyway.webp` and `skyway-small.webp` land). Painting: JamesGaming, `python3 scripts/game_art.py docs/skyway-art/config.json paint <inbox> --tries 1`, then `tidy`; one try each, repaint only weak ones (James, 14 Dec 2026). Vehicles kept getting faces in Roadster's quest pictures: say "no faces" in every prompt.
