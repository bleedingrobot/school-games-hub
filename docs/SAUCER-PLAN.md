# Saucer Snatch (id `saucer`): plan

**Status (22 Dec 2026 NZ):** live and switched on for every class with all its paintings, songs and Bella's clips (PR #1659, merged as cd5ab5b4, publish green; last mission opened on gameshub.nz, tables checked in Supabase). The songs were checked by measuring, not by ear. Not yet played live by a signed-in pupil, nor on a real iPad or Chromebook.

James, 22 Dec 2026 NZ, approved games list 15 (`docs/handover/open-source-games.md`, "List 15") and named it Saucer Snatch. Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

Hover to Abduct by IsaacSuo, **MIT licence** (copy in `src/games/saucer/ship/LICENSE` and `public/saucer/`). Credited in How to play.

- **Kept:** the idea (your beam works when you hover), the saucer, animal and building models, and rivals who steal.
- **Ours:** the five places, 20 missions, three rival captains' tricks, Sky Rush, the workshop, looks, Space Zoo, golden animals, going easier, all pictures, music, screens and the maths moments.
- **Build:** `src/games/saucer/ship/` (plain JS and three) built by `node scripts/saucer-ship.mjs` into `public/saucer/`, checked by `scripts/saucer-ship.test.ts`. It runs in a full-window iframe; `SaucerGame.tsx` talks to it by postMessage (`ship/js/hub.js`, message key `saucer`, save keys `saucer.*`). `?debug` exposes `window.__ss`.

## The short version

- **Missions:** 20 in 5 places (Sunny Farm, Quacksville, Splash Bay, Mount Brrr, Moon Base): reach a score, finish a list, or beat a rival captain at the end of each place. Three stars each: pass, do it really well, a maths gold star.
- **Sky Rush:** everything you snatch adds time. How long can you keep flying?
- **Workshop:** 30 upgrades bought with space coins. **Saucers, beams and hats:** 14 to win with stars. **Space Zoo:** 84 things to collect.
- A **maths set** (5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Mega Beam!** (`power`) | gold button (key Q), once a flight | a giant beam that works while you fly, 8 seconds | nothing |
| **15 more seconds!** (`rescue`) | the clock runs out too soon, once a flight | 15 more seconds | the flight ends as usual |
| **Double it!** (`star`) | after passing a mission | double coins, and the gold star | try again after another go |
| **Win it!** (`unlock`) | first pick of a look with enough stars | it's theirs | try again any time |

Everything waits while a question or card is up.

## Beatable

`node scripts/saucer-play.mjs` plays all the missions with three pretend pupils (wobbly, steady, sharp), buying upgrades as they go. 22 Dec 2026: every mission takes 1 to 2.7 tries. Each loss makes the mission easier (`easeFor`). It says TOO HARD if one gets too hard, so run it after changing missions, prices or rivals. All 20 were also played through on the real page at computer, iPad and phone sizes with no maths wins.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** beat all five places, then all 60 stars, every look and the whole Space Zoo; the Golden Saucer Trophy.
2. **Season game?** No. 3. **Play a day:** one new mission a day (below); replays and Sky Rush never stop. 4. **Progress:** places, stars, workshop, looks, zoo, Goals.
5. **Achievements:** nine, plus the **Golden Saucer Trophy**; see the migration.
6. **Home card:** docs/saucer-art/config.json. 7. **Guide:** a 4-card welcome read by Bella (Replay in Goals).
8. **Learning design:** maths at stops; Help me and Hear it from the shared pop-up; nothing ranks by maths.

### Days of new play

`NEW_MISSIONS_A_DAY` in `shared/saucer/config.ts` (1; 2 on a Double Turns Day; no limit with Unlimited today). The first 3 are free, so the last captain is about 3½ school weeks in, then the leftover stars and zoo.

**Leaderboard:** best Sky Rush score, longest Sky Rush, things snatched and Space Zoo kinds, read from the save (`game_measures`: `rush.score`, `rush.time`, `snatched`, `zoo`; keep those names).

**Teacher:** on/off switch (starts on), Maths column line, Progress tab column, Unlimited today ("new missions"). **Class quests:** two (sort 640/641).

## Server, data and cost

Migration `20261222203858_saucer.sql` (copied from Bite's): `saucer_saves`, `saucer_visits`, `saucer_enabled`, `teacher_set_saucer`, hub hooks, 9 achievements, the trophy (sort 790). Function `supabase/functions/saucer/` (rules `shared/saucer/server.ts`).

## Stages

1. The whole game (one PR).

Preview: `PREVIEW=saucer npx vite --config vite.game-preview.config.ts`.
