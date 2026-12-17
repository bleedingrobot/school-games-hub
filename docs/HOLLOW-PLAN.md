# Harvest Hollow: plan

**Status (18 Dec 2026 NZ): LIVE (PR #1371) and on for pupils (switch-on PR after it), with its painted home card, quest pictures and trophy.
Painted 18 Dec 2026 on JamesGaming (docs/HOLLOW-ART-PLAN.md).**
Id `hollow`, CSS prefix `.hh-`, function `hollow`, migration `20261218041340_hollow.sql`, group easy-maths (Years 3 to 6).

## 1. Where it comes from

Based on [Harvest Hollow](https://github.com/KrasimirKralev/harvest-hollow) by Krasimir Kralev (James, 17 Dec 2026: "One
more"; he kept the name on a card). Licence checked 17 Dec 2026: code and its own AI-painted art (townsfolk portraits) MIT,
"Copyright (c) 2026 Krasimir Kralev"; 3D models CC0 (Quaternius, Kenney, vertexcat); music CC0 (Komiku, OpenGameArt); its
sound effects made by its own script (MIT). Credits: `src/games/hollow/models/CREDITS.md`, `src/games/hollow/art/CREDITS.md`,
the How to play sheet. We took the models, portraits, sounds and music, and the idea (a cosy 3D farm with orders from
townsfolk). The game code here is our own, built like Potion Shop (shared engine + server function + questions marked on the
server). The original's multiplayer server, quests and NPC talk were not used.

## 2. How the maths gets in (way A, docs/game-guide/4-maths.md)

- **Right answers make it rain.** The rain cloud button opens the shared QuestionModal ("Make it rain"), questions from the
  pupil's ladder focus (`makeRunQuestions`, batches of 20 made and marked on the server, answers never sent). Each right answer
  = 60 s of rain (stored up to 5 min; was 20 s until 18 Dec 2026, when James asked for less maths, and one question per tap) and a tip of 2 + level coins. In rain, crops and buildings work at full speed; without
  it, at 25% (was 10%; and at most 8 hours while away). So answering is what grows the farm; tapping only spends what maths earned.
- A right answer under 0.8 s is marked but earns nothing (too quick). 100 rewarded answers a day.
- Every answer goes into the maths records (question log, ladder), like every other maths game.
- Points: 1 per 5 right answers (at most 10 a day) + 2 per new farm level.

## 3. The farm

- 12 crops unlock by level (wheat, carrot, corn, tomato, strawberry, potato, sunflower, pumpkin, blueberry, cabbage,
  watermelon, roses: `shared/hollow/config.ts` CROPS), plant for a seed price, harvest when ripe into the barn.
- Orders board: 3 orders from 7 townsfolk (Grandma Hazel, Mabel, Ollie, Juniper, Dr. Fern, Rosie Bell, Old Tom), made from a
  per-farm secret so the server and the browser agree; an order pays 1.6x the market price plus XP. Skip waits 60 s.
- Market sells anything in the barn. Buildings: chicken coop (L3), bakery (L5), cowshed (L6), kitchen (L9) turn goods into
  eggs, milk, bread, cake, cheese, jam, pie, soup.
- 6 plots to start, buy more up to 24. Levels to 20.
- Grandma Hazel's guide: harvest, plant, make it rain, fill an order.

## 4. Rewards

- 8 achievements (measures hollow_level, hollow_orders, hollow_harvest), trophy `hollow-farm` "Harvest Hollow Trophy" (level
  5 bronze, 10 silver, 20 gold).
- Class quests (`shared/quests/kinds.ts`): `hollow-daily` "Daily Harvest" (10 right answers on 5 of 7 days, measure
  hollow_right), `hollow-total` "Busy Farmer" (fill 15 orders in the week, measure hollow_filled). Tune after a week of play.

## 5. Teacher

Games tab switch (`teacher_set_hollow`, class or school), class read `teacher_hollow_class` (players, best level, orders,
right answers today), Progress tab "farm level" column, Pulse counts days played, reset-my-turns not needed (no turns).

## 6. Stages

1. Engine, server, migration, screens, voice, tests: PR "Harvest Hollow" (this one).
2. Switch on for pupils (HOLLOW_ON = true) once live checks pass.
3. Paint home card, quest pictures, trophy (docs/HOLLOW-ART-PLAN.md).
