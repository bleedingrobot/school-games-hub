# The 31 gap skills: plan (23 Dec 2026 NZ)

For Claude. Process: docs/game-guide/ladder-skills.md. Question rules: docs/plans/ladder-7-8/BUILD-SPEC.md.

## 1. What James asked

The full review (23 Dec 2026) found 13 of the 33 weeks in his 2027 Year 6 plan with no ladder skill, and one graph skill and few
shape skills for Years 1 to 6. He saw all 31 with example questions on a picks page and answered **"Build all 31"** on a card.
Money, "column-step" and "triangle-types" were flagged as close to things he had taken off; he still said all.

## 2. The skills and their question types

Every type is one typed number or one tap of four. Numbers are friendly. `P` = pick (four choices), `T` = typed. Two-step types are
marked slow (12 s). **untimed** = add to `shared/maths/untimed.ts` (a picture or a sentence to read first).

### Card `gapNumber` (stage `place-value` unless said; all year 6)

| id | after | Label | tiny | tags | Types |
|---|---|---|---|---|---|
| place-any | count-zero | Place value of any number | Place value, any | Y6.NUM.NS.P1 | `pvany:worth` P "In 34 582 617, what is the 4 worth?" (the digit appears once in the number) → 4 000 000 (slips: one place out each way, the bare digit); `pvany:build` P "6 000 000 + 40 000 + 3" → 6 040 003 (slips: zeros left out or misplaced); 7 or 8 digit numbers |
| compare-any | place-any | Comparing millions | Comparing millions | Y6.NUM.NS.P1 | `cmpany:biggest` P; `cmpany:smallest` P (four numbers made from the same digits, one shorter: 4 085 200, 4 580 200, 485 200, 4 508 200); `cmpany:true` P "Which one is true?" with < and > sentences |
| ten-times-any | compare-any | 10 times bigger and smaller | 10 times bigger | Y6.NUM.NS.P1, Y6.NUM.RN.P5 | `tenany:bigger` T "What is 10 times bigger than 45 000?"; `tenany:smaller` T "10 times smaller than 3 200 000"; `tenany:howmany` T "How many thousands make 1 million?" (thousands, ten thousands, hundred thousands in 1 to 5 million) |
| round-any | ten-times-any | Rounding any number | Rounding any | Y6.NUM.NS.P3 | stage `rounding`, untimed. `rndany:small` T (5-digit number to the nearest 10, 100 or 1000); `rndany:big` T (7-digit number to the nearest 100 000 or million). Never exactly half way |
| mental-any | elapsed | Adding and taking away millions in your head | Millions in head | Y6.NUM.OP.P2 | `mentany:add` T 2 400 000 + 300 000; `mentany:take` T 850 000 − 50 000 (no crossing more than one place) |
| make-million | mental-any | Making a million | Making a million | Y6.NUM.OP.P2 | `million:add` T 750 000 + ? = 1 000 000; `million:take` T 1 000 000 − ? = 600 000 (multiples of 50 000) |
| estimate-any | make-million | About how much? | About how much? | Y6.NUM.NS.P3, Y6.NUM.OP.P2 | stage `rounding`, untimed. `estany:add` T, `estany:take` T: "4 986 + 3 012 is about ?" both numbers within 20 of a thousand; prompt "Round each number to the nearest thousand first." |
| column-step | estimate-any | One step of a column sum | Column sum step | Y6.NUM.OP.P2 | untimed. `colstep:ones` T "In 458 + 267 the ones make 15. Which digit goes in the ones place?"; `colstep:swap` T "In 503 − 128 (use 2-digit tens and ones: 42 − 17) you swap a ten for 10 ones. How many ones do you have now?" → 12; `colstep:which` P "Which one needs a swap?" four 2-digit take-aways, one with fewer ones on top |
| times-2digit | column-step | Times by a 2-digit number | Times 2-digit | Y6.NUM.OP.P3 | `tim2d:tens` T 12 × 30; `tim2d:next` T slow "20 × 14 = 280, so 21 × 14 = ?" (also 19 ×) |

### Card `gapMeasure` (year 6)

