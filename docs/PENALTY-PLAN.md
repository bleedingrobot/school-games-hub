# Penalty Shootout (id `penalty`): plan

**Status (22 Dec 2026 NZ):** live since 22 Dec 2026 (PR 1691), switched on for every class, all art painted. Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

James approved all ten of list 18 on 22 Dec 2026 (`docs/handover/open-source-games.md`, "List 18"). Each child plays on their own device with their own ladder questions, in the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)).

## Where it comes from (licence)

The penalty game in [arcade-games](https://github.com/oxkryn23-art/arcade-games), **MIT** (copy in `public/penalty/LICENSE.txt`, credited in How to play). Kept: pick a place, dive a place, swap, sudden death. Seven sound clips it uses are CC0 (sources in the same licence file). None of its pictures are used: they were made with AI by its author and have no clear licence. Everything else is ours.

## The short version

- **A kick:** both choose left, middle or right at the same moment, in secret: one to kick, one to dive. Same place, it's saved. Then they swap. Five kicks each, then sudden death. Nobody waits for a turn: you are always doing something.
- **The bluff:** hold or hover a place and the other one sees your eyes go there. It might be true! No typed chat.
- **Question breaks** before the first kick and at half time: both answer two of their own ladder questions at once. One right: 2 power, both right: 3. At most 45 seconds with a friend.
- **Power:** a **rocket shot** beats a normal dive; **giant gloves** cover two places, rockets too.
- **The Cup:** 20 animal rivals on four grounds. Each has a habit to spot (kicks left a lot, copies you, looks where it will kick, looks the other way). The scout says what it is. Three stars each: win, save two, and the rival's own challenge.
- **Streak Run:** four hearts, a new rival every 8 kicks, no end.
- **Friends:** pick a ground, challenge from the game or the Lobby. If one drops out, the computer plays for them until they are back. Fans count double.
- A **maths set** (5 questions) gives 2 points + 1 per right answer, inside the daily cap. Maths moments: `power` (the breaks), `look` (each new thing to wear), `double` (double your fans).

## Days of new play

| What | How it comes | Lasts |
|---|---|---|
| 20 rivals | three on day one, then one a NZ day (two on a Double Turns Day, all on Unlimited today) | about 18 school days |
| 36 things to wear (animals, shirts, balls, dances) | fans open them, one right answer wins each; 120 fans for the first, 15,620 for the last | about 4 weeks |
| 60 stars | the rivals' own challenges | as long as they like |
| Streak Run and friends | always open | no end |

## Beatable

22 Dec 2026, on the real rules, 400 matches for each rival: a pupil who guesses and gets half their questions right wins 34 to 76%; one who uses the scout's tip some of the time wins 45 to 98%. Every loss in a row to the same rival makes it easier to read. Matches last 1 to 2 minutes. `shared/penalty/duo.test.ts` keeps this true.

## Class quests

In the game's own migration (…_penalty.sql). A match is one Cup match, Streak Run or friends' match, won or not.

| Quest | Rule | Amount | Counted from |
|---|---|---|---|
| **Penalty Day** (`penalty-daily`) | days | Finish **2 matches**, 5 of 7 days | `duo_players.finishes` going up |
| **Penalty Week** (`penalty-total`) | total | Finish **12 matches** this week | same |

## Achievements, trophy and boards

Ten achievements (list in `src/games/penalty/Goals.tsx`, the same as the migration) and the Golden Gloves Trophy (20 different days). Kicks saved only count for Safe Hands in friends' matches, because the room vouches for those. Boards: wins against friends, longest Streak Run, kicks saved, Cup stars (`streak`, `saves`, `stars` in the save: keep those names).

## Art

[PENALTY-ART-PLAN.md](PENALTY-ART-PLAN.md). Animals, goal, ball and gloves are drawn in code, so only the backdrops, cards and trophies are painted.

## Next ideas

A class knock-out cup on the board; keeper gloves to win; doubles, two against two, once a room can hold four.
