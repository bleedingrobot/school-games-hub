# Clay Brigade (id `clay`): plan

List 12, game 2. A toy army march: walk a clay soldier up a road, shoot gates from red to blue, grow from one soldier to a
tank and an army, and storm the red clay fortress. Based on **Clay Brigade by storybook808** (MIT, Copyright (c) 2026 Steven,
`public/clay/LICENSE.txt`, credit in How to play and on the title screen). Way A maths: ladder questions on top, never in the gameplay.

## What we changed from the original

- **Art:** every toy is ours: modelled in three.js and photographed by `scripts/clay-sprites/` (`node scripts/clay-sprites/render.mjs`,
  then `python3 scripts/clay-sprites/tiles.py` and `pack.py`, which writes `public/clay/sprites.js`). Card, trophies and quest pictures
  painted on JamesGaming (`docs/clay-*-art/config.json`).
- **Music:** four ACE-Step loops (`public/clay/music/`); the original's came from Lyria.
- **Words:** short, for Years 3 to 6. Toys pop into crumbs; nobody is hurt.
- No network, no analytics. Plain JS, no build step: edit `public/clay/{core,game,hub}.js` directly.

## Maths moments (five make a maths set)

| Moment | When | Right | Wrong or skip |
|---|---|---|---|
| Supply drop (`supply`) | Gold glowing button 20 s into each stage, once a stage | Strike full, +35 HP | March on |
| Second chance (`rescue`) | Knocked down, once a march | Up again with 60% HP, 3 s safe | The march ends |
| Double coins (`bonus`) | End of a march with coins | The coins again (at least 15) | Keep the coins |
| New strike (`strike`) | First buy of each of 5 strikes | Strike won, coins spent | Keep the coins |

2 points for a finished set plus 1 for each right answer, inside the hub's daily cap.

## Days of new play

| Maths day (`days` tally on the server) | Opens |
|---|---|
| any | March, Mortar Salvo, Big Cannon |
| 2, 5, 8, 12 | Army Builder with its captains: Squad, Tank, Scout, Sky |
| 3, 6, 10, 14 | Rocket Battery, Bomber Plane, Bath Battleship, Friendly Chopper |
| 10, 20 | Ten Day March achievement, Golden Clay Trophy |

Recruit, Veteran, Commander and Toy General open one after the other as each is beaten; Endless opens after the first win.

**8 marches a day** (`MARCHES_A_DAY`), counted when one starts; 16 on a Double Turns Day, no limit on Unlimited today. The game page keeps
the count in the pupil's save (`claybrigade.runs`, `src/games/runsToday.ts`); the game's March buttons show how many are left.

## Difficulty (played through by a robot player, over 200 whole games)

Damage taken × 0.65 / 0.8 / 0.9 / 1 and foe HP × 1 / 1.38 / 2 / 2.75 for Recruit / Veteran / Commander / Toy General (2.1 in Army Builder). A new pupil with no
upgrades falls around stage 1 or 2 and wins Recruit after about one upgrade in each row; Toy General wants about five.
Test hook, only with `?debug`: `window.__cg` (`loadScenario`, `step`, `script = 'bot'`, `autopick`, `state`).

## Saving and server

`clay_saves` (the game's own save as `{ text }`, tallies), `clay_visits` (each set), switch `clay_enabled` (starts on), 9 achievements,
the Golden Clay Trophy, 2 class quests: `supabase/migrations/*_clay.sql`, tested in `supabase/tests/database/clay.test.sql`.
Leaderboards (`game_measures` rows in the migration, docs/game-guide/11-leaderboards.md), read from the save's `claybrigade.meta`:
toys popped (`stats.kills`), most coins from one march (`bestCoins`), quickest Recruit win (`bestTime`, seconds of play) and furthest
Endless stage (`bestEndless`). "Reset everything" inside the game keeps them.

Preview: `PREVIEW=clay npx vite --config vite.game-preview.config.ts`.

## Status

- [x] Art, music, toys, hub side
- [x] Live 22 Dec 2026 (PR #1627)
