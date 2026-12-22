# Wave Riders (id `waveriders`): plan

**Status (22 Dec 2026 NZ):** live and switched on for every class with paintings and Bella's clips (PR #1647, merged as cd72fed79, publish green; last race opened on gameshub.nz, tables and switches checked in Supabase). Not yet played live by a signed-in pupil, nor on a real iPad or Chromebook.

James, 22 Dec 2026 NZ, approved games list 14 (`docs/handover/open-source-games.md`, "List 14"). Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

[Wave Riders](https://github.com/developmentation/wave-riders) by Davi (Token-Gremlin), **MIT licence** (copy in `src/games/waveriders/sea/LICENSE` and `public/waveriders/LICENSE.txt`), its ocean built on emollick's ABYSSAL (MIT). The boats are from Kenney's Watercraft Kit (CC0). Credited in How to play. Fonts (Titan One, Baloo 2) are OFL and ship with the game.

- **Kept:** the moving ocean, sky and weather, the boats and how they float, islands, the underwater canyon, and the sounds and music made in the browser.
- **Ours:** the Wave Cup, five more courses, all screens, the race itself (gates, shells, ramps, barrels, tricks), nine animal rivals and the bosses' tricks, going easier and harder, the Dock, prizes, Time trial's ghost, thumb controls, a fast start and low picture levels for school computers, and the maths moments.
- **Build:** `src/games/waveriders/sea/` built by `node scripts/waveriders-sea.mjs` into `public/waveriders/`, checked by `scripts/waveriders-sea.test.ts` (nothing online in it). It runs in a full-window iframe; `WaveRidersGame.tsx` talks to it by postMessage (`sea/js/hub.js`, message key `waveriders`, save keys `waveriders.*`). `?debug` exposes `window.__wr`.

## The short version

- **Wave Cup:** 20 races in 5 cups (Shell, Breaker, Deep, Thunder, Royal) on 11 courses: a lagoon, ramps, a sunset reef, a lighthouse, big swells, icebergs, a storm, a volcano, giant waves, a night tempest and a submarine canyon. Some come back the other way round, at sunset or at night. Each cup ends with a boss and its trick. Finish in the top 3 (or beat the boss) to pass. Three stars each: pass, win, a maths gold star.
- **Quick race:** any open course, three levels. **Time trial:** two laps alone in the same boat, against your own ghost.
- **Dock:** 25 upgrades bought with shells. **Boats and outfits:** 17 to win with stars.
- A **maths set** (5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Super Boost!** (`power`) | gold button (key Q), once a race | 7 seconds of top speed | nothing |
| **Dolphin tow!** (`rescue`) | a long way behind, once a race | dolphins pull the boat back up to the others | nothing |
| **Gold star and double shells!** (`star`) | after passing a race (or winning a Quick race) | double shells, and the gold star | try again after another go |
| **New prize!** (`unlock`) | first pick of a boat or outfit with enough stars | it's theirs | try again any time |

Everything waits while a question or card is up, and the race eases back in after it.

## Beatable

`node scripts/waveriders-play.mjs` plays the whole cup with four pretend pupils (nobody steering, wobbly, steady, sharp), buying upgrades as they go. 22 Dec 2026: every one finishes all 20 races, mostly in 1 to 2.5 tries; the last race takes a wobbly pupil about 7. Rivals ease off after each loss and hurry a little on a run of wins (`sea/js/setup.js`). It exits with an error if a race gets too hard. All 20 were also raced to the flag on the real page.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** win all five cups, then all 60 stars and every boat and outfit; the Wave Cup Trophy.
2. **Season game?** No. 3. **Play a day:** one new race a day (below); replays, Quick race and Time trial never stop. 4. **Progress:** the cups, stars, Dock, boats, Goals.
5. **Achievements:** nine, plus the **Wave Cup Trophy** (a race on 20 different days); see the migration.
6. **Home card:** docs/waveriders-art/config.json. 7. **Guide:** a welcome read by Bella (Replay in Goals); the first two races say what each button does.
8. **Learning design:** maths at stops; Help me and Hear it from the shared pop-up; nothing ranks by maths.

### Days of new play

`NEW_RACES_A_DAY` in `shared/waveriders/config.ts` (1; 2 on a Double Turns Day; no limit with Unlimited today). The first few races are free (`FREE_RACES` in `sea/js/save.js`), so the last boss is about 3½ school weeks in, then the leftover stars.

**Leaderboard:** best lap, longest jump, shells gathered and races won, read from the save (`game_measures`), besides achievements.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "races" column, Site Pulse, Unlimited today ("new races"). **Class quests:** two (sort 632/633).

## Server, data and cost

Migration `20261222200640_waveriders.sql` (copied from Overdrive Riot's): `waveriders_saves`, `waveriders_visits` (closed over 60 days deleted), `waveriders_enabled`, `teacher_set_waveriders`, hub hooks, 9 achievements, the trophy (sort 770). Function `supabase/functions/waveriders/` (rules `shared/waveriders/server.ts`). The stash saves at most every 20 s while it changes, after each race and on leaving. The picture steps down through its quality levels by itself on slow devices.

## Stages

1. The whole game (one PR).

Preview: `PREVIEW=waveriders npx vite --config vite.game-preview.config.ts`.
