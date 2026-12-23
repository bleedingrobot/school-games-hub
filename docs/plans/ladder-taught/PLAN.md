# Sums only use what has been taught, and more Year 8 skills: plan (24 Dec 2026 NZ)

For Claude. Process: docs/game-guide/ladder-skills.md. **James picks each one himself. Build nothing until he has said yes to it.**

## 1. What James asked

Item 9 of the second hub review's top ten (he picked "All ten, in order"): three skills use times tables before the table is taught,
a few more from the same review need his say, and Year 8 has 8 skills against Year 7's 27.

## 2. Changes to skills already on the ladder

| # | Pick id | Change | Now and new | Answer | Why |
|---|---|---|---|---|---|
| 1 | `story-tables` | Year 3 story sums: only 2s, 5s and 10s | Now: Mia has 8 trays with 9 muffins on each → 72; New: Mia has 5 trays with 9 muffins on each → 45; New: 40 kids sit in 10 equal rows → 4 | Type | Today it can ask any table up to 10 × 10. It comes before ×3 is taught. |
| 2 | `missing-20-share` | Year 2 missing numbers: no ÷ until the 2s are taught | Now: 20 ÷ ? = 2 → 10; New: half of ? is 6 → 12; New: 5 + 5 + 5 = ? × 5 → 3 | Type | It comes 13 skills before the ×2 table. |
| 3 | `missing-y3-times` | Year 3 missing numbers: only 2s, 5s and 10s | Now: ? × 4 = 28 → 7; New: ? × 5 = 35 → 7; New: 10 × ? = 60 → 6 | Type | It comes before ×3 and ×4 are taught. |
| 4 | `half-words` | Early halves say “Half of 6”, not 6 ÷ 2 | Now: 6 ÷ 2 = ? → 3; New: Half of 6 = ? → 3 | Type | The ÷ sign first shows with the ×2 table. |
| 5 | `triple-starts` | The “times 3” pattern starts from more numbers | Now: always 1, 3, 9, ? → 27; New: 2, 6, 18, ? → 54; New: 4, 12, 36, ? → 108 | Type | Today every pupil gets the same question. |
| 6 | `area-side` | Missing side of a rectangle moves from Year 4 to Year 5 | The area is 42 cm². One side is 7 cm. The other side is ? → 6 | Type | Year 4 keeps finding the area with a picture. Nobody loses a tick. |
| 7 | `hcf-friendly` | Highest common factor: friendlier numbers | Now: HCF of 38 and 52 → 2; New: HCF of 24 and 36 → 12; New: HCF of 45 and 60 → 15 | Type | Leaves out 38, 51, 52, 57 and others that need tables past ×12. |

Where: `sty3:times`, `sty3:share` (skillPacks/patNumber.ts), `miss2:div` (y2Number.ts), `miss3:times` (y3Number.ts), `half:n` in
`dbl-half-10` and `dbl-half-20`, `pat4:triple`, `arearec:side`, `hcf:of`. Keys keep their meaning, so ticks stay, except
`arearec:side`, which moves skill.

## 3. New Year 8 skills

| # | id | Skill | Examples | Answer | Note |
|---|---|---|---|---|---|
| 1 | `expand-y8` | Brackets in algebra | 3(x + 4) = 3x + ? → 12; 5x − 35 = 5(x − ?) → 7 | Type |  |
| 2 | `area-shapes-y8` | Area of parallelograms and trapeziums | Parallelogram: base 9 cm, height 4 cm → 36 cm²; Trapezium: sides 4 cm and 6 cm, height 3 cm → 15 cm² | Type | With a small picture. |
| 3 | `prism-volume` | Volume of a prism | End 12 cm², length 5 cm → 60 cm³; Triangle end: base 4 cm, height 3 cm. Length 10 cm → 60 cm³ | Type, 12 s | With a small picture. |
| 4 | `decimal-times` | A decimal times a decimal | 0.3 × 0.4 → 0.12; 0.6 × 0.2 → 0.12; 1.2 × 0.3 → 0.36 | Type |  |
| 5 | `fraction-divide-y8` | A fraction divided by a fraction | ¾ ÷ ¼ → 3; ½ ÷ ⅙ → 3; ⅘ ÷ ⅕ → 4 | Type | Whole-number answers only. |
| 6 | `fdp-y8` | Eighths and thirds as decimals and percentages | ⅜ as a decimal → 0.375; ⅛ as a percentage → 12.5%; ⅔ is about ?% → 67% | Tap |  |
| 7 | `percent-more-y8` | What percentage more or less? | $50 goes up to $60. Up by ?% → 20%; $40 goes down to $30. Down by ?% → 25% | Type, 12 s |  |
| 8 | `rates-y8` | Rates: speed and price for one | 180 km in 3 hours → ? km each hour → 60; 4 kg costs $12 → $? for 1 kg → 3; 5 L in 2 minutes. In 6 minutes → 15 L | Type, 12 s | Not timed if the sentence is long. |
| 9 | `scale-y8` | Ratio as a fraction, and scale | Red : blue is 2 : 3. What fraction is red? → ⅖; Plan 1 cm = 5 m. 4 cm on the plan is ? m → 20 | Type or tap |  |
| 10 | `roots-between` | Square roots between two numbers | √50 is between 7 and ? → 8; √30 is between ? and 6 → 5 | Type |  |
| 11 | `crossing-angles` | Angles where lines cross | Two lines cross. One angle is 70°. The opposite one → 70°; The one next to it → 110° | Type | With a picture. |
| 12 | `four-quadrants` | Points on a grid with negatives | Which point is at (−3, 2)? → B; What is the x number of point A? → −2 | Tap | With a picture. Year 6 has the same with positive numbers. |
| 13 | `mean-back` | Working back from the mean | The mean of 4 numbers is 6. Their total → 24; The mean of 3, 5 and ? is 5 → 7 | Type, 12 s |  |
| 14 | `two-events` | Chance of two things | Flip two coins. Chance of two heads → ¼; Roll two dice. How many different results? → 36 | Tap or type |  |

All are `year: 8`, after today's Year 8 skills, off for a class until its teacher switches them on (Teacher > Maths > Year 7–8).

## 4. James's choices

Picks page: https://claude.ai/artifact/Cc2yYd5dHJoZQmaP4LoggT (slug `5df8c638-4277-4dcf-b2b7-ef03010e1bac`, picks in its `picks` collection)

He answered on 24 Dec 2026 (6:11am NZ):

- **Changes:** yes to all 7. For `area-side` that is his OK for the guard's KEYS GONE line.
- **New skills, yes:** expand-y8, area-shapes-y8, prism-volume, decimal-times, crossing-angles, four-quadrants, mean-back, two-events;
  fdp-y8 ("Yes but multichoice"); rates-y8 ("Yes but tidy easy numbers").
- **No:** fraction-divide-y8, percent-more-y8, scale-y8, roots-between. Don't offer these again.
