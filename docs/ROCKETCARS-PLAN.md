# Rocket Cars (id `rocketcars`): plan

**Status (22 Dec 2026 NZ):** LIVE, switched on for every class (PR #1676). All paintings and both songs followed in a second PR.

James, 22 Dec 2026 NZ, approved games list 17 (`docs/handover/open-source-games.md`, "List 17"). Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

Tryskoauta by Jiří Rajský (`jrajsky/tryskoauta`, commit `c9dd061`), **MIT licence** (copy in `public/rocketcars/LICENSE.txt`). Credited in How to play.

- **Kept:** the flying, the six tracks, Pilot School, the pixel art, the sounds.
- **Ours:** the Rocket Cup and its bosses' tricks, race twists, Flying help, keys, Rocket Boost, the tow, garage, looks, screens, music and the maths moments. The rivals have new names, and the league is never named after a real game.
- **No build:** plain JS in `public/rocketcars/`. `js/game.js` is the original (English only), with what we changed marked "Games Hub"; `js/league.js` is races, prices and the save; `js/menus.js` the screens; `js/hub.js` talks to `RocketCarsGame.tsx` by postMessage (key `rocketcars`, save keys `rocketcars.*`). `?debug` gives `window.__rc`.

## The short version

- **Rocket Cup:** 20 races in 5 cups. Finish in the top 3 to pass; each cup ends with a boss to finish in front of (Turbo, Meteor, Zap, Comet, Captain Nova), each with its own trick. Moon gravity, lights out and turbo fuel change some races. Three stars each: pass, win, a maths gold star.
- **Quick race:** any track reached; the rivals follow how well the pupil does. **Pilot School:** nine flying jobs against the clock.
- **Garage:** 5 upgrades, 5 levels each, bought with coins. **My rocket:** 14 cars, flames and smokes to win with stars.
- **Flying help** (on to start): softer gravity, a cushion of air by the rock, no lasting damage. Off pays 25% more coins.
- A **maths set** (5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Rocket Boost!** (`power`) | gold button (key Q), once a race | 7 seconds of extra push with no overheating (more with upgrades) | nothing |
| **Need a tow?** (`rescue`) | gold button (key E) when far behind, once a race | flown back to the others | nothing |
| **Double it!** (`star`) | after passing a race | double coins, and the gold star | try again after another go |
| **Win it!** (`unlock`) | first pick of a look with enough stars | it's theirs | try again any time |

Everything waits while a question or card is up, and the race starts again gently.

## Beatable

`node scripts/rocketcars-play.mjs` races the whole cup in a real browser with four pretend pupils (wobbly, steady, touch, sharp). 22 Dec 2026: steady, touch and sharp pass every race in 1 to 3 tries, wobbly in 1 to 5 (the last boss). All four pass Pilot School. Each loss slows the rivals for the next try, and a run of losses slows them in every race (`easeFor`). It says TOO HARD if a race takes 5 or more tries, so run it after changing races, prices, rivals or flying.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** beat Captain Nova, then all 60 stars and every look; the Golden Rocket Trophy.
2. **Season game?** No. 3. **Play a day:** one new race a day (below); replays, Quick race and Pilot School never stop. 4. **Progress:** cups, stars, garage, looks, Goals.
5. **Achievements:** nine, plus the **Golden Rocket Trophy**; see the migration.
6. **Home card:** docs/rocketcars-art/config.json. 7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), and tips in the first race.
8. **Learning design:** maths at stops; Help me and Hear it from the shared pop-up; nothing ranks by maths.

### Days of new play

`NEW_RACES_A_DAY` in `shared/rocketcars/config.ts` (1; 2 on a Double Turns Day; no limit with Unlimited today).

| School week | New |
|---|---|
| 1 | Races 1 to 7: the Island Cup, Turbo, the ice and moon gravity |
| 2 | Races 8 to 12: Meteor, the volcano, Zap |
| 3 | Races 13 to 17: the mine, Comet, the desert |
| 4 | Races 18 to 20, Captain Nova, then leftover stars, looks and best times |

**Leaderboard:** fastest Crystal Cave lap, fastest Pilot School, races won and coins earned, read from the save (`game_measures`: `laps.cave`, `schoolBest`, `won`, `earned`; keep those names).

**Teacher:** on/off switch (starts on), Maths column line, Progress tab column, Unlimited today ("new races"). **Class quests:** two (sort 660/661).

## Server, data and cost

Migration `20261222215017_rocketcars.sql` (copied from Saucer Snatch's): `rocketcars_saves`, `rocketcars_visits`, `rocketcars_enabled`, `teacher_set_rocketcars`, hub hooks, 9 achievements, the trophy (sort 805). Function `supabase/functions/rocketcars/` (rules `shared/rocketcars/server.ts`).

## Stages

1. The whole game (one PR). 2. The rest of the paintings and the menu music (second PR).

Preview: `PREVIEW=rocketcars npx vite --config vite.game-preview.config.ts`.
