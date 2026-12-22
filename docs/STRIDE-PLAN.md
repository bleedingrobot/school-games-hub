# Iron Stride (id `stride`): plan

**Status (22 Dec 2026 NZ):** live and switched on for every class (PR #1673, merged as 1d6d68d3, publish green; last mission opened on gameshub.nz, tables, function and leaderboard rows checked in Supabase). All its paintings and four songs were added in a second PR straight after. The songs were checked by measuring, not by ear. Not yet played live by a signed-in pupil, nor on a real iPad or Chromebook.

James, 22 Dec 2026 NZ, approved games list 17 (`docs/handover/open-source-games.md`, "List 17"). Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

Iron Stride by Ron Sissons, **MIT licence** (copy in `src/games/stride/mech/LICENSE` and `public/stride/`). Credited in How to play. Its sky, ground and armour pictures and its icon have no clear licence, so **none of them is used**.

- **Kept:** the idea (a walking mech with laser heat, lock-on rockets and coloured beams to restock), the walk, one thumb to walk and one to aim.
- **Ours:** the five places, 20 missions, every robot and five bosses, Robot Rush, the workshop, looks, Robot File, golden cogs, going easier, all pictures, models, music, screens and the maths moments.
- **Build:** `src/games/stride/mech/` (plain JS and three) built by `node scripts/stride-mech.mjs` into `public/stride/`, checked by `scripts/stride-mech.test.ts`. It runs in a full-window iframe; `StrideGame.tsx` talks to it by postMessage (`mech/js/hub.js`, message key `stride`, save keys `stride.*`). `?debug` exposes `window.__is`.
- **Files:** `sim.js` (every rule, no page), `land.js` (the places), `missions.js`, `shop.js`, `save.js`; `stage.js`, `world.js`, `robots.js`, `scenery.js` (what is drawn, all made in code); `main.js` (screens).

## The short version

- **Missions:** 20 in 5 places (Green Valley, Rusty Canyon, Frozen Pass, Lost City, Ember Mountain): walk somewhere, beat robots, stop a convoy, collect power cores, break signal masts, hold a ring, and a robot boss at the end of each place. Three stars each: finish, finish with half your armour, a maths gold star.
- **Bosses:** Clanker stomps, Duchess Dune charges, Frostbyte hides in a bubble (rockets pop it), Professor Fizz calls Buzzers, the Warlord does it all. Every enemy is a robot that falls to bits.
- **Robot Rush:** wave after wave, a boss every fifth.
- **Workshop:** 30 upgrades bought with cogs. **Paints, lasers and hats:** 14 to win with stars. **Robot File:** 14 robots. **Golden cogs:** 5 hidden in every place.
- A **maths set** (5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Overdrive!** (`power`) | gold button (key Q), once a mission | 10 seconds of stronger, faster lasers that never get hot | nothing |
| **Emergency repair!** (`rescue`) | knocked out, once a mission | back on its feet on the spot | the mission ends as usual |
| **Double it!** (`star`) | after passing a mission | double cogs, and the gold star | try again after another go |
| **Win it!** (`unlock`) | first pick of a look with enough stars | it's theirs | try again any time |

Everything waits while a question or card is up.

## Beatable

`node scripts/stride-play.mjs` plays all the missions with three pretend pupils (wobbly, steady, sharp), buying upgrades as they go. 22 Dec 2026: every mission takes 1 to 3 tries. Each loss makes the mission easier (`easeFor`). It says TOO HARD if one gets too hard, so run it after changing missions, prices or robots. All 20 were also played through on the real page at computer and phone sizes with no maths wins.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** beat the Warlord, then all 60 stars, every look, the Robot File and all 25 golden cogs; the Golden Stride Trophy.
2. **Season game?** No. 3. **Play a day:** one new mission a day (below); replays and Robot Rush never stop. 4. **Progress:** places, stars, workshop, looks, Robot File, Goals.
5. **Achievements:** nine, plus the **Golden Stride Trophy**; see the migration.
6. **Home card:** docs/stride-art/config.json. 7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), and hints through the first mission.
8. **Learning design:** maths at stops; Help me and Hear it from the shared pop-up; nothing ranks by maths.

### Days of new play

`NEW_MISSIONS_A_DAY` in `shared/stride/config.ts` (1; 2 on a Double Turns Day; no limit with Unlimited today). The first 3 are free, so the Warlord is about 3½ school weeks in, then the leftover stars and golden cogs.

**Leaderboard:** best Robot Rush score, highest wave, robots beaten and golden cogs found, read from the save (`game_measures`: `rush.score`, `rush.wave`, `beaten`, `found`; keep those names).

**Teacher:** on/off switch (starts on), Maths column line, Progress tab column, Unlimited today ("new missions"). **Class quests:** two (sort 812/813).

## Server, data and cost

Migration `20261222213941_stride.sql` (copied from Saucer Snatch's): `stride_saves`, `stride_visits`, `stride_enabled`, `teacher_set_stride`, hub hooks, 9 achievements, the trophy (sort 812). Function `supabase/functions/stride/` (rules `shared/stride/server.ts`).

## Stages

1. The whole game (one PR).

Preview: `PREVIEW=stride npx vite --config vite.game-preview.config.ts`.
