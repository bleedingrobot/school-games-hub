---
name: ladder-7-8
description: Year 7-8 maths ladder 24 Nov 2026: cards Y1-Y8 all built (Y1 #802, Y2+Y3 #804 live; Y4-Y8 PR #805), one page per card
metadata:
  type: project
  modified: 2026-11-24T04:48:23.487Z
---

24 Nov 2026: James gave the NZC Year 7 and Year 8 teaching sequences (Oct 2025) and asked for a plan to extend the ladder. Plan only so far.
- Plan: docs/plans/ladder-7-8/PLAN.md (PR #798, MERGED 24 Nov), copy /mnt/project-files/ladder-7-8/PLAN.md. Build cards Y1-Y9.
- James's rule: "memory and fluency are the goals of games hub, not long drawn out working or hard questions". A skill goes on the ladder only if it's one number or one tap in ~8 s; long methods go to Activities, picture things to games of their own.
- Answers: Q1 who uses it = BOTH (Year 7-8 pupils, and strong Year 5-6 can reach it). Q3 = Year 4-6 pupils who finish the Year 6 top carry on into Year 7-8 by themselves (auto). Q2 = ONE LONGER LADDER (skills on top, counts become x of ~76). Q4 = 12 s quick time for two-step types (8 s others). Q5 = negative answers TAP ONLY (4 choices, no minus key). Q6 = angle/shape questions get SMALL PICTURES from the start (Question.figure, SVG in QuestionModal). Q7 = build integers, powers and primes first (Y3, Y4 after Y1, Y2). Q8 = averages and probability both ON the ladder. Q9 = warm-up unchanged, from the bottom. Q10 = Activities/picture-game ideas NOT NOW (parked). Q11 (chat) = teacher "Stop at Year 6" switch per pupil: Y7-8 skills off auto for them, progress x of 42, built in Y2 before any Y7 skill goes live. All answered 24 Nov; next card Y1.
- BUILD (James said "Start", 24 Nov): Y1 LIVE #802, Y2+Y3 LIVE #804 (Stop at Y6: ladder_caps, Students tab), Y4-Y8 in PR #805. Each card is one file in shared/maths/skillPacks/ gathered by skillPacks/y78.ts; tests y78.test.ts + y78/*.oracle.ts + y78/*.picks.ts; how-to docs/plans/ladder-7-8/BUILD-SPEC.md. Left: Y8 area formulas (parallelogram, trapezium, prism), real NZC tags (placeholders).
- James asked for one Artifact page per card (new questions as pupils see them): Y1 7BA1MV9RNzYZfHYGCT19wC, Y2-Y3 KhoVDuB77eWRY4FywDu8nf, Y4 UwLMy6SDMdCWmrQpBPY5SH, Y5 8ZrGxgckj6A9i4JMyWdU1K, Y6 9u4XqHF4zn4XpeguU8CKMm, Y7 176uzSUrLdjd8CsJ7awG5o, Y8 NK1x5MzrQ2hLv1evqtMMfb (all claude.ai/artifact/<id>). Screens from preview/ladder-cards (?keys=a,b&seed=3).
- Taught switches (James, 25 Nov 2026 NZ): Teacher > Maths > Year 7–8 tab, one switch per Y7-8 skill per class, ALL OFF to start; pupils only get switched-on Y7-8 skills on auto (table ladder_taught, ladder_info taught, LadderOptions.y78Taught). LIVE PR #806. Stop at Y6 still wins.
- Board prompt: ladder-7-8-plan.

Related: [[activities-section]], [[pupil-years]], [[skill-map-plan]].
- Explainer page for teachers (29 Nov 2026): all 35 Y7-8 skills with real example questions + Help me cards, and how Help me/pictures/teacher panel/feedback work: https://claude.ai/artifact/CuWfBpNZvnv5CL2WJN6F1Y
