# Delivery Dash (id `dash`): plan

**Status (22 Dec 2026 NZ):** live and switched on for every class (PR #1692), all paintings in. On the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)). Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

James approved all ten of list 18 on 22 Dec 2026 (`docs/handover/open-source-games.md`, "List 18"). Each child plays on their own device with their own ladder questions. Because it is close to Block City Pizza Dash, it leads with racing the other player, and stunts.

## Where it comes from (licence)

[delivery-dash](https://github.com/aranlucas/delivery-dash) by Lucas Arango, **MIT** (copy in `src/games/dash/LICENSE`, credited in How to play). Kept: the city, its models, how the cars drive and jump (`src/games/dash/city3d/`, `shared/dash/city/`). Ours: the match, gates and stunt show, 20 rivals, garage, every screen, the rooms.

## The short version

- **A match** is best of three legs: **Gate Race** (8 gates in order), **Parcel Dash** (grab a parcel, drop it off, twice) and **Stunt Show** (most points in 60 seconds: ramps, flips, drifts, close calls). Early rivals are one leg.
- **Fuel stop** before each leg: both answer two of their own ladder questions at once. One right: 2 turbo cells, both right: 3 (a full tank).
- **Friends:** pick a place, challenge from the game or the Lobby. Set cheers only. If one drops out, the computer drives for them until they are back.
- **Bay Road:** 20 rivals, four in each of five places. Three can be met on day one, then one more a NZ day (two on a Double Turns Day, all on Unlimited today), so about 18 school days. Three stars each (win; lose no leg; a full tank) and a first-win car, paint or roof topper.
- A **maths set** (5 questions) gives 2 points + 1 per right answer, inside the daily cap.
- **Each device drives its own car**, so steering never waits for the wifi. The room checks speed, place and points, and decides who won.
- **Slow devices:** three picture settings, dropped by itself when frames are slow (`city3d/stage.tsx`); the lowest hides far buildings and draws at a lower size.

## Beatable

22 Dec 2026: three pretend pupils (little: wild steering, half their maths right; steady; keen) drove every rival in the real game's own car code (`npx tsx scripts/dash-play.ts <little|steady|keen> <times> <from> <to>`). All 20 were beaten by all three. Most early rivals fall first go; the last four take little drivers 4 to 8 goes, steady ones 1 to 3. Every loss in a row to the same rival makes it a little easier (`EASE`). The Stunt Show is the hardest leg for small drivers. Run it again after changing driving, courses or rivals.

## Achievements, trophy, quests, boards

Nine achievements (Learner Driver, Road Buddies, Full Tank, Gate Crasher, Special Delivery, Stunt Star, Street Champ, Daily Round, City Legend), the Golden Taxi Trophy (20 different days), quests Dash Day and Dash Week. Gates, parcels and tricks only count in friends' matches, because the room vouches for those. Boards: wins against friends, rivals beaten, fastest Gate Race, best Stunt Show (`board` in the save: keep those names).

## Previews and scripts

`preview/dash/main.tsx` says how (`?rival=8`, `?quality=0`, `?debug`, two browsers). `node scripts/dash-cars.mjs` makes the garage pictures (`public/dash/cars/`) again after a car, paint or topper changes.

## Next ideas

A class time trial on one course; rush hour with moving traffic; seasonal toppers; three or four cars once a room can hold them.
