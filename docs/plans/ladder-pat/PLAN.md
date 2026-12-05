# PAT Maths ladder match and PAT tag: plan (5 Dec 2026 NZ)

For Claude. Process: docs/game-guide/ladder-skills.md. **James picks each skill himself. Build nothing until he has said yes
to it and says go.**

## 1. What James asked

Read the school's PAT Maths 2026 Term 4 results sheet (Google Sheet "Maths PAT 2026 Term 4", tab "Test 1 (Year 4)", 35 items,
58 pupils). It is a real test: **never copy its questions** into the site, here, or in a PR; make similar ones with new numbers
and contexts. 1) which PAT questions the ladder covers well (a year below counts), 2) which it doesn't, 3) suggest skills worth
adding (leave out ones with too much working out for a game), 4) show him before building, 5) build his picks and tag them plus
the matching existing skills "PAT" so a teacher can set PAT as a focus in one tap.

The sheet also has Test 1A Foundation (Year 3), Test 2 (Year 5) and Test 3 (Year 6): not done yet.

## 2. Coverage (Year 4 test)

Picks page: https://claude.ai/artifact/8avmKGokJ9fHyyvadndJkg (source `picker.html` here; picks in collection `picks`,
doc id = skill id, fields `choice`, `comment`). It has the full item-by-item table.

- **Covered well (13):** Q1 `half-quarter-of`; Q2 `place-1000`; Q4 tables ÷3/÷5, `equal-groups-20`; Q5 `shape-names-y2`,
  `shapes-2d-3d`; Q7 `count-10-100`; Q12 `units-y3`, `metric-mm-km`; Q13 `time-past-to`, `clock-minute`; Q18 `teens-add`,
  `missing-y3`, `open-sentences`; Q19 `fraction-names`, `name-fractions`; Q23 `tables-6`, `tables-8`; Q26
  `fraction-compare-small`, `fraction-compare-same`; Q27 `area-squares`; Q34 `repeat-pattern`.
- **Partly (13):** Q3 ordering a list (`compare-1000` is biggest/smallest only); Q6, Q8, Q16 2-digit stories (`add-sub-1000` no
  carrying, `add-three` small only); Q9 pattern +3 (`pattern-y3` is 1s/2s); Q20 matching sentence (`equal-rows` beside); Q21
  tens in a number; Q24 coins to an amount (`coins-notes`); Q25 equalising (`balance-20` beside); Q31 cube stack (`area-y6` Y6);
  Q33 chance words (`chance-words` Y6); Q11, Q14 left/right and picture turns (`compass-4`, `turns-degrees`).
- **Not covered (9):** Q10 symmetry; Q15, Q17, Q32 graphs; Q22 ordinals past 10th; Q28 ruler; Q29 least likely; Q30 calendar;
  Q35 nets.
- **Left out:** Q35 nets (3-D visualising), Q28 ruler (93% right already), Q5's busy-picture part.

## 3. Proposed skills (James picks)

14 skills, ids `pat-*` (working ids; rename at build): order, add-2digit, story-100, pattern-steps, tens-in, groups-sentence,
ordinals-big, calendar, coins-make, turns, graphs (needs a new graph picture kind), chance-y4, cube-stack, symmetry. Examples
on the picks page (`SKILLS` in picker.html).

## 4. PAT tag (after picks)

Idea: a `pat` list of skill ids (e.g. `PAT_SKILLS` per test year in shared/maths) and a "PAT Year 4" button on the teacher's Set
focus screen that ticks them all. Decide the shape at build.

## 5. James's choices

(waiting)
