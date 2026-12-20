---
name: ladder-y3
description: Year 3 ladder plan 4 Dec 2026 NZ (PR #1174): 17 proposed skills, picks page AMDr2CxpW6SxY19f9c1pCc; all 16 picks LIVE 4 Dec 2026 NZ (PRs #1181 number, #1183 fractions/time/units/area)
metadata:
  type: project
  modified: 2026-12-03T17:33:00.865Z
---

4 Dec 2026 NZ James asked for a Year 3 review (Years 1 and 2 in their own threads). Source: maths-alignment-tool repo `data/curriculum/teaching-sequence/year-3.md` (NZC Year 3 teaching sequence, Oct 2025); the "curriculum project" James means is that repo (attach with add_repo).
- Plan: docs/plans/ladder-y3/PLAN.md (PR #1174, docs only). Assumes Year 4 build PR #1172 is live.
- 17 proposed: place-1000, compare-1000, count-10-100, count-back-y3, odd-even-1000, facts-hundreds, add-sub-1000, missing-y3, pattern-y3, fraction-names, count-fractions, fraction-half-whole, dollars-cents, time-facts, units-y3, area-squares, estimate-y3.
- Picks page: https://claude.ai/artifact/AMDr2CxpW6SxY19f9c1pCc, ArtifactData list collection `picks` (doc id = skill id, `choice`, `comment`).
- Build only after picks + go, via docs/game-guide/ladder-skills.md; `LadderSkill.year` and maths_content_years need 3 added. Board card `ladder-y3-build`.

Related: [[ladder-y4]], [[ladder-skills-process]].

Picks 4 Dec 2026 6:49 am NZ: YES place-1000, compare-1000, count-10-100, odd-even-1000, facts-hundreds, add-sub-1000 ("easy tidy numbers"), missing-y3 ("easy small numbers"), pattern-y3 ("easy patterns, 1 and 2s"), fraction-names, count-fractions, fraction-half-whole, time-facts, units-y3 ("will need amazing help"), area-squares, estimate-y3; count-back-y3 comment only "just 2s and threes"; NO dollars-cents. Year 4 #1172 merged. Year 1 and Year 2 builds also queue behind #1172: one ladder PR at a time.

BUILT + LIVE 4 Dec 2026 NZ (James "Build them now"): #1181 10 number skills (y3Number.ts, keys pv3/cmp3/cnt3/oe3/fh3/as3/miss3/back3/pat3/est3, migration 20261204065357 widens maths_content_years to 1-8), #1183 6 more (y3Measure.ts, keys fn3/cf3/hw3/tf3/un3/ar3, migration 20261204070759). Help me in shared/maths/help/year3.ts (YEAR3_FIRST_HELPERS run first, YEAR3_HELPERS last). Fraction names use the spinner figure; area uses new `squares` flag on the array picture. James 4 Dec 2026: anything can merge any time (no need to wait for after school).