| id | after | Label | tiny | stage | tags | Types |
|---|---|---|---|---|---|---|
| decimals-3 | decimal-order | Adding and taking away thousandths | Thousandths sums | fractions-decimals-percentages | Y6.NUM.RN.P10 | `dec3:add` T 0.125 + 0.004; `dec3:take` T 1 − 0.001, 0.129 − 0.004 (no swapping except from 1); decimal input |
| decimal-stories | decimals-3 | Decimal stories | Decimal stories | fractions-decimals-percentages | Y6.NUM.RN.P10 | untimed. `decst:take` T rope 2.5 m cut 0.5 m; `decst:add` T two bags 1.2 kg and 0.6 kg; `decst:times` T slow "4 bottles hold 0.5 L each" |
| money-y6 | decimal-stories | Is there enough money? | Enough money? | fractions-decimals-percentages | Y6.NUM.FM.P2 | untimed. `mony6:total` T slow "3 tickets cost $2.50 each. Altogether: $ ?" (money typed the way `money-y5` does it); `mony6:enough` P slow "You have $20. 4 pies cost $4.50 each. Is it enough?" choices "Yes, $2 left", "No, $2 short" and two real slips |
| measure-sense | metric-y6 | Sensible measures | Sensible measures | measurement-geometry | Y6.MEA.ME.P2 | untimed. `sense:about` P "About how heavy is a full 1 litre bottle of milk?" → 1 kg (slips 10 times out and wrong unit: 100 g, 10 kg, 1 g), a bank of 16 or more clear everyday things children know (heavy, long, tall, how much it holds); `sense:unit` P "Which unit is best for the length of a classroom?" → metres |
| triangle-types | angles-y6 | Kinds of triangle | Kinds of triangle | measurement-geometry | Y6.GEO.SH.P1 | untimed. `tritype:name` P picture (figure `triangle` with `equal`, or `shape` `scalene`/`right-triangle`) + words "All 3 sides are the same. Which triangle is it?" → equilateral / isosceles / scalene / right-angled; `tritype:sides` T "How many equal sides does an isosceles triangle have?" (0, 2, 3; also equal angles) |
| inside-angles | triangle-types | Angles inside a shape | Angles inside | measurement-geometry | Y6.GEO.SH.P2 | untimed. `inang:tri` T slow figure `triangle`, "A triangle has angles of 90° and 60°. The third angle is ?°"; `inang:quad` T slow "Three angles of a 4-sided shape are 90°, 90° and 100°. The last one is ?°" (multiples of 10) |

### Card `gapStats` (stage `data-chance`; all untimed; every one has a picture)

| id | year | after | Label | tiny | tags | Types |
|---|---|---|---|---|---|---|
| tally-y1 | 1 | oclock | Tally marks | Tally marks | Y1.STA.DK.P2 | `tally:read` T figure `tally` 3 to 20 "How many does the tally show?"; `tally:group` T "How many bundles of five?" (0 left over or some) |
| picture-graph | 1 | tally-y1 | Picture graphs | Picture graphs | Y1.STA.ID.P1, Y1.STA.ID.P2 | figure `graph` `pictogram` each 1, 3 rows of up to 6, labels like Dogs, Cats, Fish. `pgraph:count` T "How many children chose dogs?"; `pgraph:most` P most or fewest, 4 rows (needs 4 names as choices) |
| picture-more | 2 | shape-names-y2 | How many more on a graph? | How many more? | Y2.STA.ID.P1, Y2.STA.ID.P2 | `pmore:more` T "How many more children chose dogs than fish?"; `pmore:total` T slow "How many children altogether?" (3 rows, total up to 15) |
| bar-read | 3 | time-past-to | Reading a bar graph | Bar graphs | Y3.STA.ID.P1, Y3.STA.ID.P2 | figure `graph` `bar` step 2. `barread:value` T (some between the lines, odd numbers); `barread:which` P "Which fruit did 8 children choose?" 4 bars |
| dot-plot | 4 | graphs | Dot plots | Dot plots | Y4.STA.ID.P1, Y4.STA.ID.P4 | figure `dots`. `dotplot:count` T "How many children have 2 pets?"; `dotplot:most` T "What number of pets is the most common?"; `dotplot:total` T "How many children were asked?" up to 12 |
| two-bars | 5 | nets | Bar graphs with two groups | Two-group bars | Y5.STA.ID.P2, Y5.STA.ID.P3 | figure `bars2` step 2, 2 or 3 labels, names Year 5 and Year 6 (the words say "plain bars" and "striped bars" too). `twobar:read` T "How many Year 5 pupils chose tag?"; `twobar:more` T slow "How many more Year 6 than Year 5 pupils chose ball?" |
| group-table | 5 | chance-words | Tables with groups | Grouped tables | Y5.STA.ID.P1 | figure `graph` `table`, rows "0 to 9", "10 to 19", "20 to 29", "30 to 39". `grptab:count` T "How many plants are 10 to 19 cm tall?"; `grptab:row` P "A plant is 23 cm tall. Which row does it go in?" |
| line-graph | 6 | mean-range-y6 | Line graphs | Line graphs | Y6.STA.ID.P1, Y6.STA.ID.P3 | figure `linegraph`. `linegr:read` T "What was the temperature at 12 pm?" (on a gridline); `linegr:when` P "When was it hottest?" or coldest, the four or more times as choices; `linegr:change` T slow "How much did it go up from 10 am to 12 pm?" |

