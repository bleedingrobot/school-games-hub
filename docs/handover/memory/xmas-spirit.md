---
name: xmas-spirit
description: Christmas Spirit whole-school December 2026 quest (Years 4-6 + teachers), PR #1186 4 Dec 2026 NZ; admin starts it; how it counts
metadata:
  type: project
  modified: 2026-12-03T19:01:22.683Z
---

James, 4 Dec 2026 NZ: Christmas spirit whole-school quest, easy challenges in 10 games for Years 4-6, over-the-top Xmas rewards, runs for December. Merged PR #1186, migration 20261204071553_xmas_spirit.sql, plan docs/plans/xmas-spirit/PLAN.md.

- James's rules: **only a school admin starts whole-school quests** (Admin -> School quests tab, start/stop; off until started), and **teachers are in it too** alongside Years 4-6.
- 10 challenges (one December total each): Toon Flap 5 runs, Goblin Storm 3, Archery 2 bot fights, Diamond Drop 3 levels, Neon Jump 2, Marble Rush 3, Potion Shop 20 right answers, Dragon Maths 2 arena fights, Sky Isles 2 races, Smash Quest 1 adventure. List in shared/xmas/challenges.ts = public.xmas_challenges.
- Counting: quest_add() (class-quest watchers) also keeps tallies for Christmas players while xmas_runs says it runs at their school; xmas_check/xmas_awards. Rewards: titles xmas-elf/snow-wizard/reindeer/legend, frames xmas-candy/lights/star, trophy xmas-spirit (steps 3/6/10), snow at 5, Santa sleigh + Bella at 10.
- School meter milestones 25/75/150/250/400/600 light the painted tree.
- Art painted on JamesGaming (James's gaming PC) (docs/xmas-art/, inbox xmas-art-out); Bella clips public/voice/xmas (no voice-lines test: suite at its 650 test limit).
- Any newer migration replacing quest_add or special_title_ids must keep the Christmas parts (copy the body from 20261204071553).

Related: [[potion-bonkers-quests]], [[hero-titles]].
