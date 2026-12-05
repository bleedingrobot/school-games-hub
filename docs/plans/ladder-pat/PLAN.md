# PAT Maths ladder match and PAT tag: plan (5 Dec 2026 NZ)

For Claude. Process: docs/game-guide/ladder-skills.md. **James picks each skill himself. Build nothing until he has said yes
to it and says go.**

## 1. What James asked

Read the school's PAT Maths 2026 Term 4 results sheet (Google Sheet "Maths PAT 2026 Term 4", tab "Test 1 (Year 4)", 35 items,
58 pupils). It is a real test: **never copy its questions** into the site, here, or in a PR; make similar ones with new numbers
and contexts. 1) which PAT questions the ladder covers well (a year below counts), 2) which it doesn't, 3) suggest skills worth
adding (leave out ones with too much working out for a game), 4) show him before building, 5) build his picks and tag them plus
the matching existing skills "PAT" so a teacher can set PAT as a focus in one tap.

James then chose "Do Years 3, 5 and 6 tests first": all four tabs are now on the picks page (143 questions).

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

## 3. All four tests (5 Dec 2026 NZ)

143 questions: 49 covered, 31 partly, 48 gaps, 15 left out. The question-by-question table for each test is on the picks page
(generated from the lists in the thread; descriptions only, no test wording or numbers).

Left out: nets (Y4 Q35, Y5 Q28, Y6 Q35), box corners (Y5 Q6, James said No to faces/corners in Y5), two-step add-then-share
story (Y5 Q24), pie charts (Y3 Q29, Y6 Q4, Q36), proportional reasoning (Y6 Q5), map scale and parallel streets (Y6 Q14, Q15),
x-y plot (Y6 Q22), enlargement (Y6 Q25), tessellation (Y6 Q28), three 3-digit numbers added (Y6 Q32: column addition activity).

## 4. Proposed skills (James picks)

23 skills, ids `pat-*` (working ids): order, add-2digit, story-100, pattern-steps, tens-in, groups-sentence, ordinals-big,
calendar, coins-make, turns, graphs (new graph picture), chance-y4, cube-stack, symmetry, fraction-group, scales (new ruler/jug
picture), balance, multiples, derived, hundred-frame, tidy-tricks, repeat-far, divide-2digit (James said No in Y4; offered
because of Y6 Q9). Examples and the PAT questions each covers: `SKILLS` in picker.html.

## 5. PAT tag (after picks)

Idea: a `pat` list of skill ids (e.g. `PAT_SKILLS` per test year in shared/maths) and a "PAT" button (per test year: Y3, Y4, Y5, Y6) on the teacher's Set
focus screen that ticks them all. Decide the shape at build.

## 6. James's choices

(waiting)

James's picks (5 Dec 2026 NZ, picks page): Yes to 21, No to repeat-far and divide-2digit. "Build my Yes + Maybe picks".

## 7. Built (5 Dec 2026 NZ)

Four cards, gathered by shared/maths/skillPacks/y6.ts; oracles and pick checks in shared/maths/pat/; Help me in shared/maths/help/pat*.ts
(tried before every other helper). Ids are plain (no `pat-` prefix).

| Card | Skills (after) |
|---|---|
| patNumber.ts | order-numbers, tens-in, ordinals-big (chain after `odd-even-1000`); add-2digit, story-100, tidy-tricks (chain after `missing-y3`) |
| patFacts.ts | groups-sentence (`tables-5`), pattern-steps (`pattern-y3`), balance-sides (`open-sentences`), multiples (`tables-9`), derived-facts (`tables-12`), hundred-frame (`tables-11`) |
| patPicture.ts | fraction-group (`fraction-half-whole`), coins-make (`estimate-y3`), cube-stack (`area-squares`), calendar, turns-lr, symmetry, likely-y4 (chain after `units-y3`) |
| patData.ts | scales, graphs (chain after `likely-y4`); new figure kinds `scale` (ruler, jug) and `graph` (bar, pictogram, table) |

- PAT tag: shared/maths/pat.ts `PAT_TESTS` (skills per test year + a 12-skill focus, the most a focus holds). Teacher Set focus →
  skill picker "PAT" strand lists PAT skills with "PAT Y3, Y4" and one-tap "PAT Year N" focus buttons.
- Year tags: migration `*_maths_content_year_pat.sql` (59 keys). Markers rows in ladder-markers.json. What's new `ladder-pat-2026-12-05`.
