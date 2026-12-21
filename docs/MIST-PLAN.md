# Marble Mist (id `mist`): plan

**Status (22 Dec 2026 NZ):** built with paintings and Bella's clips, every course play-tested, and switched on for pupils in one PR (James, 21 Dec 2026: new games on by default, with a 3-week New tag).

James, 22 Dec 2026 NZ, approved games list 12 (`docs/handover/open-source-games.md`, "List 12", game 5) and said "Dont take out betting". Maths is ladder questions on top, never designed into the rolling (James 20 Dec 2026).

## Where it comes from (licence)

Marble Mist by nearbycoder, https://github.com/nearbycoder/marble-mist, **MIT licence** (copy in `public/mist/LICENSE.txt`), pinned at commit `43424affa0880696edb9b8b6b21fe23490c71ac5`. One self-contained WebGL2 page: a ray-traced view, a real fog simulation, 44 courses, ten computer marbles, all sounds made in code, no images, fonts or libraries. Credited in How to play.

- **Where the code is:** `public/mist/index.html` is the original's `play/index.html` **edited in place**; every change in the script is marked `Hub:`. `hub.css` is the hub's look, `hub.js` the bridge (message key `mst`, one save key `save`). There is no build step.
- **Around it:** `src/games/mist/MistGame.tsx` (full-window iframe; the hub's bar hides during a race). Copied from Crayon Contraptions.
- **`?debug`** exposes `window.__mm` (`start(i)`, `fastRace(i, maxT, keep, { difficulty, kid })`, `setAuto`, `SAVE`, `openShop`…). `kid` races the pupil's marble with a pretend child on the arrow keys. `?scale=0.1&nosim` draws few pixels for tests.
- **Changed from the original:** courses open day by day, medals, a pause button, a Next course button, coins for races, the Marbles shop, a yellow arrow that points the way, bigger buttons, Easy is the first choice and its rivals are slower (skill 0.58 to 0.81 instead of 0.88 to 0.98), 60 fps and medium fog to start, lower resolution allowed on slow computers, stats off, kinder betting words.

## The short version

- Steer a marble down 44 floating courses hidden in fog, against ten others: ramps, boosters, ice, hammers, spinners, lava. Three rival levels.
- **Bet mode** (James: keep it): pick a marble, bet play coins, watch the race. Coins are play coins for this game only: no real money, nothing to buy with money, no swapping between pupils, and out of coins gives 100 more. Bets never count for quests, achievements, points or opening courses.
- A **maths set** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Turbo roll!** (`turbo`) | gold button 6 s into a race (key 1), once a race | 1.55 times the push for 10 s | nothing |
| **Bubble!** (`bubble`) | gold button after 2 falls (key 2), once a race | the next 3 falls put you back where you fell | nothing |
| **Bonus coins!** (`bonus`) | by itself after the results | race coins doubled; a won bet pays half as much again; a lost bet gives half the stake back (both up to 300) | the coins as they were |
| **New marble!** (`marble`) | picking a new look in the Marbles shop | unlocked for good (coins paid) | no coins taken |

The race waits while a question is up.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** finish, then win, all 44 courses (medals on Easy, Normal, Hard); collect 16 marbles; the Golden Marble Trophy.
2. **Season game?** No. 3. **Play a day:** 2 new courses and 1 new marble a day; replays and bets are free. 4. **Progress:** medals on the course cards, coins, five dots for the maths set.
5. **Achievements:** First Roll (1 race), Bubble Up (3 bubbles), Turbo Marble (5 turbos), Marble Bag (3 marbles), Coin Collector (10 bonuses), Mist Racer (25 races), Rolling Days (10 days), Marble Scholar (25 sets), Full Marble Bag (16 marbles). Trophy: **Golden Marble Trophy**, a race on 20 different days.
6. **Home card:** chrome and coloured marbles racing down a checked track in the clouds (docs/mist-art/config.json).
7. **Guide:** a 4-card welcome read by Bella. 8. **Learning design:** maths at stops; Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

### Days of new play

| School day | What's new |
|---|---|
| 1 | 4 courses open; finish one to open the next, 2 more that day; first new marble |
| 2 to 20 | 2 more courses a day (`NEW_LEVELS_A_DAY`), harder each week: easy courses to about day 2, then medium to day 8, hard to day 16, extreme to day 20 |
| 1 to 16 | one new marble a day, 100 to 1200 coins |
| 10 | Rolling Days |
| 20 | the last courses, and the Golden Marble Trophy |

Unlimited today lifts both limits; a Double Turns Day doubles the courses (`shared/unlimited.ts`). After that, Normal and Hard medals on all 44.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "races finished", Site Pulse "races finished". **Class quests:** Marble Day (3 races on 5 of 7 days), Marble Week (12 races).

**Game boards** (docs/game-guide/11-leaderboards.md): Courses won, Fastest Sunny Steps, Courses finished, Races finished. Never coins: they include bets.

## Play test (22 Dec 2026 NZ)

Every course was raced through the real physics: the original's Normal rivals (all 11 marbles finish all 44), then the pretend child on Easy (8 directions, 0.2 s late, misses a third of the obstacles, loses attention now and then), 3 goes a course: **132 of 132 races finished**, places 1 to 11, usually 4th to 7th, 32 to 171 s. Most falls: Jungle Gym, Haunted Hollow, Hammer Hall and Grand Descent (up to 9).

## Server, data and cost

Migration `20261222113151_mist.sql` (copied from Crayon Contraptions'): `mist_saves` (`stash` = `{ text }`, about 3 KB; + tallies turbo/bubble/bonus/marble/visits/days/finishes/finish_days), `mist_visits` (closed over 60 days deleted), `mist_enabled`, `teacher_set_mist`, hub hooks, 9 achievements, the trophy (sort 690), Progress tab block, class quests (sort 590/591), Unlimited today and Bonus Turns Days. Function `supabase/functions/mist/` (rules `shared/mist/server.ts`). The stash saves at most every 20 s while it changes, straight away after a race, and on leaving.

## Stages

1. Port the game, hub screen, maths moments, server, migration, tests, paintings, switched on with a New tag (one PR)

Preview: `PREVIEW=mist npx vite --config vite.game-preview.config.ts`.
