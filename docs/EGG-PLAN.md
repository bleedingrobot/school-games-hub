# Egg Attack (id `egg`): plan

**Status (23 Dec 2026 NZ):** goes live with its go-live pull request, switched on for every class. A co-op game on the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)). Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

## Where it comes from (licence)

Egg Attack by Aik Kuypers (https://github.com/aikkuypers2005/Egg-Attack), **MIT** (copy in `shared/egg/LICENSE.txt`, credited in How to play). Kept: the pixel creatures, T-rexes, nest, babies and backdrops, their numbers, and wind-up, strike, rest attacks. Its music is CC BY and isn't used. New for the hub: the 24 nests, bonus stars, Egg Watch waves, hats, Frost and Goldie, the computer partner, the rooms and slow-wifi rules, the maths and every screen. Nobody is killed or eaten: a chomped dinosaur drops its lunch and runs home.

## The short version

- Two pupils, each on their own device, are T-rexes on one team, or one pupil with a computer partner. If a friend's wifi drops, the computer plays for them.
- **24 nests in eight lands**, three to a land: guard the egg for a while, then feed the hatchling, then feed the youngster and beat the land's big boss.
- **Three stars** a nest: save it, keep the baby at least 70 happy, and its bonus (quick, meals yourself, never knocked out, or shoo so many yourself). Ten hats are won by stars.
- **Ten T-rexes:** two to start, and each land's third nest adds one to the family. Each is good at something.
- **The Egg Watch:** waves that never stop, open after three nests.
- A nest gets a little gentler after each loss there (three steps at most).
- No typing to each other: set cheers only.

## Lands

Fern Meadow, Deep Jungle, River Delta, Misty Swamp, Mushroom Forest, Scorched Dunes, Crag Field, Volcano Top. The nests, raids and bosses are the table `ROWS` in `shared/egg/config.ts`. After changing a number there run `node scripts/egg-play.mjs` (`[games] [first] [last] [kinds] [softness]`; nest 0 is the Egg Watch): it plays each nest with a learner, a steady and a sharp pupil, one who does nothing, and two computers.

## Maths

Before play and before the boss both pupils answer two questions from their own ladder at the same time; in the Egg Watch, before it starts and every four waves. One right gives a bubble that soaks up three bites, both right a Mega Roar too (everything near is dizzy, a boss is wide open), and every right answer cheers the baby up. A maths set (5 questions) gives 2 points and 1 more for each right answer, inside the daily cap.

## Slow wifi

A pupil's device moves its own T-rex and says where it is and which moment it is showing. A bite on that pupil is judged at that moment, up to 0.45 seconds behind the room (`judge` in `shared/egg/sim.ts`), so a jump they see is a jump. Chomps reach a little further for creatures that have moved since.

## Days of new play

Four nests are open at first, then one new one each NZ day once the open ones are saved (two on a Double Turns Day; on Unlimited today the next one is always open). Replays and the Egg Watch are free. That is about 20 school days for all 24.

## Class quests

Nest Day (finish 2 nests or Egg Watches on 5 of 7 days) and Nest Week (12 in the week).

## Goals, trophy, boards

Ten achievements (Egg Sitter, Two Rexes, Clever Claws, Lunch Run, Shoo Crew, Nest Savers, Rex Regular, Night Watch, Hatch Days, Valley Legend) and the Golden Egg Trophy (20 different days). Meals, shooed, saved nests and waves only count in friends' matches, because the room vouches for those. Boards: nests saved, most stars, longest Egg Watch, fastest First Egg (`board` in the save: keep those names).
