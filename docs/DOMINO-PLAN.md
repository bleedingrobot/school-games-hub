# Domino Topple (id `domino`): plan

**Status (22 Dec 2026 NZ):** LIVE and switched on for every class (PR #1660), with paintings, two music tracks, Bella's clips and the 3-week New tag. Not yet played on a real iPad or Chromebook.

James approved games list 15 (`docs/handover/open-source-games.md`, "List 15"). Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

Domino Topple by Ron Picard, https://github.com/ronpicard/domino-topple, **MIT licence** (copy in `src/games/domino/table/LICENSE`). Everything in it is made in code: no models, pictures or sound files. Credited in How to play.

- **Kept:** the physics world (Rapier), rows drawn with a finger, the pieces (ramp, stairs, seesaw, marble, bridge, spring), the starters (hammer, toy car, marble), the study, garage and playroom, the camera.
- **Changed:** rows join up with the start, goal and star by themselves and never land half off a step; a missed run goes straight back to building with a red ring where it stopped; brighter rooms; a home-made shine in place of the drei and postprocessing libraries.
- **Ours:** all 40 levels, the giant domino, cannon, block tower, castle and rocket, the Birthday Party and Moon Base rooms, the Topple Party, the 14 domino sets, the Magic hand, all screens, five room paintings, two tunes (ACE-Step, `src/games/domino/music/MAKING.json`) and the maths moments.

## The short version

- **A level:** lay dominoes and pieces between Start and Goal, press GO and watch. Three stars: reach the goal, knock over the gold star, answer right.
- **Five rooms of eight levels:** the Study (rows, bends, forks), the Workshop (stairs, ramps, bridges, seesaws, marbles), the Playroom (toy car, springs, two starts), Birthday Party (cannons, castles, giants), Moon Base (light gravity, rockets). The first four are open, then **two new levels a day** (18 school days, about 4 weeks). Replays are free.
- **Topple Party:** a free table with a box of every piece, bigger with every star. The score is how many topple in one go. The table is kept between visits.
- **Help:** after two misses in a row the Magic hand button grows and pulses.
- **Maths moments (way A, ladder questions):** Magic hand (glowing shapes show where every piece goes; sweep a finger to build them), 20 more dominoes at the party, the gold star, each of 12 domino sets. A set is five moments: 2 points and 1 for each right answer.
- **Leaderboard:** biggest topple, stars, total toppled (`game_measures`), and achievements.
- **Achievements:** 9, and the Golden Domino Trophy (a go on 20 different days). Quests: `domino-daily`, `domino-total`.

## Checking the levels

`node scripts/domino-play.mjs [first] [last] --n=12` plays levels without a screen: the level's own answer must reach the goal and the star, an empty table must not, and pretend pupils with wobbly fingers must mostly win. Run it after changing `game/levels/plans.ts`, `pieces.ts`, `placement.ts` or `sim.ts`. On 22 Dec 2026 every level passed.

While developing, `window.__domino.spot(x, y, z)` says where a spot on the table is on the screen, so a browser script can play. It isn't in the built game.

## Files (`src/games/domino/`)

| What | Where |
|---|---|
| Physics, pieces, laying rows | `table/game/sim.ts`, `pieces.ts`, `placement.ts`, `editor.ts` |
| Levels | `table/game/levels/plans.ts` (the 40), `make.ts` (how a plan becomes a level) |
| 3D drawing, camera, touch | `table/scene/` |
| Screens | `DominoGame.tsx` (everything that counts), `table/ui/Table.tsx` (one table), `table/ui/Rooms.tsx` (menu, sets) |
| The save | `table/save.ts` (the leaderboard reads `party`, `sum`, `fallen`: keep the names) |
| Words | `words.ts` |
| Server | `shared/domino/`, `supabase/functions/domino/`, migration `20261222204632_domino.sql` |
| Art | docs/DOMINO-ART-PLAN.md |

Three.js, React Three Fiber and Rapier load only when a table opens.
