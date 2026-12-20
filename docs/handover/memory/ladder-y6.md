---
name: ladder-y6
description: 18 Year 6 ladder skills LIVE 26 Nov 2026 NZ (PR #878, #879 DB tags); shape-clue + rot-symmetry taken off (PR #880); plan docs/plans/ladder-y6/PLAN.md
metadata:
  type: project
  modified: 2026-11-25T17:27:46.554Z
---

25-26 Nov 2026 NZ: James gave the NZC Year 6 teaching sequence (Oct 2025). Gaps turned into 20 short fluency skills (one number or one tap).
- Plan: docs/plans/ladder-y6/PLAN.md (PR #877). Built and LIVE: PR #878. Tagged as year 6 in maths_content_years: PR #879 (migration 20261126000600; table now takes 6, 7, 8).
- Preview of every question type: https://claude.ai/artifact/QM22LMoniLi7suHq2ggMHn
- Answers: Year 7 topics get EASIER Year 6 copies (Y7 skills unchanged); new skills SLOT IN BY DIFFICULTY (`after` in skillPacks/y6Row.ts, rows chain); `year: 6`, always on, inWarmUp false. Pupils already past a new skill get it in review only (floor in place.ts), not as current.
- Code: shared/maths/skillPacks/y6.ts gathers y6Number/y6Time/y6Measure/y6Shape/y6Chance; oracles shared/maths/y6/; y78.test.ts checks all Year 6-8 rolls, parts ≤ 40 chars (server limit), and the DB tag rows. New figures: shape, grid, spinner (colour), triangle-area right.
- James, 25 Nov: "i want to see what skills you are planning before you start working": show him the skill list with an example each and wait for his go before building. Fractions and time must be simple instant recall.
- Not ladder material (Activities/games, not built): column methods, long ×/÷, timetables, graphs, transformations, map scales.
- 26 Nov 2026 NZ James: take "Shape from a clue" and "Rotational symmetry" off the ladder (PR #880). Done via FORMER_SKILLS (now: [], place reads as coordinates); families + DB tag rows kept so old answers read back. Don't re-add.
- Board prompt: ladder-year6 (check after a week).

Related: [[ladder-7-8]], [[skill-map-plan]].
