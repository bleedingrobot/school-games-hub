---
name: ladder-y5
description: Year 5 ladder: 15 skills LIVE 26 Nov 2026 NZ (PR #899); Help me for angles and for < > ≤ ≥ ≠ signs (PR #900)
metadata:
  type: project
  modified: 2026-11-26T05:13:55.868Z
---

26 Nov 2026 NZ: James gave the NZC Year 5 teaching sequence (Oct 2025), same process as [[ladder-y6]]. Plan only, he wants full choice of each skill.
- Plan: docs/plans/ladder-y5/PLAN.md (PR #897, merged): covered list, 18 proposed skills (place-million, compare-big, count-big, count-11-12, mental-big, times-2by1, missing-big, fraction-compare, mixed-improper, add-hundredths, money-y5, angle-types, perimeter, metric-mm-km, pattern-decimal, prism-faces, compass-4, clock-read), not-ladder list.
- Picks page: https://claude.ai/artifact/3aWAok5QfCHSJPAGyQPLdX (source docs/plans/ladder-y5/picker.html). Read picks with ArtifactData list, collection `picks` (doc id = skill id, field `choice` yes/no/maybe).
- Build only the yeses; `LadderSkill.year` needs 5 added, plus maths_content_years rows.

Related: [[ladder-7-8]].

Picks (26 Nov 2026 NZ, final): YES place-million, compare-big, count-big, mental-big, mixed-improper, angle-types (James: needs a "help me" button with a picture of the angles and their names), perimeter, metric-mm-km, pattern-decimal, compass-4, clock-read. MAYBE with comments: times-2by1 "easy ones", missing-big "easy, tidy numbers", add-hundredths "easy tidy numbers, or crossing the ones like 4.8 + 0.3", money-y5 (no comment). NO count-11-12, fraction-compare, prism-faces. James chose 'Yes + Maybes, easy versions'. BUILT and LIVE 26 Nov 2026 NZ (PR #899): cards skillPacks/y5Number|y5Fraction|y5Measure.ts gathered by y6.ts (rows year: 5), oracles shared/maths/y5/, figures angle + clock, migration 20261126182956 (maths_content_years takes 5-8). metric-mm-km and pattern-decimal are their own rungs. Help me (free, QuestionModal; helpKind in shared/maths/hint.ts): angle kinds on angle pictures, and sign meanings on ANY question showing < > ≤ ≥ ≠ (James asked, PR #900).