### Card `gapShape` (stage `measurement-geometry`; all untimed; every one has a picture)

| id | year | after | Label | tiny | tags | Types |
|---|---|---|---|---|---|---|
| where-is | 1 | shapes-2d-3d | Above, below and between | Above and below | Y1.GEO.PW.P2, Y1.GEO.PW.P3 | figure `places`. Four choices from the three things plus one not in the picture. `whereis:up` P "What is above the box?" / below; `whereis:between` P across: "What is between the dog and the fish?" |
| compare-length | 1 | where-is | Longer, shorter, taller | Longer, shorter | Y1.MEA.ME.P2 | figure `compare`, 4 things, choices A to D. `cmplen:pencil` P longest / shortest; `cmplen:tower` P tallest / shortest. Sizes differ by 2 or more from the answer |
| turn-size | 2 | picture-more | Half and quarter turns | Half, quarter turns | Y2.MEA.ME.P5 | figure `arrow-turn`. `turnsz:right` P "The arrow turned to the right. How far did it turn?" quarter turn / half turn / three-quarter turn / full turn; `turnsz:left` P the same turning left |
| map-grid | 3 | turns-lr | Finding places on a map | Places on a map | Y3.GEO.PW.P2, Y4.GEO.PW.P1 | figure `map` size 4. `mapgr:what` P "What is at B2?" → "🌳 tree"; `mapgr:where` P "Where is the 🏠 house?" → C1 (slip: 1C is not a choice; use swapped letter and number, one square out) |
| area-rect | 4 | symmetry | Area of a rectangle | Area of a rectangle | Y4.MEA.ME.P6 | figure `rectangle`. `arearec:find` T "A rectangle is 5 cm long and 3 cm wide. The area is ? cm²" (times facts to 10 × 10; slip: perimeter); `arearec:side` T slow "The area is 15 cm². One side is 5 cm. The other side is ? cm" |
| flip-slide-turn | 4 | area-rect | Flip, slide or turn? | Flip, slide or turn | Y4.GEO.SR.P2, Y5.GEO.SR.P2 | figure `moved`. `flipst:name` P "How did the shape move?" flip (reflection) / slide (translation) / turn (rotation) / it got bigger; `flipst:word` P the maths word for it: "A flip is called a …" reflection / translation / rotation / enlargement, with the same picture |
| line-pairs | 5 | compass-4 | Parallel and perpendicular lines | Pairs of lines | Y5.GEO.SH.P2 | figure `line-pairs`. `linepr:name` P one pair, "Which word fits these two lines?" parallel / perpendicular / horizontal / vertical (tilt never within 15° of flat or upright, so only one is right); `linepr:which` P four boxes A to D "Which two lines are parallel?" or perpendicular |
| nets | 5 | line-pairs | What does this fold into? | Nets | Y5.GEO.SR.P1 | figure `net`. `nets:which` P "Which shape does this fold into?" cube / cuboid / triangular prism / square pyramid / cylinder; `nets:faces` T "How many flat shapes make this net?" (6, 6, 5, 5, 3) |

All tags start with `MS.`.

## 3. What it does to pupils

31 more skills on the ladder, slotted in by year. Nothing moves, no question type goes, no skill anyone has done changes. A pupil whose
place is past where a new skill goes in gets it as passed over: a short quick check (4 questions), then review. Everyone's "x of N"
grows by up to 31.

## 4. How it is built

Four card files (`shared/maths/skillPacks/gap*.ts`), each with its own checks (`shared/maths/gaps/<name>.oracle.ts`, `.picks.ts`) and its own
Help me file (`shared/maths/help/gap*.ts`). New pictures: `GapFigure` in `shared/maths/figure.ts`, drawn by `src/maths/GapFigures.tsx`.

## 5. Built (23 Dec 2026 NZ)

All 31, 68 question types: `gapNumber.ts` (21), `gapMeasure.ts` (13), `gapStats.ts` (18), `gapShape.ts` (16). Key prefixes: pvany, cmpany, tenany, rndany,
mentany, million, estany, colstep, tim2d, dec3, decst, mony6, sense, tritype, inang, tally, pgraph, pmore, barread, dotplot, twobar, grptab,
linegr, whereis, cmplen, turnsz, mapgr, arearec, flipst, linepr, nets. Year tags: `20261223185112_maths_content_year_gaps.sql`. What's new: `ladder-gaps-2026-12-23`.

Changed from the plan: "smallest" uses four 7-digit numbers (a shorter one was always the answer); picture graphs use one 🙂 per child; a cube's net never
offers "cuboid" as a wrong choice; right angles are not counted in `tritype:sides`.
