# Boost Ball: plan

**Status: built 18 Dec 2026 NZ (thread "Build a game from Kickoff"); LIVE 18 Dec 2026 NZ (build PR #1377, switch-on PR next to it). Painted: home card, 2 trophies (3 metals), 2 class quest banners. Bella clips recorded. Garage car pictures are drawn from the real 3D models (public/boostball/garage).**

James asked for a game from patch.gg's **KICKOFF** by blendi (https://patch.gg/games/blendi/kickoff) on 17 Dec 2026 and
picked the name **Boost Ball** on a card. Game id `boostball`, CSS prefix `.bb-`, card group `'easy-maths'`, Years 3 to 6.
Migration number when written: `20261218042102` (check again before the PR: `node scripts/migration-numbers.mjs`).

**Boost Ball** is rocket-car football: drive a boosting car up the walls, jump, fly, and hit a giant ball into the other
team's goal, alone or with computer team-mates against computer teams.

## 0. Where it comes from (licence)

KICKOFF's repository (`https://git.patch.gg/blendi/kickoff.git`, commit `c1c0bc7`, read 17 Dec 2026) says:
- **Code: MIT** (`LICENSE`, "Copyright (c) 2026 Patch"). patch.gg's terms let anyone take a repo off patch when its maker
  picked an open licence such as MIT. We reuse the simulation (`sim/`), match, bots, camera, input, the code-drawn pitch,
  effects and HUD, with the MIT notice kept in `src/games/boostball/engine/LICENSE-KICKOFF.md` and a credit in the game.
- **Art:** KICKOFF's own art is CC0 (the boxy hatch car, ball, pitch drawing, effects). Three cars are CC BY 4.0
  (credited in `public/boostball/CREDITS.md` and on the game's Credits panel). Music is CC0 (OpenGameArt).
- **Not used:** the panda (Fantasy mode) and the sounds missing from the repo (not ours to use), online play (patch.gg rooms),
  the `postprocessing` library (a new dependency; the plain three.js picture is used instead), the 4 MB stadium model.

## 1. How maths fits into play (way A: the server makes and marks every question)

- **Kickoff question.** Before every kickoff (the start, and after every goal) the match waits and the shared
  `QuestionModal` asks one question from the pupil's own focus. Right = your car starts with a **full boost tank** (100)
  instead of the normal 33, and the countdown goes. Wrong = normal boost, and the right answer shows with the reason.
- **Maths pads.** Twice a half, a glowing ring appears on your side of the pitch. Drive through it: the match pauses for a
  question. Right = **Turbo**: boost never runs out for 8 seconds, plus 2 coins. Wrong = nothing, the answer shows.
- **Garage.** Coins buy cars, paint and boost colours; one question per purchase (right buys, wrong keeps the coins).
- Questions per match are kept with the match (slots 0 to 15 kickoffs, 16 to 23 pads). Only the first answer to a slot counts.

## 2. Design answers (1-design.md)

1. **Big goal:** win the four cups in order: **Rookie Cup** (1 v 1), **Town Cup** (2 v 2), **City Cup** (3 v 3), **Champions
   Cup** (3 v 3, the best computer players). Each cup is 3 rounds; win a round to go to the next one (a loss or draw replays
   it). 12 wins in all, about 3 weeks at 3 to 4 days a week with some losses. After: Quick matches at any size and level,
   the Garage, Golden Boot (100 goals).
2. **Season game:** no. Nothing piles up that makes a late joiner hopeless.
3. **Play a day:** **8 matches a day** (league or quick), then "All done for today. See you tomorrow!". Unlimited today, Double
   Turns Day and Reset my turns work through `turnDay` / `turnsToday` (the count is matches started today in
   `boostball_matches`, so no `turns_reset_fn`). Free play (no clock, no rewards, no maths, no server) is always open.
4. **Progress:** a cup road on the main screen (4 cups × 3 rounds); coins in the corner.
5. **Achievements:** table in section 5.
6. **Home card:** a chunky blue car flying at a giant glowing ball over a night stadium pitch, orange boost flames.
7. **Guide for new players:** the first match starts with a "Try the controls" free play of 40 s with one tip at a time
   (drive, boost, jump, hit the ball), then the Rookie Cup's first round against the slowest bot. Next-step line always shows.
8. **Learning design:** maths is a side part that nudges (full boost, Turbo), never decides a match. Wrong shows the right answer.

Lesson fit: one match is 3 minutes of play plus about 6 questions; a 15 minute sitting is 3 matches.

## 3. Server (`supabase/functions/boostball/`, `shared/boostball/server.ts`)

A full server replay of a match is too costly (measured 17 Dec: a 3 minute 3 v 3 match is ~1.7 s of CPU in Node, the edge
limit is 2 s), so the server checks what it can see as it happens instead:
- `start {kind:'league'|'quick', size?, level?}` → seed, team size, bot skill, 24 public questions. Refuses past 8 a day.
- `answer {seed, slot, value, ms}` → marked once, recorded with `recordMathsAnswers`.
- `finish {seed, goalsFor, goalsAgainst}` → refused if sooner than 90% of the match length after the start, if the goals are
  over 30, or (maths on) if fewer kickoff slots were answered than goals scored. Saves the match, moves the cup on for a
  league win, gives coins and hub points (first 8 matches a day).
- `shop {ask}` / `shop {answer}` / `shop {fit}` as Falcon Flight's Hangar. `guide` marks the guided first go done.

## 4. Numbers (`shared/boostball/config.ts`)

Match 180 s; overtime golden goal up to 60 s, then a draw. Coins: win 20, draw 10, loss 5, +3 a goal (up to 10), +2 a right
answer. Points: 3 a finished match, +2 a win, +5 a cup won.

## 5. Achievements and trophies

| Name | For (pupil words) | Tier | Measure |
|---|---|---|---|
| First Kickoff | Finish a Boost Ball match. | 1 | boostball_matches 1 |
| First Goal | Score a goal in Boost Ball. | 1 | boostball_goals 1 |
| Hat-trick | Score 3 goals in one Boost Ball match. | 2 | boostball_hattricks 1 |
| Rookie Cup | Win the Rookie Cup. | 1 | boostball_cups 1 |
| Town Cup | Win the Town Cup. | 2 | boostball_cups 2 |
| City Cup | Win the City Cup. | 2 | boostball_cups 3 |
| Champions Cup | Win the Champions Cup. | 3 | boostball_cups 4 |
| Goal Machine | Score 50 goals in Boost Ball. | 2 | boostball_goals 50 |
| Garage Star | Own 3 cars in the Boost Ball Garage. | 2 | boostball_cars 3 |

Trophies: **Champions Cup** (win all four cups), **Golden Boot** (score 100 goals).

Class quests: **Daily Kickoff** (finish 2 matches, on 5 of 7 days) and **Boost Week** (finish 12 matches in the week), with
painted banners, as Potion Shop and Smash Quest (migration `20261129114517_potion_bonkers_quests.sql`).

## Stage results

(filled in as stages finish)
