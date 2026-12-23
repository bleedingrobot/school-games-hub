# Hyperforge (id `hyperforge`): plan

**Status:** live since 22 Dec 2026 NZ, switched on for every class (PR #1648). 24 Dec: the Hyper boost and pause buttons now work while the other thumb is steering or boosting (James found it). Not yet tried on a real iPad or Chromebook.

James, 22 Dec 2026 NZ, approved games list 14 (`docs/handover/open-source-games.md`, "List 14"). Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

Hyperforge by rickey1990 (`HoverForgeV1`), **MIT licence** (copy in `src/games/hyperforge/engine/LICENSE` and `public/hyperforge/LICENSE.txt`). Credited in How to play.

- **Kept:** the idea of drawing a line that becomes a 3D racetrack with banks, loops, twisters and jumps; hover pilots with their own tricks; the planets; the wheeled-car version (our Green Valley world).
- **Not used:** the ten pilot portraits (the licence check couldn't clear them). Ours are painted (`docs/HYPERFORGE-ART-PLAN.md`).
- **Ours:** the track solver and driving (a craft never leaves its track by accident), 15 tracks, the Star Cups, champions' briefs, upgrades, craft, prizes, Time trial's ghost, thumb controls, all screens and the maths moments.
- **Build:** `src/games/hyperforge/engine/` built by `node scripts/hyperforge-engine.mjs` into `public/hyperforge/`, checked by `scripts/hyperforge-engine.test.ts`. It runs in a full-window iframe; `HyperforgeGame.tsx` talks to it by postMessage (`engine/js/hub.js`, message key `hyperforge`, save key `hyperforge.save`). `?debug` exposes `window.__hf`.

## The short version

- **Star Cups:** 20 races in 5 cups (Cloud, Frost, Neon, Ember, Star). Three races on made tracks, then the pupil **draws a track to a champion's wishes** ("2 loops and a jump") and races them on it. Finish in the top 3 (or beat the champion) to pass. Three stars each: pass, win, a maths gold star.
- **My tracks:** up to 6 of the pupil's own, drawn with a finger, with pieces to tap on and slide along, in any open world. Race them at three levels or against your own ghost. Names are made up with 🎲: pupils type nothing.
- **Time trial:** three laps alone, everyone in the same craft. **Upgrades:** 20, bought with sparks. **Craft and paints:** 16 to win with stars.
- A **maths set** (5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Hyper boost!** (`power`) | gold button (key Q), once a race | 8 seconds of top speed, full shields and boosts | nothing |
| **Shields back!** (`rescue`) | shields run out, once a race | straight back with full shields | the usual short wait |
| **Gold star!** (`star`) | after passing a race (or winning on your own track) | double sparks, and the gold star | try again after another go |
| **New prize!** (`unlock`) | first pick of a craft or paint with enough stars | it's theirs | try again any time |

Everything waits while a question or card is up, and the race eases back in after it.

## Beatable

`node scripts/hyperforge-play.mjs <hands_off|wobbly|steady|sharp> [runs]` plays all 20 races with a pretend pupil who buys upgrades on the way, and says TOO HARD when a race takes 5 tries or more. 22 Dec 2026: sharp passes nearly all first try, steady in 1 to 2.5, wobbly in 1 to 3.5 (the last champion 3.5 to 5). Nobody ever fell short on a jump. Rivals ease off after each loss (`easeFor`, `hurtFor`, `toughFor` in `engine/js/setup.js`) and hurry on a run of wins (`heat` in the save).

All 20 races were also raced to a pass on the real screens in a browser, with the champions' tracks drawn on the real board, and 36 silly drawings (scribbles, spirals, knots, zigzags) were forged and raced: each finished, and a drawing under 700 m is asked for again.

**After changing driving, tracks, prices or rivals, run all four pretend pupils again.**

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** win all five cups, then all 60 stars and every craft and paint; the Star Forge Trophy.
2. **Season game?** No. 3. **Play a day:** one new race a day (below); replays, My tracks and Time trial never stop. 4. **Progress:** the cups, stars, upgrades, craft, Goals.
5. **Achievements:** nine, plus the **Star Forge Trophy** (a race on 20 different days); see the migration.
6. **Home card:** docs/hyperforge-art/config.json. 7. **Guide:** a 4-card welcome read by Bella (Replay in Goals); the first races say what each button does.
8. **Learning design:** maths at stops; Help me and Hear it from the shared pop-up; nothing ranks by maths.

### Days of new play

`NEW_RACES_A_DAY` in `shared/hyperforge/config.ts` (1; 2 on a Double Turns Day; no limit with Unlimited today). The first three races are free (`FREE_RACES` in `engine/js/save.js`), so the last champion is about 3½ school weeks in, then the leftover stars.

**Leaderboard:** best lap (on Sky Oval, same craft for everyone), races won, loops flown and sparks earned, read from the save (`game_measures`: keep the names `trial.0`, `won`, `loops`, `earned`), besides achievements.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "races" column, Site Pulse, Unlimited today ("new races"). **Class quests:** two (sort 622/623).

## Server, data and cost

Migration `*_hyperforge.sql` (copied from Overdrive Riot's): `hyperforge_saves` (up to 40 KB, for the drawn tracks), `hyperforge_visits` (closed over 60 days deleted), `hyperforge_enabled`, `teacher_set_hyperforge`, hub hooks, 9 achievements, the trophy (sort 776). Function `supabase/functions/hyperforge/` (rules `shared/hyperforge/server.ts`). A finish counts at most once every 40 seconds. The save goes up at most every 20 s while it changes, after each race and on leaving. The picture steps down through quality levels by itself on slow devices. Pupils' tracks are only ever seen by the pupil who drew them.

## Stages

1. The whole game (one PR).

Preview: `PREVIEW=hyperforge npx vite --config vite.game-preview.config.ts`.
