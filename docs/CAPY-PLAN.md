# Capy Duel (id `capy`): plan

**Status (22 Dec 2026 NZ):** merged and switched on for every class (PR #1677), with paintings, Bella's clips and its theme music. The first game on the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)). Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

James approved all ten of list 18 on 22 Dec 2026 (`docs/handover/open-source-games.md`, "List 18"). Each child plays on their own device with their own ladder questions.

## Where it comes from (licence)

[capyduel](https://github.com/benjaminys04/capyduel) by Benjamin Shi, **MIT** (copy in `src/games/capy/LICENSE`, credited in How to play). Kept: the capybaras, islands and feel of the fight (`src/games/capy/draw/` is its drawing code). Ours: softer things to fight with (a pool noodle and a pillow, "puff" not health, nobody is hurt), oranges, five islands, 20 rivals, hats, colours, the rooms, every screen.

## The short version

- **A round:** move, whack, roll away. Out of puff, or in the water, loses it. A capybara always faces the other one, so it plays the same with keys, a mouse or one thumb.
- **Snack break** before each round: both answer two of their own ladder questions at once. One right: 2 oranges on your head, both right: 3. Each orange soaks up a whack or so. Never longer than 45 seconds; against a rival it ends the moment the pupil has finished.
- **Friends:** pick an island, challenge from the game or the Lobby, first to 3 rounds. Set cheers only. If one drops out, the computer plays for them until they are back.
- **Hot Spring Road:** 20 rivals, four on each island, first to 2 rounds. Three can be met on day one, then one more a NZ day (two on a Double Turns Day, all on Unlimited today), so about 18 school days. Three stars each (win; lose no round; a splash) and a first-win hat or colour.
- A **maths set** (5 questions) gives 2 points + 1 per right answer, inside the daily cap.

## Islands

Clover Meadow (plain), Slippy Ice (slides, pushes go further), Muddy Puddles (mud slows you), Tide Island (shrinks), Hot Spring (oranges float up to grab).

## Beatable

22 Dec 2026: three pretend pupils (little: wild steering and half their maths right; steady; keen) played every rival 40 times each on the real rules. All 20 were beaten by all three. First goes won: 95 to 100% on Clover Meadow, 75 to 100% on ice and mud, 18 to 50% against Grand Capy (about 2 to 4 goes). Every loss in a row to the same rival makes it a little easier (`EASE`). Rounds last 7 to 16 seconds, matches 1 to 2 minutes.

## Two devices on slow wifi

Two real browsers (computer size and phone size) with 250 ms of delay, 200 ms of wobble and a phone that lost its wifi for 5 seconds played a whole match, 3 rounds to 1: the computer stepped in, the phone got its seat straight back, both ended on the same score, and the two screens stayed about a fifth of a second apart. Later the same day, with 350 to 450 ms each way, both screens still got about 13 pictures a second. How to repeat it: `preview/capy/main.tsx`.

## Achievements, trophy, quests, boards

Nine achievements (First Bonk, Pillow Pals, Orange Stacker, Splash Zone, Power Pillow, Friendly Champ, Hot Spring Regular, Capy Days, Capy Legend), the Golden Yuzu Trophy (20 different days), quests Capy Day and Capy Week. Splashes and power whacks only count in friends' matches, because the room vouches for those. Boards: wins against friends, rivals beaten, longest winning streak, fastest round (`board` in the save: keep those names).

## Next ideas

Doubles (two against two) once a room can hold four; a class ladder of friendly wins; seasonal islands and hats.
