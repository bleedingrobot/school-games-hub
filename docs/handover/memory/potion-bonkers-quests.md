---
name: potion-bonkers-quests
description: Class quests for Potion Shop + Smash Quest (Daily Brew/Master Brewer, Daily Smash/Smash Week), PR #1008, 29 Nov 2026 NZ
metadata:
  type: project
---

James, 29 Nov 2026 NZ: daily + weekly class quests for Potion Shop and Smash Quest. PR #1008, migration 20261129114517_potion_bonkers_quests.sql.

- potion-daily "Daily Brew" 10 answers (any result) on 5 of 7 days; potion-total "Master Brewer" 101 answers in the week (was 40; James raised it 30 Nov 2026 NZ, PR #1032; wins already made kept). Measure potion_answers: watcher on potion_shops counts a save that moves `slot` on by one (or swaps batch right after its last slot).
- bonkers-daily "Daily Smash" finish 1 adventure (win or lose), 5 of 7; bonkers-total "Smash Week" 4 adventures. Measure bonkers_adventures: open->closed with a result (season tidy-up has no result, not counted). 1 adventure/day, 3 saved up.
- 4 paintings painted on JamesGaming (James's gaming PC) via Remote Control (picks in docs/quests-art/picks.json). Lesson: "POW burst" in a prompt paints POW lettering; say "star-shaped burst (no words)".
- Not fitted to Bonus Turns / Game Coins rewards. Tune numbers after a week of real quests.

Related: [[potion-shop]], [[bonkers-quest]].
