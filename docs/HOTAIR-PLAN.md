# Hot Air (id `hotair`): plan

**Status (21 Dec 2026 NZ):** LIVE with paintings (game PR #1563), switched on for pupils in the switch-on PR with a What's new line.

James, 21 Dec 2026 NZ: "Build all five" (list 8 in `docs/handover/open-source-games.md`, game 5). Maths is ladder questions on top, never designed into the flying (James 20 Dec 2026: pick games for fun; maths always comes from the pupil's ladder).

## Where it comes from (licence)

Hot Air by Jakub W. Adamczyk, https://github.com/thesigns/HotAir, **MIT licence** (copy in `src/games/hotair/flight/LICENSE`). The terrain, balloons and sound are made in code; the farm, village and alpine models (`flight/assets/models/models.glb`) were built in Blender from code by the author (`tools/blender/models.py` in the original). Grandstander font (SIL OFL, `flight/fonts/OFL.txt`) is bundled instead of Google Fonts; three.js (MIT) comes from the hub's own `node_modules` instead of a CDN. Credited on the menu and in How to play.

- **Build:** `src/games/hotair/flight/` is the original JavaScript (tools, docs, Blender files and the AGENTS file left out), built by `node scripts/hotair-flight.mjs` into `public/hotair/` (`index.html` + `build/`), checked by `scripts/hotair-flight.test.ts`. It runs in a full-window iframe; `src/games/hotair/HotAirGame.tsx` talks to it by postMessage (`flight/js/hub.js`, message key `hotair`, save keys `hotair.*`).
- **Changed:** menu Balloon row (7 colours from the original's patterns, the first free; the other balloons fly the colours you aren't), Hub and Goals buttons, Weather report and Top up! buttons in the flight, a Landing bonus before the results, a gentler power-line crash message, maths moments line in Help. Phones play upright (the original's own "turn your phone" card).

## The short version

- Burn to climb, vent to sink; every height has its own wind. Fly as far from the launch as the propane lasts and land softly: score = distance × landing (exceptional ×1.5, good ×1, rough ×0.5, crash 0). The Netherlands (easy), Tuscany (medium), Switzerland (hard); Short, Standard or Long propane; other balloons with their own pilots; records per country and propane.
- A **maths set** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Weather report!** (`weather`) | button in the flight, once a flight | the wind at every height goes on the ladder now | the ladder fills as normal (pilot balloon, other balloons) |
| **Top up!** (`gas`) | gold button once the propane is on the reserve, once a flight | +25% of a full load of propane | no more propane |
| **Landing bonus!** (`bonus`) | after every landing that isn't a crash, before the results | +20% on the flight's score (and its record) | the score as landed |
| **New balloon!** (`colour`) | first pick of each of 6 locked balloon colours | colours unlocked and flown | stays locked |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** records in each country and propane, every balloon colour; achievements and the Golden Balloon Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (points stop at 40). 4. **Progress:** the original's records and results card, and five dots for the maths set.
5. **Achievements:** First Set (1 set), Weather Watcher (5 reports), Top Up (1), New Colours (3 colours), Soft Landings (10 landing bonuses), Sky Days (10 days), Rainbow Fleet (6 colours), Wind Reader (25 reports), Master Pilot (25 sets). Trophy: **Golden Balloon Trophy**, a set on 20 different days.
6. **Home card:** a red and yellow balloon over Dutch fields, canals and a windmill (docs/hotair-art/config.json).
7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), plus the original's crew radio lines and prompts.
8. **Learning design:** maths at stops (the flight is held while a question is up); Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "sets" column, Site Pulse "maths sets". **Class quests:** Balloon Day (1 set on 5 of 7 days), Balloon Week (5 sets).

## Server, data and cost

Migration `20261221195429_hotair.sql` (copied from Rugby Goal Kick's two): `hotair_saves` (`stash` = `{ text }`: the game's `hotair.*` key; + tallies weather/gas/colour/bonus/visits/days), `hotair_visits` (closed over 60 days deleted), `hotair_enabled`, `teacher_set_hotair`, hub hooks, 9 achievements, the trophy, Progress tab block, class quests. Function `supabase/functions/hotair/` (rules `shared/hotair/server.ts`). The stash saves at most every 20 s while it changes and on leaving: under 60 requests a pupil a lesson.

## Stages

1. Port the game, hub screen, maths moments, server, migration, tests (code switch off)
2. Paintings (docs/HOTAIR-ART-PLAN.md) on JamesGaming
3. Check live, switch on, What's new

Preview: `PREVIEW=hotair npx vite --config vite.game-preview.config.ts`.

## Daily limit

Flights a day: 10 (James, 21 Dec 2026, "a few weeks out of each game"), counted when one starts; twice on a Double Turns Day, none on Unlimited today. The game says each new one starts (`run` message from the frame); the game page keeps today's count in the pupil's own save (`<prefix>runs` = `YYYY-MM-DD:count`, src/games/runsToday.ts) and, once used up, replaces the game with a come-back-tomorrow note. The server sends the allowance (`runs`) and today's NZ date in the load reply.
