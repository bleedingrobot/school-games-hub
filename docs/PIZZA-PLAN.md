# Block City Pizza Dash (id `pizza`): plan

**Status (22 Dec 2026 NZ):** built with paintings, its own theme music and Bella's clips, and switched on for pupils in one PR (James, 21 Dec 2026: new games on by default, with a 3-week New tag).

James, 22 Dec 2026 NZ, approved games list 13 (`docs/handover/open-source-games.md`, "List 13"). Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

Block City Pizza Dash by Trevor Banks, https://github.com/tbanks1212/voxel-city, **MIT licence** (copy in `src/games/pizza/city/LICENSE` and `public/pizza/LICENSE.txt`). Plain three.js; everything in it is made in code. Credited in How to play.

- **Kept:** the block city idea and look, the kart and its driver, circle-against-box bumps, the pizza shop with its giant slice, rings and light beams, coins, block building in nine colours, and most made-in-the-browser sounds.
- **Ours:** five areas, 20 shifts, five rivals, drift boosts, jumps, zoom strips, traffic, Pizza Rush, road arrows and the map, ramps to build with, 10 more karts, helmet toppers, touch driving, theme music (ACE-Step, `city/music/MAKING.json`), all screens and the maths moments.
- **Build:** `src/games/pizza/city/` built by `node scripts/pizza-city.mjs` into `public/pizza/`, checked by `scripts/pizza-city.test.ts` (nothing online in it). It runs in a full-window iframe; `PizzaGame.tsx` talks to it by postMessage (`city/js/hub.js`, message key `pizza`, save key `pizza.save`). `?debug` exposes `window.__bcp`.
- **Drawing:** the whole city is a few instanced meshes (about 25 draw calls), shadows follow the kart, and a slow device drops pixels first, then shadows (`watch` in `stage.js`).

## The short version

- **Shifts:** 20 in 5 places (Block City, Sunny Beach, Snowy Peak, Dino Valley, Moon Base). Pick up pizzas at Tony's, deliver them before the clock runs out. The fourth in each place is a race against a rival (Burger Bot, Sushi Surfer, Spaghetti Yeti, Taco Rex, Captain Cheese). Three stars each: finish, a skill goal, a maths gold star.
- **Each place drives differently:** splashy puddles on the beach, ice on the peak, a friendly dinosaur on the road in the valley, floaty jumps on the moon.
- **Pizza Rush:** endless deliveries in any open place; every pizza adds seconds. **My City:** no clock; build with blocks and ramps, drive over them, all saved (up to 700 blocks).
- **Karts:** 10 to win, at 4 to 56 stars. **Helmet toppers:** 8 to buy with coins and tips.
- **Controls:** on a tablet the kart drives itself; left thumb steers, right thumb drifts, brakes and uses turbos. Keys: arrows or WASD, Space drift, T turbo.
- A **maths set** (5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **3 Turbos!** (`turbo`) | gold button (key T), once a drive | three turbo boosts | nothing |
| **Second chance!** (`rescue`) | the clock runs out, or a rival is about to win, once a drive | 20 more seconds, or the rival loses its last delivery and gets a flat tyre | the drive ends |
| **Gold star!** (`star`) | after a finished shift without one | the third star | try again after another win |
| **New kart!** (`kart`) | first pick of a kart with enough stars | the kart, to keep | try again any time |

Everything waits while a question or card is up. Coins never need maths, and nothing in My City does.

## Beatable

`node scripts/pizza-play.mjs` drives every shift with three pretend pupils (`scripts/pizza-driver.mjs`: slow and wobbly, regular, and a star who drifts and chases goals). 22 Dec 2026:

- The slow pupil and the regular one finish the clock shifts nearly every time, with 20 to 50 seconds to spare; no turbo or second chance needed.
- The races are the hard ones: about 2 in 3 to all of them won on the first try. After a loss a shift gives 10% more time, or a 7% slower rival, each time (`eased` in `city/js/shifts.js`, up to five), so nobody is stuck.
- Every skill goal is met by at least one kind of pupil. A drive lasts 25 to 110 seconds.
- All 20 shifts were also driven to the end in the real screens.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** beat Captain Cheese on the moon, then all 60 stars and 11 karts; the Golden Slice Trophy.
2. **Season game?** No. 3. **Play a day:** one new shift a day (below); replays, Pizza Rush and My City never stop. 4. **Progress:** the shift map, stars, garage, Goals.
5. **Achievements:** First Delivery, Golden Toppings (3 gold stars), Turbo Time (5 turbos), Second Helping, New Wheels (3 karts), Pizza Regular (25 drives), Delivery Days (10 days), Five Star Driver (20 gold stars), Full Garage (10 karts). Trophy: **Golden Slice Trophy**, a drive on 20 different days.
6. **Home card:** a block kart flying over a ramp with a pizza (docs/pizza-art/config.json).
7. **Guide:** a 5-card welcome read by Bella (Replay in Goals); the first shift says how to drive, the third how to drift; each shift's hello is read out.
8. **Learning design:** maths at stops; Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

### Days of new play

`NEW_SHIFTS_A_DAY` in `shared/pizza/config.ts` (1; 2 on a Double Turns Day; no limit with Unlimited today). The first three shifts are free.

| Day played | What's new |
|---|---|
| 1 | shifts 1 to 4 (the first race), the first karts |
| 2 to 17 | one new shift a day; a new place on days 2, 6, 10 and 14; a new kart about every two days |
| 10 | Delivery Days |
| 17 | Captain Cheese |
| 20 | Golden Slice Trophy |

About 3½ weeks of school days, then the leftover stars.

**Leaderboard:** best Pizza Rush, longest jump (m), pizzas delivered and fastest First Dash, read from the save's `bestRush`, `longJump`, `delivered` and `firstDash` (ms) (`game_measures`), besides achievements. Jumps in My City don't count.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "drives" column, Site Pulse "maths sets", Unlimited today ("new shifts"). **Class quests:** Pizza Day (2 drives on 5 of 7 days), Pizza Week (12 drives).

## Server, data and cost

Migration `20261222160454_pizza.sql` (copied from Hyper Ping Pong's): `pizza_saves` (`stash` = `{ text }`, at most 20 KB; tallies turbo/rescue/star/kart/visits/days/finishes/finish_days), `pizza_visits` (closed over 60 days deleted), `pizza_enabled`, `teacher_set_pizza`, hub hooks, 9 achievements, the trophy (sort 760), Progress tab block, class quests (sort 760/761), the Unlimited today and Bonus Turns Day lists. Function `supabase/functions/pizza/` (rules `shared/pizza/server.ts`). A finish counts at most once every 20 seconds. The stash saves at most every 20 s while it changes, after each drive and on leaving.

## Stages

1. The whole game: city, shifts, building, maths, server, tests, paintings, music, switched on with a New tag (one PR).

Preview: `PREVIEW=pizza npx vite --config vite.game-preview.config.ts`.
