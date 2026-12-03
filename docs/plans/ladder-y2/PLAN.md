# Year 2 ladder skills: plan (4 Dec 2026 NZ)

For Claude. Process: docs/game-guide/ladder-skills.md. **James picks each skill himself. Build nothing until he has said yes
to it and says go.**

## 1. What James asked

4 Dec 2026 NZ: "Can you start a year 3 review, draw on curriculum project with the curriculum information, be aware of the new
adding ladder skills process", then "Do year 1 and two as well, separate threads in parallel". Source: the NZC Year 2
Mathematics and Statistics teaching sequence in `bleedingrobot/maths-alignment-tool`
(`data/curriculum/teaching-sequence/year-2.md`, ids `MS.Y2.*`), and the Year 2 progress markers (`MA.Y2.*`,
shared/report/ladder-markers.json). Year 1 and Year 3 run in parallel threads (Year 3: PR #1174, ids don't clash).

## 2. Already covered

On the ladder (`inAuto` on):

| Curriculum line | Ladder skill |
|---|---|
| OP.P1 facts to 20 | `facts-20` |
| OP.P2 doubles and halves to 20 | `dbl-half-20` |
| NS.P9 counting in 2s, 5s, 10s, up and back | `skip-2`, `skip-5`, `skip-10` |
| OP.P8, OP.P9 ×2, ×5, ×10 and division | `tables-2`, `tables-5`, `tables-10` |
| NS.P7 rounding to the nearest 10 | `round-10-100` (Year 3 place) |
| RN.P4, RN.P5 (harder numbers) | `unit-fraction-of`, `whole-from-fraction` |
| ME.P5 quarter, half, three-quarter turns | `compass-4` (Year 5 row); Year 4 `turns-degrees` (PR #1172) |

Beside the ladder (`inAuto: false`, asked by the Foundational games and a teacher's focus):

| Curriculum line | Skill | Game |
|---|---|---|
| NS.P1, NS.P4, NS.P6 tens and ones, zero | `bundles-50`, `place-value-100`, `regroup-100`, `ten-more-less-100` | Lizard's Bundles |
| NS.P5 number line | `number-line-100` | Pigeon's Number Line |
| OP.P3 (ten more and less only) | `ten-more-less`, `ten-more-less-teens` | Pigeon, Tūī |
| NS.P8 counting in 3s; NS.P9 from any start | `skip-3`, `skip-from` | Hop's Glow-worm Pond |
| NS.P10 odd and even (to 20 only) | `odd-even` | Penguin Pairs |
| ALG.ER.P2 open sentences, true or false | `balance-10`, `balance-20`, `true-false` | Parrot's See-saw |
| OP.P10 equal groups, sharing, arrays | `equal-rows`, `arrays-turn`, `sharing-rows` | Swamp Hen's Reed Rows |

## 3. Proposed skills (James picks each one)

All small, friendly numbers; tap or one typed number, about 8 s. Every new skill goes in with `inWarmUp: false` and
`year: 2` (widen `LadderSkill.year` and the `maths_content_years` check to 2-8; Year 4's PR #1172 widens it to 4).

| # | id | Skill | Example questions → answers | Tap or type | Goes after | Picture / Help me | Curriculum |
|---|---|---|---|---|---|---|---|
| 1 | `add-three` | Adding three small numbers | 7 + 3 + 6 → 16; 5 + 4 + 5 → 14; 2 + 9 + 8 → 19 | type | `dbl-half-20` | Help: find the 10 first | OP.P4 |
| 2 | `add-tens-ones` | Adding and taking away tens or ones, to 100 | 32 + 20 → 52; 45 + 3 → 48; 68 − 5 → 63; 74 − 30 → 44 | type | `skip-2` (chain start) | tens-and-ones card | OP.P3, OP.P6 |
| 3 | `numbers-120` | Numbers past 100 | 100 + 7 → 107; 100 + 10 + 5 → 115; after 109 → 110; before 120 → 119 | type | `add-tens-ones` | | NS.P1, OP.P5 |
| 4 | `compare-120` | Bigger, smaller, true or false to 120 | biggest of 61, 16, 106, 60 → 106; 16 > 60 true or false → false; 98 < 102 → true | tap | `numbers-120` | signs Help me (`helpKind`) | NS.P2, ER.P1 |
| 5 | `say-numbers` | Numbers that sound alike | tap fourteen: 14, 40, 41, 4; tap sixty-one: 16, 61, 60, 106 | tap | `compare-120` | read aloud | marker MA.Y2.11 |
| 6 | `odd-even-120` | Odd and even to 120 | 47 → odd; tap the even one: 35, 51, 68, 79 → 68; 110 → even | tap | `say-numbers` | | NS.P10 |
| 7 | `missing-20` | Missing numbers to 20 | 8 + ? = 15 → 7; ? − 4 = 9 → 13; 6 ÷ ? = 2 → 3; 2 + 2 + 2 = ? × 2 → 3 | type | `odd-even-120` | | ER.P2 |
| 8 | `coins-notes` | New Zealand coins and notes | worth most: 50c, 20c, $1, 10c → $1; three 20c → 60c; $10 + $10 + $5 → $25; 10c coins in $1 → 10 | tap / type | `missing-20` | coins (all coins or all notes) | FM.P1, FM.P2 |
| 9 | `clock-quarters` | Half past and quarter past (o'clock is Year 1's `oclock`) | clock at 3:30: tap half past 3; clock at 7:15 → quarter past 7; half past 4 is 4:? → 30 | tap | `coins-notes` | existing clock picture | ME.P8 |
| 10 | `months-seasons` | Months and seasons | after March → April; before January → December; 5th month → May; July's season in NZ → winter | tap | `clock-quarters` | months ring | ME.P6, P9, P10 |
| 11 | `time-units-y2` | Days, weeks, hours and minutes | months in a year → 12; minutes in an hour → 60; hours in a day → 24; longer: 1 week or 5 days | type / tap | `months-seasons` | | ME.P7 |
| 12 | `repeat-pattern` | Repeating patterns | ▲ ● ● ▲ ● ● ▲ ? → ●; A C D C A C D C: what repeats → A C D C; red, blue… 10th → blue | tap | `time-units-y2` | shape tokens | ER.P3 |
| 13 | `story-20` | Short story sums | Mia has 34 stickers, gets 20 more → 54; 9 ducks, 3 fly away, 5 come → 11 | type (12 s) | `repeat-pattern` | read aloud | OP.P6, OP.P7 |
| 14 | `name-fractions` | Halves, thirds and quarters from a picture | circle in 4, 3 shaded → ¾; bar in 3, 1 shaded → ⅓; 4 apples, 2 red → 2/4 or ½ | tap | `tables-10` (chain start) | existing fraction pictures | RN.P1, RN.P2 |
| 15 | `fraction-compare-small` | Which is bigger: halves, thirds, quarters | ½ or ¼ → ½; ⅓ or ¼ → ⅓; ¾ or ½ → ¾; ½ or 2/4 → same | tap | `name-fractions` | fraction bars | RN.P2, RN.P3 |
| 16 | `half-quarter-of` | A half, third or quarter of a small group | half of 12 → 6; a quarter of 8 → 2; a third of 9 → 3; half is 5, whole → 10 | type | `fraction-compare-small` | groups picture | RN.P4, RN.P5 |
| 17 | `shape-names-y2` | Naming shapes | picture → hexagon / pentagon / octagon / oval; cone / cuboid / pyramid / cylinder; semicircle | tap | `half-quarter-of` | new shape figure kind | SH.P1 |

Notes for James's choice:
- 6 overlaps Penguin Pairs' `odd-even` (to 20, beside the ladder); Year 3's `odd-even-1000` is the bigger version.
- 7 overlaps Parrot's See-saw (picture version, beside the ladder); Year 4's `open-sentences` is the bigger version.
- 8 comes before Year 4's `money-y4`; 11 before Year 4's `time-days-weeks` and Year 3's `time-facts`.
- 14 comes before Year 3's `fraction-names` (3/8, 2/6); 15 before Year 4's `fraction-compare-same`.
- Year 1's thread left these to this list and asked for a Year 1-level easy end: 8 starts with "which is worth more", 13
  and 16 start within 20. Year 1 keeps `oclock`, `days-week`, three-long `pattern-repeat`, and circle/square/triangle/cube/sphere.
- 17 needs a new figure kind and is closest to things James took off (Year 6 "shape from a clue").

**What it does to pupils:** 1-13 go low on the ladder (between `dbl-half-20` and `tables-2`), 14-17 just after `tables-10`.
Nearly every pupil in Years 3-8 is placed past them, so each yes is one more 3-question quick check for most pupils and
everyone's "x of N" grows by one. With Year 4's 18 (PR #1172) and Year 3's list, that adds up: worth James knowing before he
picks a long list. Year 2 pupils below these meet them as their current skill in order.

## 4. Not ladder material

- **Activities:** none (Year 2 has no written methods).
- **A game of its own:** flipping, sliding and turning shapes (SR.P1); following directions and maps (PW.P1-P2); te reo numbers
  to 100 (NS.P3; Tūī does the teens); placing numbers on a number line to 120 (Pigeon could stretch); perimeter (ME.P4).
- **Not Games Hub:** measuring with informal units, rulers, scales and jugs (ME.P1-P3); collecting data, tally charts, graphs
  (STA).

## 5. James's choices

Picks page: https://claude.ai/artifact/CWf1DKFZDNLhto1dQ64s5t (source `picker.html` here, collection `picks`, doc id = skill id,
fields `choice`, `comment`). Picks 4 Dec 2026 6:45 am NZ:

- **Yes (15):** add-three, add-tens-ones, numbers-120, compare-120, say-numbers, odd-even-120, missing-20, coins-notes,
  clock-quarters, months-seasons, story-20, name-fractions, fraction-compare-small, half-quarter-of, shape-names-y2
- **Comment, no tap (2):** repeat-pattern, time-units-y2 (read as yes with the comments below)
- **No:** none

His comments (build to these):
- add-three: "make sure two are a bond to 10 or all three add to less than 10"
- add-tens-ones, fraction-compare-small, shape-names-y2, time-units-y2: "Good help" (Help me matters)
- half-quarter-of: "Huge help needed" (picture-first Help me: the group drawn and split)
- repeat-pattern: "10 is too far, just do last one plus 2 or 3" (ask the next item, or 2 or 3 past the end; no 10th)
- story-20: "Keep the numbers tidy, 10s and 5s" (read as: tidy numbers, adding tens and fives)

## 6. Built (4 Dec 2026 NZ)

All 17, James's "Yes + Maybe, easy" (decision card 4 Dec). Three cards gathered by shared/maths/skillPacks/y6.ts (rows carry
`year: 2`, out of the warm-up); oracles and pick checks in shared/maths/y2/; Help me in shared/maths/help/y2*.ts (tried before
every other helper, except missing-20's, which goes last because its sums look like older ones).

| Card | Skills (after) | Keys |
|---|---|---|
| y2Number.ts | add-three (after `dbl-half-20`); add-tens-ones (after `count-on`), numbers-120, compare-120, say-numbers, odd-even-120, missing-20, story-20, repeat-pattern (a chain) | add32: tens2: num2: cmp2: say2: odd2: miss2: story2: rep2: |
| y2Measure.ts | coins-notes, clock-quarters, months-seasons, time-units-y2 (chain on from repeat-pattern) | coin2: note2: clk2: mon2: tim2: |
| y2Fraction.ts | name-fractions, fraction-compare-small, half-quarter-of, shape-names-y2 (chain on from time-units-y2) | fname2: fcmp2: fof2: shape2: |

Differences from the picks page: every tap question has four choices (the test needs four), so "16 > 60: true or false?" is
"Which one is true?" of four, "Is 47 odd or even?" is "Tap the odd one", and "½ or ¼?" is "the smallest/biggest of four".
No "set of apples" fraction type (no figure draws a set without giving the answer). New figures: `oval` and `semicircle`
shapes and a `solid` kind (cone, pyramid, cylinder, cube, sphere, cuboid) in shared/maths/figure.ts + src/maths/Figure.tsx;
Year 1's word-only solids can use it later. Question picture for half/third/quarter of a group (`groupShare` rule).
Year tags: migration 20261204070246 (table takes 1-8). What's new: `ladder-year2-2026-12-04`.
