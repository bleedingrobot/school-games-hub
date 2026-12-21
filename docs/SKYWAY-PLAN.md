# Monster Skyway (id `skyway`): plan

**Status (22 Dec 2026 NZ):** built and switched on for pupils in one PR (James, 21 Dec 2026: "put all new games on by default"); paintings follow.

James, 22 Dec 2026 NZ, approved games list 11 (`docs/handover/open-source-games.md`, "List 11", game 3: "do all 5"). Maths is ladder questions on top, never designed into the driving (James 20 Dec 2026: pick games for fun; maths always comes from the pupil's ladder). Best for Years 1 to 4.

## Where it comes from (licence)

Monster Skyway by the Monster Skyway contributors, https://github.com/yanivalfasykeelusa/james-monster-skyway, **MIT licence** (copy in `vendor/monster-skyway/LICENSE` and `public/skyway/LICENSE.txt`). Plain JavaScript and three.js (MIT, from the hub's own `node_modules`); trucks, world and sounds are all made in code, with no fonts, network calls or tracking. Credited on the title screen and in How to play.

- **Build:** `vendor/monster-skyway/` is the original `src/` and `index.html` plus the eight garage portraits (as WebP), built by `node scripts/skyway-build.mjs` into `public/skyway/`, checked by `scripts/skyway-build.test.ts`. It runs in a full-window iframe; `src/games/skyway/SkywayGame.tsx` talks to it by postMessage (`vendor/monster-skyway/src/hub.mjs`, message key `skyway`, save keys `monster-skyway.progress.v1` and `monster-skyway.trucks.v1`). Copied from Kaiju Dokan.
- **Changed** (every change listed in `vendor/monster-skyway/README.md`): the family story pages, "James' Garage" wording, feedback form, move-garage and reset left out; Hub and Goals buttons; a Mega turbo gold button; a Star bonus before results; trucks after the first need a right answer once their stars are in; truck prices 300-4500 stars and 6 star races a day (were 12-100: one race of up to 77 stars opened six; James, 21 Dec 2026 NZ; see Days of new play), and a truck already won stays won; the race holds (no pause card) while a hub card is up.

## The short version

- Drive a monster truck along a raised track (Bear Woods, Sky Loop, Gator Bay, Canyon Run, or the whole Skyway). The truck drives itself; steer, jump, turbo, become a flying robot. Squash toy cars and smash crates for stars. Cruise (gentle) or Rival Race (four rival trucks that can win). Stars grow a garage of 8 trucks.
- A **maths set** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Mega turbo!** (`turbo`) | gold button 8 s into a race (key 1), once a race | 6 s turbo | nothing |
| **Star bonus!** (`bonus`) | when a race ends, before the results | +15 stars in the garage | the stars as they were |
| **New truck!** (`truck`) | picking a truck in the garage once its stars are in (7 trucks) | truck unlocked and chosen | stays locked, try again |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** every monster truck in the garage; achievements and the Golden Monster Truck Trophy.
2. **Season game?** No. 3. **Play a day:** never stopped (points stop at 40), but paced (James, 21 Dec 2026: a few weeks out of each game; he saw one race open nearly every truck): only the first `STAR_RACES_A_DAY` = 6 races a day earn garage stars (and a Star bonus), and the trucks cost 300 to 4500 stars (were 12 to 100). 4. **Progress:** the original's stars and garage, five dots for the maths set.
5. **Achievements:** First Set (1 set), Mega Turbo (5), Star Bonus (3), New Wheels (3 trucks), Bonus Champion (15 bonuses), Skyway Days (10 days), Full Garage (7 trucks), Turbo Master (25), Monster Legend (25 sets). Trophy: **Golden Monster Truck Trophy**, a set on 20 different days.
6. **Home card:** an orange monster truck flying off a ramp on a sky track (docs/skyway-art/config.json).
7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), plus the original's control hints.
8. **Learning design:** maths at stops (the race holds while a question is up); Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "sets" column, Site Pulse "maths sets". **Class quests:** Truck Day (1 set on 5 of 7 days), Truck Week (5 sets).

## Days of new play

A star race gives about 12 + 20 to 50 race stars, + 15 for a right Star bonus (about 50 to 75).

| Truck | Stars | Days at 6 races a day (~360) | Days at 3 races a day (~180) |
|---|---|---|---|
| Rumbler | 0 | 0 | 0 |
| Bear Crusher | 300 | 1 | 2 |
| Night Stomper | 700 | 2 | 4 |
| Gator Claw | 1200 | 4 | 7 |
| Rescue Roarer | 1800 | 5 | 10 |
| Shark Surge | 2500 | 7 | 14 |
| Chrome Guardian | 3400 | 10 | 19 |
| Mega Titan | 4500 | 13 | 25 |

Each truck then needs one right answer in the garage. The day count is kept in the game's own save (`monster-skyway.day.v1`, device clock); garage stars decide nothing that counts.

## Server, data and cost

Migration `20261222062257_skyway.sql` (copied from Kaiju Dokan's): `skyway_saves` (`stash` = `{ text }`: the game's `monster-skyway.*` keys; + tallies turbo/truck/bonus/visits/days), `skyway_visits` (closed over 60 days deleted), `skyway_enabled`, `teacher_set_skyway`, hub hooks, 9 achievements, the trophy, Progress tab block, class quests (sort 512/513, trophy sort 652, card order 607). Function `supabase/functions/skyway/` (rules `shared/skyway/server.ts`). The stash saves at most every 20 s while it changes and on leaving.

## Stages

1. Port the game, hub screen, maths moments, server, migration, tests, switched on (one PR)
2. Paintings (home card, quests, trophy) and Bella clips

Preview: `PREVIEW=skyway npx vite --config vite.game-preview.config.ts`.
