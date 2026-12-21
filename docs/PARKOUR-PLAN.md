# Parkour Universe (id `parkour`): plan

**Status (21 Dec 2026 NZ):** built and switched on in one PR (James, 21 Dec 2026: new games go live switched on for every class). Stand-in art until the paintings land (docs/PARKOUR-ART-PLAN.md).

James approved games list 10 on 21 Dec 2026 NZ (`docs/handover/open-source-games.md` "List 10", game 4). Maths is ladder questions on top, never designed into the running (James 20 Dec 2026).

## Where it comes from (licence)

Parkour Universe by Isaac Olmstead, https://github.com/IsaacOlmstead/Parkour-Universe, **MIT licence** (`src/games/parkour/course/LICENSE`). One HTML page; everything is drawn in code except the nebula sky, which the original loaded from an image host and we replaced with our own painting. three.js r146 and cannon.js 0.6.2 (both MIT) are bundled in `course/vendor/` (from the npm registry) instead of unpkg. Credited on the menu and in How to play.

- **Build:** `node scripts/parkour-course.mjs` copies `src/games/parkour/course/` into `public/parkour/` (checked by `scripts/parkour-course.test.ts`, which also fails on any http link). It runs in a full-window iframe; `src/games/parkour/ParkourGame.tsx` talks to it by postMessage (`course/hub.js`, message key `parkour`, save keys `parkour.*`: `parkour.save` and `parkour.world.<id>`).
- **Changed:** IndexedDB swapped for localStorage keys the hub saves per pupil; builds capped at 300 blocks a world; a little helmeted runner with 7 skins instead of a green box (and it stays upright); painted sky and floor (drawn stand-ins until painted); a Runner tab; worlds other than Earth locked; Rocket boots button (E on a keyboard); a gold Time bonus offer after each level; Hub and Goals buttons on the menu. `?debug` exposes `window.parkour`.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Rocket boots!** (`boots`) | button in a level, once a level | 20 s of big jumps and turbo bounces in the air | nothing, level carries on |
| **Time bonus!** (`bonus`) | big gold offer after each level (small "No thanks") | 10% off the level's time (and its best) | the time as run |
| **New world!** (`world`) | each of 5 locked worlds on the Worlds tab | world unlocked | stays locked |
| **New runner!** (`skin`) | each of 6 locked runners on the Runner tab | runner unlocked and worn | stays locked |

A maths set is 5 moments: 2 points + 1 per right answer, inside 40 a day.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** 100 campaign levels, Turbo Mode to the Moon, every world and runner; achievements and the Golden Sneaker Trophy.
2. **Season game?** No. 3. **Play a day:** no limit. 4. **Progress:** the original's cleared count and best times, five dots for the maths set.
5. **Achievements (10):** First Set, Rocket Feet (5 boots), New World (1), New Look (3 runners), Speedy Runner (10 time bonuses), Parkour Days (10 days), Space Explorer (5 worlds), Full Crew (6 runners), Sky Jumper (25 boots), Master Runner (25 sets). Trophy **Golden Sneaker Trophy**: a set on 20 different days (sort 590).
6. **Home card:** a runner leaping between floating platforms toward a golden beacon (docs/parkour-art/config.json).
7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), plus the original's touch hints.
8. **Learning design:** the level waits while a question is up; Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "sets" column, Site Pulse "maths sets". **Class quests:** Parkour Day (1 set on 5 of 7 days), Parkour Week (5 sets), sorts 488/489.

## Server, data and cost

Migration `20261221205222_parkour.sql` (copied from Hot Air): `parkour_saves` (`stash` = `{ text }`, at most 60 000 bytes; tallies boots/world/skin/bonus/visits/days), `parkour_visits` (closed over 60 days deleted), `parkour_enabled`, `teacher_set_parkour`, `teacher_parkour_student`, hub hooks, achievements, trophy, Progress tab block, class quests. Function `supabase/functions/parkour/` (rules `shared/parkour/server.ts`). Saves at most every 20 s while the save changes and on leaving.

Preview: `PREVIEW=parkour npx vite --config vite.game-preview.config.ts`.

**7 new levels a day** (James, 21 Dec 2026): a pupil can clear at most `NEW_LEVELS_A_DAY` (7 = ceil(100/15)) campaign levels or level codes
they haven't cleared before each NZ day; replays, Turbo, the Moon and the worlds are free. The game counts them in its save (`day {date, won}`,
in `src/games/parkour/course/index.html`, copied to `public/parkour/` by `scripts/parkour-course.mjs`); the server's `load` sends `newLevels`
(7, 14 on a Double Turns Day, null on Unlimited today, via `turnDay`) and `today`, which the hub passes to the frame in an `init` message.
A locked-for-today level shows a moon.
