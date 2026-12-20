---
name: help-beside-ladder
description: Help me for skills beside the ladder (inAuto:false: equal rows, see-saw, counting, number lines), LIVE 9 Dec 2026 (PR #1262)
---

9 Dec 2026 NZ: "Equal rows (4 rows of 6)" had no Help me when games asked it typed. Cause: help.test.ts sampleKeys skipped every `inAuto: false` skill, so 21 skills had no cards (arrays rows/turn/which/cut/share, see-saw eq*, true/false, odd/even, counting give/howmany/across/counton, place/read/zoom number lines, some tendown).
- Fix LIVE (PR #1262, Test and publish green): shared/maths/help/beside.ts (first in HELPERS), cards with picture material + Show me. Equal-rows typed questions display as "Plant 4 rows of 6. How many shoots? ?" (rowSentences in QuestionModal friendlyParts).
- sampleKeys now covers every built skill: a new beside-the-ladder skill fails the test without Help me.
- True/false has no see-saw picture on purpose (the balance picture is always drawn level).
- Base-ten key step is now "Flats are hundreds, rods are tens and little cubes are ones." (old wording ended "is 1" and tripped the gives-the-answer check).
