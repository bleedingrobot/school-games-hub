---
name: bonkers-content-plan
description: Smash Quest more content C1-C6 + achievements (17 Dec 2026 NZ): what's live, numbers, gotchas
---

James, 17 Dec 2026 NZ: "plan more content for Smash Quest", then answered: fix fights first, build "all these", TWO adventures a day, and "plan achievements and trophies for all of the new changes". Plan docs/plans/bonkers-content/PLAN.md, page https://claude.ai/artifact/HSK5XUgbpJsqdjBtYfoH5n.

- C1 LIVE (PR #1289): TOUGH finish [2,3,4,6], counter [2,2,3,3]; first 3 adventures gentle (adventure.gentle); consolation sticker; ADVENTURES_A_DAY 2, max saved 4; STARS_TO_TRAINER [0,24,40,50..110]. Sim now presses special on 6 fights in 10 (real rate) and plays ADVENTURES_A_DAY a day; 79% won at 80% right.
- C2-C6 + achievements: PR #1294. C3 golden/quirks/events (own seed `seed ^ 0x5eed5`), C2 Mystery Door Wednesdays, C4 zones playground L2, beach L5, shed L8, fridge L10 (old zones moved, one a level), C5 gear sets/dances/shop round 2/zone badges, C6 legend ranks (LEGEND_STARS 60). Migration 20261217073035: 9 achievements, Full Monster Book now 40, trophies bonkers-golden-book / bonkers-explorer / bonkers-legend-rank.
- 34 new pictures in docs/bonkers-art/config.json, painted via Remote Control on JamesGaming (James's gaming PC) (Mac was offline).

Live data before C1 (17 Dec): 39 pupils tried, 25 played once; won 53% of fights at 81% right; 33/40 still level 1. Recheck in Term 1 2027. Teacher account = 35 of the 103 adventures; leave it out.

Gotchas: zone ids lowercase letters only (quest regex). New achievements bump TWO counts in progress_access.test.sql (achievement_types total AND my_progress achievements). vitest here: use `--project logic|screens`; a test that loops forever just hangs with no output.

Related: [[bonkers-quest]].
