---
name: ladder-y2
description: Year 2 ladder review 4 Dec 2026 NZ: 17 skills, plan PR #1175, picks page CWf1DKFZDNLhto1dQ64s5t; ALL 17 LIVE 4 Dec 2026 NZ (PR #1175)
metadata:
  type: project
  modified: 2026-12-03T17:35:21.662Z
---

4 Dec 2026 NZ James asked for Year 1, 2 and 3 ladder reviews in parallel threads, from the curriculum data. Year 2 is this one.

- Curriculum source: repo bleedingrobot/maths-alignment-tool (attach with add_repo), `data/curriculum/teaching-sequence/year-2.md` (ids MS.Y2.*). Progress markers MA.Y2.* are in shared/report/ladder-markers.json.
- Plan: docs/plans/ladder-y2/PLAN.md (PR #1175, docs only). Picks page https://claude.ai/artifact/CWf1DKFZDNLhto1dQ64s5t, collection `picks` (doc id = skill id, `choice`, `comment`).
- 17 ids: add-three, add-tens-ones, numbers-120, compare-120, say-numbers, odd-even-120, missing-20, coins-notes, clock-quarters, months-seasons, time-units-y2, repeat-pattern, story-20 (1-13 between dbl-half-20 and tables-2); name-fractions, fraction-compare-small, half-quarter-of, shape-names-y2 (after tables-10).
- Split agreed with the other threads: Year 1 keeps o'clock, days of the week, 3-long patterns, circle/square/triangle/cube/sphere, and left coins, halves/quarters within 20 and story sums to Year 2 (start these at Year 1 level). Year 3 (PR #1174) has odd-even-1000, fraction-names (3/8), time-facts. Turns are already compass-4 + Year 4 turns-degrees.
- Pupil impact: each yes is one more 3-question quick check for nearly every Year 3-8 pupil.

- Picks 4 Dec 2026 6:45am NZ: 15 Yes + 2 comment-only (repeat-pattern "no 10th, just 2-3 past the end", time-units-y2 "good help"); add-three: two make a bond to 10 or total under 10; half-quarter-of "huge help"; story-20 tidy 10s and 5s. Comments copied to PLAN.md section 5. Build after Year 4 PR #1172 (and Y1/Y3 builds) merge, one ladder PR at a time.

- BUILT + LIVE 4 Dec 2026 7:52am NZ (PR #1175): cards skillPacks/y2Number|y2Measure|y2Fraction.ts, oracles shared/maths/y2/, Help me help/y2*.ts (missing-20's card runs last, after BASIC). New figures: shape oval/semicircle + `solid` kind (cone, pyramid, cylinder, cube, sphere, cuboid) — Year 1's word-only solids could use it. Tags migration 20261204070246 (47 rows). Every tap needs 4 choices (y78.test), so true/false and odd/even became pick-one-of-four. Gem Keep save.test now runs division-off only for skills with div: keys (was near its 20 s limit).

Related: [[ladder-skills-process]], [[ladder-y4]].
