# Maze Duel (id `mazeduel`): plan

**Status (22 Dec 2026 NZ):** live and switched on for every class (PR #1690), on the shared two-player rooms ([game-guide/12-two-player-live.md](game-guide/12-two-player-live.md)). Painted home card, places, quests and trophies, and its theme music (`src/games/classlive/music/game-mazeduel.mp3`, about 150 beats a minute, chosen by measuring, not by ear). Not yet played by two signed-in pupils, nor on a real iPad or Chromebook.

James approved all ten of list 18 on 22 Dec 2026 (`docs/handover/open-source-games.md`, "List 18"). Each child plays on their own device with their own ladder questions.

## Where it comes from (licence)

[maze-duel](https://github.com/buihuynhhung/maze-duel) by Bui Huynh Hung, **MIT** (copy in `shared/mazeduel/LICENSE.txt`, credited in How to play). Kept: two runners, one maze, keys then the exit, power-ups. Ours: the maze maker (fair from both corners), running rules, six places, 30 rivals, explorers, the rooms, every screen and drawing.

## The short version

- **A maze:** find your three keys in any order, then the gate in the middle. First home wins it. You run by yourself along corridors and round bends, and choose at corners: swipe, big arrows, or arrow keys / WASD.
- **Fill your bag** before each maze: both answer two of their own ladder questions at once. One right: two things. Both right: three and a flying start. Never longer than 45 seconds; against a rival it ends the moment the pupil has finished.
- **The bag** (1, 2, 3 or a tap): Zoom, Bubble (safe from jam and ghosts), Jam (slows whoever steps in it), Digger (through one wall), Owl eyes (lights up the dark). More lie in the maze. A **lever** (E) shuts its door for a few seconds.
- **Friends:** pick a place, challenge from the game or the Lobby, first to 2 mazes. Set cheers only. If one drops out, the computer runs for them until they are back.
- **Maze Road:** 30 rivals, five in each place. The first three are ready at once, then two new ones a NZ day (four on a Double Turns Day, all on Unlimited today). Three stars each: win; lose no maze; find the diamond. Stars open 12 explorers.
- **Maze of the Day** (the same for everyone, with a best time) and **Quick Duel** (any place) have no limit.
- A **maths set** (5 questions) gives 2 points + 1 per right answer, inside the daily cap.

**New play:** 27 paced rivals at two a day is 14 school days, then 90 stars, a new Maze of the Day every day and friends' matches on a new maze every time.

## Places

Hedge Garden (plain), Sandcastle Bay (levers and doors), Crystal Caves (swirls that pop you out elsewhere), Firefly Forest (dark: you see what is near you), Giggle Manor (ghosts that make you dizzy, and doors), Star Station (all of it).

## Beatable

On the real rules a steady pretend pupil won 12 of 12 matches against almost every rival, 10 or 11 against three late ones and 4 of 12 against the last; a hesitant one still wins some against most and loses to the last three. Each loss in a row makes that rival a little easier (`rivalSkill`, up to 6). Then every one of the 30 was played and beaten in a real browser. Mazes take 12 to 30 seconds, matches 1 to 2 minutes.

## Slow wifi

The page runs your own explorer at once with the room's rules (`src/games/mazeduel/predict.ts`). Each turn says which corner it was for, so the room puts a late one where the pupil made it (up to 0.9 s, `LATE_MS`). If the two disagree for longer than the delay can explain, the page follows the room. Measured over many matches: under one small correction a minute at 60 ms, one or two at 250 to 400 ms, three or four at 600 to 850 ms. Two real browsers played whole matches, one on 250 to 450 ms each way with 6 seconds of no wifi. How to repeat it: `preview/mazeduel/main.tsx`.

## Achievements, trophy, quests, boards

Nine achievements (First Dash, Lost Together, Full Bag, Jam Trap, Diamond Hunter, Maze Master, Always Running, Maze Days, Maze Legend), the Golden Key Trophy (20 different days), quests Maze Day and Maze Week. Jam and diamonds only count in friends' matches, because the room vouches for those. Boards: wins against friends, mazes won, fastest first maze, Mazes of the Day won (`mazes`, `fast`, `days` in the save: keep those names).

## Next ideas

A maze maker for friends to race in; team mazes for four; seasonal places.
