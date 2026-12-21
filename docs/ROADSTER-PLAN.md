# Roadster Flip (id `roadster`): plan

**Status (21 Dec 2026 NZ):** built and switched on for every class in one PR (James, 21 Dec 2026: "Please just put all new game on by default"); New tag from 21 Dec 2026.

James, 21 Dec 2026 NZ: approved games list 10 (`docs/handover/open-source-games.md` "List 10", game 5). Maths is ladder questions on top, never designed into the stunts (James 20 Dec 2026: pick games for fun; maths always comes from the pupil's ladder).

## Where it comes from (licence)

Roadster Flip by thefhiter, https://github.com/thefhiter/roadster-flip, **MIT licence** (copy in `src/games/roadster/stunt/LICENSE`). Everything is made in code: the car (lofted from cross-sections), ramps, parked cars, smoke and the Web Audio sound. three.js (MIT) comes from the hub's own `node_modules` instead of the vendored copy; the Grandstander font (SIL OFL, `stunt/fonts/OFL.txt`) replaces Google Fonts. Credited on the menu and in How to play. The original car was modelled on a real electric roadster; the game has no badges or brand names, and the original's brand title and paint names are taken out.

- **Build:** `src/games/roadster/stunt/` is the original JavaScript (docs, tests, screenshot tool, server and vendored three left out), built by `node scripts/roadster-stunt.mjs` into `public/roadster/` (`index.html` + `build/`), checked by `scripts/roadster-stunt.test.ts`. It runs in a full-window iframe; `src/games/roadster/RoadsterGame.tsx` talks to it by postMessage (`stunt/js/hub.js`, message key `roadster`, save keys `roadster.*`). `window.__game.auto = { spin: 1 }` in the frame lets the autopilot drive a run (tests).
- **Changed:** a sunny day instead of night, each world with its own sky and ground (Earth grass, Moon dust under a black sky, red Mars, purple Arcade); a kid-friendly menu (challenge, world and paint picks with locks, Start, Hub, Goals) in place of the title and the tuning panel (no sliders); two new challenges, **Mega Ramp** (taller J-ramp: 14 m pipe, 26 m wall, 12 m ceiling) and **Long Jump** (eight cars, 30° kicker), both `physics.js` `makeLevel`; the speed window for each jump in each world (`JUMP_WINDOWS` in main.js, worked out with the autopilot: none on the Moon's Car Jump); eight paints (two free); hints that name the on-screen buttons on tablets.

## The short version

- J-Ramp: drive up a J-shaped ramp on suction, ride the ceiling upside down, let go, flip, and land on the lift thrusters. Car Jump: hit the kicker inside the speed window and clear the parked cars. Score = rotation + air time + landing grade + gas left (jumps: distance + cars + landing + gas). Best score per challenge.
- A **maths set** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Super tank!** (`tank`) | big gold button at the start of each run, until the car moves | +50% thruster gas this run (and more "gas left" points) | the normal tank |
| **Landing bonus!** (`bonus`) | after every successful run, before the results | +20% on the run's score (and its best) | the score as landed |
| **New challenge!** (`ramp`) | first pick of Mega Ramp or Long Jump | unlocked and picked | stays locked |
| **New world!** (`world`) | first pick of Moon, Mars or Arcade | unlocked and picked | stays locked |
| **New paint!** (`paint`) | first pick of each of 6 locked paints | unlocked and painted | stays locked |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** best scores on every challenge in every world, every paint; achievements and the Golden Roadster Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (points stop at 40). 4. **Progress:** best per challenge on the menu, and five dots for the maths set.
5. **Achievements:** First Set (1 set), Super Tank (3), Stunt Bonus (5 landing bonuses), Fresh Paint (3 paints), Ramp Master (2 challenges), Stunt Days (10 days), Space Driver (3 worlds), Paint Shop (6 paints), Stunt Legend (25 sets). Trophy: **Golden Roadster Trophy**, a set on 20 different days.
6. **Home card:** a red car flipping above the J-ramp on a sunny day (docs/roadster-art/config.json).
7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), and the game's own hints and call-outs.
8. **Learning design:** maths at stops (the run is held while a question is up); Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "sets" column, Site Pulse "maths sets". **Class quests:** Stunt Day (1 set on 5 of 7 days), Stunt Week (5 sets).

## Server, data and cost

Migration `20261221205355_roadster.sql` (copied from Hot Air): `roadster_saves` (`stash` = `{ text }`: the game's `roadster.*` keys; + tallies tank/bonus/ramp/world/paint/visits/days), `roadster_visits` (closed over 60 days deleted), `roadster_enabled`, `teacher_set_roadster`, hub hooks, 9 achievements, the trophy, Progress tab block, class quests. Function `supabase/functions/roadster/` (rules `shared/roadster/server.ts`). The stash saves at most every 20 s while it changes and on leaving: under 60 requests a pupil a lesson.

## Stages

1. Port the game, hub screen, maths moments, server, migration, tests, switched on (one PR)
2. Paintings (docs/ROADSTER-ART-PLAN.md) on JamesGaming
3. Check live

Preview: `PREVIEW=roadster npx vite --config vite.game-preview.config.ts`.

## Daily limit

Runs a day: 10 (James, 21 Dec 2026, "a few weeks out of each game"), counted when one starts; twice on a Double Turns Day, none on Unlimited today. The game says each new one starts (`run` message from the frame); the game page keeps today's count in the pupil's own save (`<prefix>runs` = `YYYY-MM-DD:count`, src/games/runsToday.ts) and, once used up, replaces the game with a come-back-tomorrow note. The server sends the allowance (`runs`) and today's NZ date in the load reply.
