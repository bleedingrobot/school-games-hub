# Demolition Derby (id `derby`): plan

**Status (22 Dec 2026 NZ):** LIVE on gameshub.nz, switched on for all classes (PR #1590, squash f1a9dec1; Test and publish green; 9 achievements, trophy, 2 quests and the `derby` function checked live). Next: a Games Hub Pulse dashboard row.

James, 22 Dec 2026 NZ: "Yup do all 5" (games list 11, `docs/handover/open-source-games.md`, game 1). Maths is ladder questions on top, never designed into the play (James 20 Dec 2026).

## Where it comes from (licence)

Demolition Derby by kjregan120 (based on Patrick Hable's drcollect/demolition-derby), https://github.com/kjregan120/demolition-derby (commit db7e864, 14 Dec 2026), **MIT licence** for the game, the five car models and their build scripts (copy in `vendor/demolition-derby/LICENSE` and `public/derby/LICENSE.txt`). three.js + Rapier physics, all sound made in code. Credited on the title screen and in How to play.

- **Files:** `vendor/demolition-derby/` (TypeScript, edits marked "Games Hub"; its README lists them), built with the hub's own vite, three and Rapier by `node scripts/derby-build.mjs` into `public/derby/` (commit it; `scripts/derby-build.test.ts` fails while the build is older than the source). It runs in a full-window iframe; `src/games/derby/DerbyGame.tsx` talks to it by postMessage (`vendor/demolition-derby/src/hub.ts`, message key `derby`, save keys `derby.*`).
- **Left out:** Google Fonts (Grandstander, OFL, bundled), the Zero Sparse sponsor skin (a real company's name and logo), the dev testkit and screenshot server, the Blender build scripts, link-preview tags.
- **Kinder words:** "wrecked" is "knocked out" / "out"; Total Destruction is "All vs you"; Wrecks column is K.O.

## The short version

- **Figure 8 race** (3, 5, 10 or 15 laps; the straights cross in the middle), **Derby** (last car running in the floodlit Bowl) and **All vs you**. Five cars, paints, neon, stripes, door number, 1 to 11 opponents, Rookie / Amateur / Pro.
- **Derby points career:** every finished match adds Derby points (match points in the Bowl, place points in a race, +20 a win, +5 for finishing); ranks Rookie → Bumper Car → Fender Bender → Panel Beater → Smash Star → Derby Legend. Kept in the game's save.
- A **maths set** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Pit crew!** (`repair`) | gold button once the car's health is under 60%, once a match | three quarters of the damage mended, lost wheels back on | nothing |
| **Second chance!** (`revive`) | the car is knocked out, once a match (big gold offer, small No thanks) | back in the match, mostly mended | out as normal |
| **Double points!** (`double`) | after each match (big gold offer, small No thanks) | the match's Derby points doubled | points as won |
| **Unlock it!** (`unlock`) | each of 3 locked cars (Hypercar, Endurance, Streamliner) and 5 locked paints | unlocked for good | stays locked |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** Derby Legend rank, every car and paint, achievements and the Golden Derby Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (points stop at 40). 4. **Progress:** rank and Derby points in the garage, five dots for the maths set.
5. **Achievements:** First Set, Pit Stop Pro (5 pit crews), Back in the Bowl (1 second chance), New Wheels (3 unlocks), Double Trouble (10 doubles), Derby Days (10 days), Full Garage (8 unlocks), Chief Mechanic (25 pit crews), Derby Champion (25 sets). Trophy: **Golden Derby Trophy**, a set on 20 different days.
6. **Home card:** three dented toy-like derby cars bumping under floodlights at dusk (docs/derby-art/config.json).
7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), plus How to play.
8. **Learning design:** maths at stops (the match waits while a question is up); Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "sets" column, Site Pulse "maths sets". **Class quests:** Derby Day (1 set on 5 of 7 days), Derby Week (5 sets).

## Server, data and cost

Migration `20261222062413_derby.sql` (copied from Kaiju Dokan's): `derby_saves` (`stash` = `{ text }`: the game's `derby.*` keys; + tallies repair/revive/unlock/doubled/visits/days), `derby_visits` (closed over 60 days deleted), `derby_enabled`, `teacher_set_derby`, hub hooks, 9 achievements, the trophy (sort 620), Progress tab block, class quests (sort 500/501). Function `supabase/functions/derby/` (rules `shared/derby/server.ts`). The stash saves at most every 20 s while it changes and on leaving: under 60 requests a pupil a lesson.

## Stages

1. Port the game, hub screen, maths moments, server, migration, tests, switched on
2. Paintings (docs/DERBY-ART-PLAN.md) and Bella's clips on JamesGaming
3. Check live, New tag

Preview: `PREVIEW=derby npx vite --config vite.game-preview.config.ts`.
