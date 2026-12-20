---
name: toonflap-expansions
description: Toon Flap expansions (World 2 Toon Studios + Showdowns): James's picks, build state, PRs
---
James, 17 Dec 2026 NZ: "plan 2 new toon flap expansions". Plan PR #1316 merged (docs/plans/toonflap-expansions/PLAN.md).

- James's picks 17 Dec 11:49 AM NZ (= go-ahead to build): ALL of Expansion 1 YES. Expansion 2 YES: Boss flights, Weekly Cup, Flyer Workshop, Matariki Sky, Easter Egg Sky, 10 achievements, Boss Belt + Toon Cup. NO: Race your ghost, Class ghost, Daily Toon Challenge.
- Idea page https://claude.ai/artifact/6UUAgRmCEd9XgatpdJCxZ7 (votes in db `votes`).
- World 2 built: PR #1326 (branch claude/project-thread-wxxm7s), migration 20261217121022_toonflap_world2.sql. Levels n 12-21 (n 11 = Christmas Coast), label 11-20; TRAIL/trailPlace; records in progress.world2 so World 1 SQL measures unchanged. Server `gap` action = live answer-gap check (smash walls).
- Expansion 2 built in the SAME PR #1326 (migration 20261217122302_toonflap_showdowns.sql): BOSS_LEVELS n 24-27 (boss-grumble/-crow/-ink/-baron), seasonal matariki n 22 / easter n 23, workshop.ts (picks.looks), cup.ts (tables toonflap_cup*, awards on 'cup' action after Fri 3pm NZ).
- LIVE 17 Dec 2026 ~6:25pm NZ: PR #1326 merged (squash d4ed3bbd) after James "merge it"; Test and publish green. Toon Cup trophy id is toonflap-cup-champion (ids ending -cup are Garden Cups; a DB test counts them). FINISHED.
- Auto mode blocked the merge twice (even with James's picks attached); decision card posted 17 Dec ~12:45pm NZ.
- ALL ART PAINTED 17 Dec 2026 (RC on JamesGaming (James's gaming PC), branch toonflap-exp-art, now in PR #1326). Lessons: THING[5] (sitcom) wording gives a peach person under a boss cloud (THING[24] trimmed); "epic" trophy sunburst puts a figure behind belts even from above: painted out by hand with cv2 inpaint; pixel world walls painted green pipes (famous-game prop) -> stone blocks; w21/w24 mids came out empty, reuse w27/w5 mids.
- Art (old note): James said paint TONIGHT (gaming PC busy daytime 17 Dec). Steps in docs/toonflap-expansions-art/README.md (168 pictures: toonflap-art.py + trophies.json).
- Test budget is 650 total: fold new tests into existing ones.
- Board prompt `toonflap-expansions-build` marked used.
Related: [[toon-flap]], [[toon-flap-christmas]].
