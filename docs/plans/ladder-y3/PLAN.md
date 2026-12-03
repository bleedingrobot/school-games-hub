# Year 3 ladder skills: plan (4 Dec 2026 NZ)

For Claude. Process: docs/game-guide/ladder-skills.md. **James picks each skill himself. Build nothing until he has said yes
to it and says go.**

## 1. What James asked

"Can you start a year 3 review, draw on curriculum project with fire curriculum information, be aware of the new adding ladder
skills process" (4 Dec 2026 NZ). Source: the NZC Mathematics and Statistics Year 3 teaching sequence (October 2025), as
extracted in maths-alignment-tool `data/curriculum/teaching-sequence/year-3.md` (IDs `MS.Y3.*`). Years 1 and 2 are reviewed in
their own threads at the same time.

Same rule as Years 4-8 (BUILD-SPEC "The rule"): one typed number or one of four taps, about 8 s (12 s two-step), friendly
numbers. Year 3 numbers stay small and tidy: no carrying unless a row says so.

This plan assumes the Year 4 build (PR #1172, 18 skills) is live: Year 3 lines it covers are listed as covered.

## 2. Already covered

On the ladder (auto):

| Year 3 curriculum line | Ladder skill |
|---|---|
| Rounding to the nearest 10 or 100 (NS.P5) | `round-10-100` |
| Counting in 2s, 5s, 10s (NS.P7, forwards) | `skip-2`, `skip-5`, `skip-10` |
| Complement to 100, ten 100s is 1000 (OP.P1, NS.K4) | `bonds-100`, `bonds-1000` |
| Tables and division facts 2s, 3s, 4s, 5s, 8s, 10s (OP.P6, OP.P8) | `tables-2/3/4/5/8/10` |
| 1- or 2-digit × 1-digit (OP.P7, 2 × 23) | `times-2by1` (Year 5 row, easy numbers) |
| Dividing by zero, × 0 and × 1 (OP.K6) | `times-0-1` (Year 4, #1172) |
| Unit fraction of a whole number (RN.P7) | `unit-fraction-of` |
| Whole from a unit fraction (RN.P8) | `whole-from-fraction` (whole:unit) |
| Fractions to a whole, same bottoms (RN.P6, RN.K6) | `fraction-bonds`, `fraction-add-same` (Year 4) |
| Comparing unit fractions and same-bottom fractions (RN.P3, P4) | `fraction-compare-same` (Year 4) |
| Open number sentences, bigger numbers (ALG.P2) | `open-sentences` (Year 4) |
| Perimeter (ME.P3) | `perimeter` (Year 5 row) |
| Quarter, half, three-quarter turns (ME.P5) | `compass-4`, `turns-degrees` (Year 4) |
| Clock to 5 minutes and the minute, past and to (ME.P7) | `clock-read`, `clock-minute`, `time-past-to` (Year 4) |
| Weeks, days, hours conversions (ME.P6) | `time-days-weeks` (Year 4) |
| Regular polygons up to 10 sides (SH.P1) | `polygon-sides` (Year 4, names and sides) |

Beside the ladder (junior games record them; auto never asks them, a teacher can pick them as focus): `place-value-1000`
(Hundreds, tens and ones), `number-line-1000`, `skip-3`, `skip-4`, `skip-10-past-100`, `ten-more-less`, `odd-even` (to 20),
`true-false` (equals sign). These are picture or game-drawn questions, so the typed versions below are new skills rather than
switching those on. The Year 1 and Year 2 threads own the question of switching beside skills on.

## 3. Proposed skills (James picks each one)

| # | id | Skill (teacher-facing words) | Example questions → answers | Tap or type | Timed? | Goes after | Picture / Help me |
|---|---|---|---|---|---|---|---|
| 1 | `place-1000` | Place value to 1000 | In 472, the 7 is worth? → 70; 300 + 40 + 6 = ? → 346; 608 = 600 + ? → 8 | type | 8 s | `tables-10` | Help me: place-value columns |
| 2 | `compare-1000` | Comparing numbers to 1000 (< and >) | Biggest: 403, 430, 340, 304 → 430; 313 < 330, true or false? → true; 589 ? 598 → < | tap | 8 s | `place-1000` | Help me on the signs (exists) |
| 3 | `count-10-100` | Counting in 10s and 100s from any number | 347 + 10 → 357; 100 less than 562 → 462; 235, 245, 255, ? → 265 | type | 8 s | `compare-1000` | none |
| 4 | `count-back-y3` | Counting back in 2s, 3s, 4s, 5s and 8s (and on in 8s) | 20, 15, 10, ? → 5; 27, 24, 21, ? → 18; 8, 16, 24, ? → 32; 32, 24, 16, ? → 8 | type | 8 s | `tables-8` | skip-count strip |
| 5 | `odd-even-1000` | Odd and even numbers to 1000 | 347: odd or even? → odd; which is even: 135, 278, 403, 999 → 278; the next even number after 586? → 588 | tap / type | 8 s | `place-1000` | Help me: look at the last digit |
| 6 | `facts-hundreds` | Facts with tens and hundreds (700 + 200) | 700 + 200 → 900; 90 − 40 → 50; 500 + ? = 800 → 300; 60 + 70 → 130 | type | 8 s | `bonds-100` | Help me: 7 + 2 = 9, so… |
| 7 | `add-sub-1000` | Adding and taking away to 1000 in your head | 329 + 3 → 332; 329 + 60 → 389; 548 − 200 → 348; 132 + 45 → 177 | type | 12 s | `facts-hundreds` | place-value split |
| 8 | `missing-y3` | Missing numbers and true or false to 100 | 45 + ? = 60 → 15; ? − 20 = 35 → 55; ? × 4 = 20 → 5; 12 ÷ 3 = 5 − 1, true or false? → true | type / tap | 8 s | `tables-4` | balance picture |
| 9 | `pattern-y3` | Growing patterns that add or take away | 5, 8, 11, 14, ? → 17; 40, 36, 32, ? → 28; 7, 12, 17, ? → 22 | type | 8 s | `count-back-y3` | Help me: find the jump |
| 10 | `fraction-names` | Naming fractions from a picture | bar with 3 of 8 parts shaded → 3/8 (tap); 6 counters, 2 red → 2/6 of them are red (tap); how many sixths make a whole? → 6 | tap / type | 8 s | `tables-10` | fraction bar / set picture (needed) |
| 11 | `count-fractions` | Counting in fractions up to 1 | 1/5, 2/5, 3/5, ? → 4/5; 1/4, 2/4, 3/4, ? → 4/4 (one whole); 5/8, 6/8, 7/8, ? → 8/8 | tap | 8 s | `fraction-names` | fraction bar |
| 12 | `fraction-half-whole` | Fractions that are a half or a whole | Which is the same as ½: 3/6, 3/5, 1/3, 2/8 → 3/6; 5/5 = ? → 1; 4/8 = 1/? → 2 | tap / type | 8 s | `count-fractions` | two bars side by side |
| 13 | `dollars-cents` | Dollars and cents (no decimal point) | $2 and 50 cents = ? cents → 250; 340 cents = $3 and ? cents → 40; how many $2 coins make $10? → 5; $20 + $5 + $2 → $27 | type | 8 s | `round-10-100` | coins and notes |
| 14 | `time-facts` | Time facts to know | Seconds in a minute? → 60; days in a year? → 365 (366 in a leap year); weeks in a year? → 52; years in a century? → 100; minutes in a quarter of an hour? → 15 | type | 8 s | `clock-read` | Help me: a time-facts card |
| 15 | `units-y3` | Choosing cm or m, g or kg, mL or L | A pencil's length: cm or m? → cm; water in a bath: mL or L? → L; an apple's mass: g or kg? → g | tap | 8 s | `time-facts` | picture of the thing (nice, not needed) |
| 16 | `area-squares` | Area by counting squares | rectangle 3 rows of 5 squares → 15; a 4 by 4 square → 16; 2 rows of 7 → 14 | type | 8 s | `tables-5` | grid picture (needed) |
| 17 | `estimate-y3` | Estimating by rounding to 10 or 100 | 198 + 403 is about? (tap 600); 51 + 29 is about? (tap 80); 702 − 298 is about? (tap 400) | tap | untimed | `round-10-100` | Help me: round each number first |

`after` targets are a first guess and are checked against the ladder once #1172 is merged.

Notes for James's choice:
- 1, 5: the junior games already have Hundreds, tens and ones and Odd and even to 20 beside the ladder; these are the quick
  typed and tap versions that auto can ask.
- 4: James said No to the Year 4 "counting back in 6s, 7s, 8s and 9s". This one uses the Year 3 tables (2s, 3s, 4s, 5s, 8s).
- 7: easy version has no carrying (329 + 60, not 329 + 80). 12 s because it's two places to think about.
- 8: the Year 4 `open-sentences` is the same idea with numbers to 10 000; this one stays under 100.
- 9: `pattern-next` (Year 6 row) adds bigger steps and sits high on the ladder; this is the small-number one.
- 10, 11, 12, 16 need a question picture (fraction bars exist; a set of counters and a squares grid would be new picture rules).
- 16: really a times table with a picture; could go to a game instead.
- 17: untimed (worked out, not recall), so it also gets a Class Live try after building.

**What it does to pupils:** these go in low (between ×10 tables and ×7 tables), so almost every pupil is placed past them. Each
yes is a new "passed over" skill: a 3-question quick check, then review. With the Year 4 batch just before, a pupil could meet
up to 18 + the number of yeses quick checks in their first days. Everyone's "x of N" grows by the number of yeses. Worth
spreading: build in two smaller PRs if most are yes.

## 4. Not ladder material

- **Activities (written methods):** column addition and subtraction with renaming (already the next activity), multi-step
  problems to 100.
- **A game of its own (pictures, moving things):** fractions on a number line, lines of symmetry and completing symmetric
  pictures, step-by-step paths with turns and maps, estimating objects beyond 120 by grouping.
- **Not Games Hub:** measuring with rulers, scales and jugs; collecting data, dot plots and bar graphs; measurement in te ao
  Māori.

## 5. James's choices

Picks page: https://claude.ai/artifact/AMDr2CxpW6SxY19f9c1pCc (copy of docs/plans/ladder-y5/picker.html, source `picker.html` here). Read with ArtifactData `list`,
collection `picks` (doc id = skill id, fields `choice`, `comment`). Copy his answers here:

Picks (4 Dec 2026 6:49 am NZ):
- **Yes (15):** place-1000, compare-1000, count-10-100, odd-even-1000, facts-hundreds, add-sub-1000 ("but easy tidy
  numbers"), missing-y3 ("but with easy small numbers"), pattern-y3 ("with easy patterns, 1 and 2 s"), fraction-names,
  count-fractions, fraction-half-whole, time-facts, units-y3 ("will need amazing help"), area-squares, estimate-y3
- **No choice tapped, comment only:** count-back-y3 ("Just 2' and threes"): build as counting back in 2s and 3s only.
- **No (1):** dollars-cents

## 6. Built

James's picks are above. 4 Dec 2026 7:03 am NZ James chose "Build them now" (all 16, take them live). Built in two PRs:
batch 1 (number, PR #1181) and batch 2 (fractions, time, units, area).

**Batch 1 (number).** One card, `shared/maths/skillPacks/y3Number.ts`, gathered by `y6.ts` (rows carry `year: 3`,
slot in by `after`, out of the warm-up). Oracles and pick checks in `shared/maths/y3/`. Help me in `shared/maths/help/year3.ts`
(two cards run first for 3-digit place value; the rest run after every other helper).

| Skills (after) | Keys |
|---|---|
| place-1000, compare-1000, count-10-100, odd-even-1000 (chain after `times-0-1`) | pv3: cmp3: cnt3: oe3: |
| facts-hundreds, add-sub-1000, missing-y3 (chain after `double-half-big`) | fh3: as3: miss3: |
| count-back-y3, pattern-y3 (chain after `tables-3`) | back3: pat3: |
| estimate-y3 (after `money-y4`, untimed) | est3: |

Easy versions: no carrying or borrowing anywhere; counting back in 2s and 3s only; patterns in steps of 1 and 2; missing
numbers within 20 and times facts from the 2s, 3s, 4s, 5s and 10s; "Which one is true?" of four. Two-step: `as3:two`. Year tags:
migration 20261204065357 (the table takes 1 to 8). What's new: `ladder-year3-2026-12-04`.

**Batch 2 (fractions, time, units, area).** Card `shared/maths/skillPacks/y3Measure.ts`, oracles and pick checks in
`shared/maths/y3/measure.*`, Help me in `help/year3.ts`.

| Skills (after) | Keys |
|---|---|
| fraction-names, count-fractions, fraction-half-whole (chain after `unit-fraction-of`) | fn3: cf3: hw3: |
| area-squares (after `pattern-times`) | ar3: |
| time-facts, units-y3 (chain after `polygon-sides`) | tf3: un3: |

Fraction names use the spinner figure (a circle in equal parts). Area in squares draws the rectangle as squares (the `array`
picture's new `squares` flag). Units help gives a thing you know for each unit (finger, big step, paper clip, 1 L bottle,
drops, milk bottle). Year tags: migration 20261204070759.
