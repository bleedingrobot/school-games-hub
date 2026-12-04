# Years 4-6 questions: wording, Hear it, Help me and access review (5 Dec 2026 NZ)

For Claude. James asked for every Year 4, 5 and 6 ladder question type to be checked the way the Years 1-3 review was
(PRs #1204-#1210): words for 8-11 year olds, Hear it, Help me steps and Show me, pictures and classroom materials, and
access on phones and iPads. All 51 skills (134 question types) were read from a question sheet (2 rolls each with the
spoken line, choices read aloud and every Help me card), 25 rolls each were checked by script for Show me answers and
grammar, and every type was screenshotted at 358 px wide (a phone) with a script flagging cut-off buttons, two-line
questions and small text.

Scores: 5 = fine for a 9 year old, 3 = works but hard to read or use, 1 = blocks some pupils. After = with this PR.
Pictures are scored for the question and its Help me; a 3 there is where a classroom material would help (see the
materials page; James picks which to build).

## Problems found and fixed

| # | Problem | Where | Fix |
|---|---|---|---|
| 1 | Big-number choices cut off on phones and written without spaces ("231000", "1221000") | count-big, mental-big, missing-big, round-huge, thousandths, metric-y6 | choices written like the question (231 000), sized by length, never broken over two lines (`choiceShown`, `question__choices--nums`) |
| 2 | Six-digit choice labels broke over two lines ("637 / 630") | compare-big | same |
| 3 | Money choices "10.3", Show me "The answer is 2.1" | money-y5 (and Year 7-8 change, cash rounding) | 10.30 / "The answer is 2.10" |
| 4 | Hear it read money as "3 point 5 dollars" | money-y5 | "3 dollars 50" (spoken uses $3.50, sayAloud says it) |
| 5 | Hear it said "5 o'clock pm", "6 50 pm to 7 o'clock pm" | time-24, elapsed | "5 pm", "6 50 pm to 7 pm" ("oh 5" for :05) |
| 6 | Sign choices (< > ≤ ≥ =) were not read at all | true-false-y6 | read as "less than", "greater than or equal to" … |
| 7 | Word labels as maths: "Range = ?", "Mean = ?", "Area = ? cm²", "Volume = ? cm³", "Opposite angle = ?°", "Chance of blue = ?", "Double 150 = ?", "10 less than 5532 = ?", "Round 848 383 to the nearest hundred thousand = ?" | mean-range-y6, area-y6, angles-y6, spinner, double-half-big, count-4digit, count-big, round-huge | sentences: "The range is ?", "The area is ? cm²", "The chance of blue is ?", "Double 150 is ?", "848 383 rounded to the nearest hundred thousand is ?" (`friendlyParts`, display only) |
| 8 | "Rectangle 9 centimetres by 4 centimetres perimeter = ? centimetres", wrapped and run together | perimeter | prompt "A rectangle 9 cm by 4 cm", then "The perimeter is ? cm" |
| 9 | "Quarter to 3 is 2: ?" with nothing saying it's a digital time | time-past-to | prompt "On a digital clock" (as Year 2 in #1208) |
| 10 | "Which one is true?" over "? = 15" | open-sentences | "Which one makes 15?" (as Year 1-3 #7) |
| 11 | "Start at (2, 4) Move 6 up Now at (2, ?)" ran on | coordinates | full stops between the sentences |
| 12 | "1 tenths", "1 hundreds", "1 thousands" in Help me; "1 centimetres", "A equilateral triangle" read aloud | tenths-compare, place-10000, place-million, missing-big, add-hundredths, area-y6, perimeter | singular for one (help `tidy`), "An equilateral" |
| 13 | Help for biggest/smallest big numbers said "Look at their tens" (wrong: compare from the left) | compare-big (and Year 3 compare-1000) | "Compare them digit by digit from the left" |
| 14 | Angle Show me "180° is exactly 180°" said nothing; step "Is 90° smaller than a square corner (90°)?" | angle-types | "exactly a straight line (180°)"; "smaller than, the same as, or bigger than" |
| 15 | Elapsed help step "6:50 up to 7:00." (not a sentence), Show me said it twice | elapsed | "Count up from 6:50 to 7:00."; one line |
| 16 | Show me "so the answer is 9/10. The answer is 9/10." | fraction-add-y6 | "so it is 9/10." |
| 17 | Chance help titled "A chance of 0.9 means ?" (the question again) | chance-words | "Find it on the line" |
| 18 | Chance line words 13 px and crowded on phones ("impossible unlikely") | chance-words | 16 px words, more room between rows |
| 19 | Place value heading "10 000s" broke as "10 / 000s" | place-million | stays on one line |
| 20 | "Say the places from the right: … ten thousands, hundred thousands" for a 4-digit number | place-10000 | only the places the number has |

Keys, answers and marking are unchanged (wording and display only), so pupils' mastery stays; the ladder guard shows no
change. The y4-y6 oracles read the perimeter shape from the prompt now, and the coordinate one allows the full stops.

## Scores by skill (before → after)

| Skill | Words | Pictures | Help me | Access | Note |
|---|---|---|---|---|---|
| times-0-1, count-25-50, pattern-times, pattern-next | 5 | 5 | 5 | 5 | track pictures, hundreds board help |
| double-half-big | 4 → 5 | 3 | 5 | 5 | #7; Base 10 to thousands would help (M1) |
| money-y4 | 5 | 5 | 5 | 5 | real NZ money |
| place-10000 | 5 | 4 | 4 → 5 | 5 | #12, #20; M1 |
| compare-10000 | 5 | 4 | 5 | 5 | already "The biggest is ?" (#1208) |
| count-4digit | 4 → 5 | 3 | 5 | 5 | #7; M1 |
| open-sentences | 3 → 5 | 4 | 5 | 5 | #10 |
| fraction-compare-same | 5 | 5 | 5 | 5 | fraction wall (#1210) |
| fraction-add-same | 5 | 3 | 5 | 5 | no picture: fraction wall for adding (M4) |
| time-days-weeks | 5 | 3 | 5 | 5 | month calendar would help (M11) |
| metric-mixed, metric-mm-km, metric-y6 | 5 | 4 | 5 | 4 → 5 | unit ladder; #1; measuring tools (M10) |
| turns-degrees, angle-types | 5 | 4 | 3 → 5 | 5 | #14; protractor (M7) |
| polygon-sides | 5 | 3 | 5 | 5 | "has ? sides" with no shape: numbered sides (M12) |
| times-2by1 | 5 | 5 | 5 | 5 | split box |
| tenths-compare | 5 | 3 | 4 → 5 | 5 | #12; decimal squares (M3) |
| place-million | 5 | 4 | 4 → 5 | 4 → 5 | #12, #19; counters chart (M2) |
| compare-big | 5 | 4 | 2 → 5 | 2 → 5 | #2, #13 |
| count-big, mental-big, missing-big | 4 → 5 | 3 | 4 → 5 | 1 → 5 | #1, #7, #12; M1/M2 |
| round-huge | 3 → 5 | 3 | 5 | 1 → 5 | #1, #7; rounding line (M5) |
| remainders | 5 | 5 | 5 | 5 | array; "r" is read "remainder" |
| count-zero | 5 | 5 | 5 | 5 | number line, thermometer |
| time-y6 | 5 | 3 | 5 | 5 | time line (M6) |
| time-24 | 5 | 5 | 5 | 4 → 5 | #5; choices stay on one line |
| elapsed | 5 | 4 | 3 → 5 | 4 → 5 | #5, #15; M6 |
| perimeter | 2 → 5 | 5 | 5 | 3 → 5 | #8, #12 |
| compass-4 | 5 | 5 | 5 | 5 | |
| clock-read, clock-minute | 5 | 5 | 5 | 5 | clock pictures |
| time-past-to | 3 → 5 | 4 | 5 | 5 | #9 |
| add-hundredths | 5 | 3 | 4 → 5 | 5 | #12; decimal squares (M3) |
| money-y5 | 5 | 5 | 4 → 5 | 2 → 5 | #3, #4 |
| thousandths | 5 | 4 | 5 | 2 → 5 | #1; chart slide (M2 / M13) |
| decimal-order | 5 | 3 | 5 | 5 | M3 |
| fraction-add-y6 | 5 | 4 | 4 → 5 | 5 | #16; M4 |
| mixed-improper | 5 | 5 | 5 | 5 | circles |
| area-y6 | 3 → 5 | 4 | 5 | 4 → 5 | #7, #12; cube layers (M8) |
| angles-y6 | 4 → 5 | 4 | 5 | 5 | #7; M7 |
| coordinates | 4 → 5 | 5 | 5 | 5 | #11 |
| chance-words | 5 | 4 | 4 → 5 | 2 → 5 | #17, #18 |
| spinner | 4 → 5 | 5 | 5 | 5 | #7; colours are also counted in words |
| mean-range-y6 | 3 → 5 | 4 | 5 | 5 | #7; levelling towers (M9) |
| pattern-decimal | 5 | 3 | 5 | 5 | no picture: decimal squares or a decimal line (M3) |
| true-false-y6 | 5 | 5 | 5 | 3 → 5 | #6 |

## Materials M1-M13 (built 5 Dec 2026 NZ)

James: "Do all thirteen". Rules in `shared/maths/help/materials456.ts`, drawings in `src/maths/MaterialPicture.tsx`,
guard lines in the MATERIALS list in `shared/maths/help/help.test.ts`.

- M1 Base 10 to thousands: cnt4 (own card, one block added or crossed out), open4:sub (own card, blocks crossed out),
  pv4:make and other 4-digit "a + b + c = ?", doubling/halving 100-999.
- M2 place value counters: cnt5 (own card, one 10 000 / 100 000 counter in or out).
- M3 decimal squares: tc4 (tenths strips), hund5 (hundred squares).
- M4 fraction wall: fa4, fa6 (a third strip for the changed bottom).
- M5 rounding line: huge, cash5:near (own card "Which end is it nearer?").
- M6 time line: elap, pt4:to (jump to the o'clock, then on).
- M7 protractor: ang5 (half or whole protractor), ang6:line (known angle and '?' to 180°). Turns keep the clock-hand card.
- M8 cube layers: area6:box (own card). M9 levelling towers: mr6:mean (own card).
- M10 measuring tools: mix4, mmkm5, m6 (metre stick for m/cm, ruler for cm/mm, jug, scales).
- M11 month calendar: days4:weeks. M12 numbered sides: poly4:sides. M13 place value slide: thou (× and ÷ 1000).

## Left as they are (and why)

- Units in the question line are words ("2 kilograms 700 grams"): James's rule (26 Nov 2026).
- Help me read-aloud buttons stay Years 1-3 (`HELP_READ_UP_TO`); Hear it reads every Year 4-6 question and its choices.
- "52 ÷ 5 = 10 r ?": "r" is Year 6 notation; Hear it says "remainder".
- Long sentences (rounding, clock hands) take two lines on phones; they stay readable at full size.
