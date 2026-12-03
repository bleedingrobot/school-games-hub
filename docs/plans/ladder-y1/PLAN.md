# Year 1 ladder skills: plan (4 Dec 2026 NZ)

For Claude. Process: docs/game-guide/ladder-skills.md. **James picks each skill himself. Build nothing until he has said yes
to it and says go.**

## 1. What James asked

"Can you start a year 3 review, draw on curriculum project with fire cirricium information, be aware of the new adding ladder
skills process" then "Do year 1 and two as well, separate threads in parall?" (3 Dec 2026). Source: the NZC Years 0-1
teaching sequence (October 2025) as extracted in maths-alignment-tool `data/curriculum/teaching-sequence/year-0-1.md`
(ids `MS.6M.*` and `MS.Y1.*`). Year 2 and Year 3 run in their own threads; Year 4 is being built (PR #1172).

## 2. Already covered

Year 1 is mostly covered already, but much of it **beside** the ladder (`inAuto: false`: junior games and a teacher's focus
only, never auto practice for older pupils), plus the Foundational games.

| Curriculum line | Covered by |
|---|---|
| Facts to 5 and to 10, missing numbers (OP.P1, P5) | `facts-5`, `facts-10` (ladder); `parts-5`, `parts-10` (beside: Pipi's Hidden Shells) |
| Doubles and halves to 10 (OP.P2) | `dbl-half-10` (ladder); Penguin Pairs |
| Adding ten to a one-digit number (OP.P6) | `ten-and` (ladder); Tūī's Ten Tree |
| Facts within 20, joining and separating (OP.P4, P5) | `facts-20` (ladder, Year 2 row); Weka's Stepping Stones (making ten) |
| Counting in 2s and 10s, forwards and back (NS.P9) | `skip-10`, `skip-2` (ladder, up, next and back); `skip-from` (beside); Hop's Glow-worm Pond |
| Subitising, parts in a bigger group (NS.P6) | Quick looks (7 stages) |
| Counting collections to 20, by pairs (NS.P7, P8) | `count-out-10`, `count-out-20`, `count-on` (beside: Robin's Berry Basket) |
| Reading numbers to 100 with base 10 (NS.P1) | `bundles-50` (beside: Lizard's Bundles) |
| Partly labelled number line (NS.P5) | `number-line-100` (beside: Pigeon's Number Line) |
| Open number sentences, true or false (ALG.ER.P1, P2) | `balance-10`, `true-false` (beside: Parrot's See-saw) |
| Pairs to 10 | Beanstalk |

## 3. Proposed skills (James picks each one)

Every example is made with the numbers the build would use. All one typed number or one tap of four, about 8 s, read aloud
by Bella. None needs a long method. Agreed with the Year 2 thread so the two lists don't double up (see the end of this section).

| # | id | Skill | Example questions → answers | Tap or type | Goes after | Picture / Help me | Curriculum |
|---|---|---|---|---|---|---|---|
| 1 | `before-after-20` | The number before and after (to 20) | What comes after 13? → 14; what comes before 20? → 19; 11, 12, ?, 14 → 13 | type | `facts-5` | Help me: a 0-20 number track | OP.P3, 6M OP.P2 |
| 2 | `pattern-repeat` | Repeating patterns of three | red, blue, green, red, blue, ? → green; 🐱 🐶 🐟 🐱 ? 🐟 → 🐶; ▲ ● ■ ▲ ● ■ ▲ ? → ● | tap | `before-after-20` | Coloured shapes or animals in a row | ALG.ER.P3, P4 |
| 3 | `days-week` | Days of the week | The day after Tuesday? → Wednesday; the day before Monday? → Sunday; today is Friday, tomorrow is? → Saturday | tap | `pattern-repeat` | Help me: the week as a strip | 6M ME.P3, ME.P7 |
| 4 | `ordinals` | First, second, third … tenth | What comes after 3rd? → 4th; who is 2nd: 🐱 🐶 🐟 (from the left) → 🐶; 7th, 8th, ?, 10th → 9th | tap | `days-week` | Row of animals, 1st on the left | NS.P3, 6M ALG.ER.P2 |
| 5 | `teens-add` | Adding and taking away in the teens, and zero | 14 + 3 → 17; 18 − 5 → 13; 16 + 0 → 16; 9 − 9 → 0 | type | `ten-and` | Help me: a full ten-frame and ones | OP.P4, OP.K1 |
| 6 | `count-on-back-100` | Counting on and back in ones to 100 | 47, 48, 49, ? → 50; 63, 62, 61, ? → 60; the number before 40 → 39 | type | `teens-add` | Help me: a row of the 100 square | NS.P2 |
| 7 | `te-reo-30` | Numbers in te reo to 30 | rua tekau mā toru → 23 (type); 15 is? → tekau mā rima (tap); toru tekau → 30 | type / tap | `count-on-back-100` | Help me: tekau = 10, mā = and | NS.P4, NS.K5 |
| 8 | `oclock` | O'clock times | Clock picture: tap 3 o'clock; 4 o'clock on a digital clock? → 4:00; one hour after 7 o'clock? → 8 o'clock | tap | `dbl-half-10` | Clock picture (the Year 5 clock, hours only) | ME.P5 |
| 9 | `equal-groups-20` | Equal groups and sharing to 20 | 3 groups of 2 → 6; 4 groups of 5 → 20; share 12 between 2 → 6; how many 2s in 10? → 5 | type | `skip-2` | Groups of dots | OP.P8, OP.K4-K6 |
| 10 | `shapes-2d-3d` | Naming 2D and 3D shapes | Tap the cylinder; how many sides on a triangle? → 3; a ball is shaped like a? → sphere (of cube, sphere, cylinder, cone) | tap / type | `ordinals` | Shape pictures (cylinder, sphere and cone are new figures) | GEO.SH.P1 |

Notes for James's choice:
- 5: `facts-20` only has single-digit pairs (both 1-10), so 14 + 3 and adding 0 aren't asked anywhere today.
- 6: Lizard's Bundles and Pigeon's Number Line cover numbers to 100 as pictures; this is the quick typed version.
- 7: Tūī already says teen numbers in te reo. Bella's te reo needs checking by ear before it goes live.
- 8: o'clock only; the Year 2 list starts at half past.
- 9: the lead-in to the ×2, ×5, ×10 tables (already on the ladder) and to Swamp Hen's Reed Rows.
- 10: names and sides only, not "Shape from a clue" (taken off 26 Nov). Year 2's shape skill takes the other shapes.
- **In the Year 2 list instead** (Year 1 also has them, at the easy end): story sums to 20, half and quarter of a set, NZ coins
  and notes, comparing numbers, units of time.

**Where they go, and what it does to pupils.** These are the lowest skills there will be, so every pupil already past them
(nearly everyone in Years 3-6) gets each as passed over, with a 3-question quick check, and everyone's "x of N" grows by the
number of yeses. James chooses one of:
- **On the ladder:** all the yeses go on the ladder with `inWarmUp: false`. Most pupils meet a short run of very easy quick
  checks once.
- **Beside the ladder** (`inAuto: false`, like the junior games' skills): no quick checks for older pupils; Years 1-2 meet
  them through a teacher's focus, Century Club and (later) the junior games.
- **Mix (recommended):** the number ones (1, 5, 6, 9) on the ladder; the word and picture ones (2, 3, 4, 7, 8, 10) beside it.

## 4. Not ladder material

- **Already a game (Foundational):** subitising (Quick looks), counting a set (Robin), number line (Pigeon), bundles (Lizard),
  equals sign (Parrot), parts of a number (Pipi).
- **A game of its own (pictures, moving things):** comparing lengths, heights and weights, positional language (above, behind,
  left), making shapes from smaller shapes, following a path on a map, reading a picture graph (could become a small junior
  game: "Which has the most?").
- **Not Games Hub (hands-on, data):** collecting data and tally charts, making picture graphs, measuring with objects.

## 5. James's choices

Picks page: https://claude.ai/artifact/T7rVkA5QYb5skt37Ms365a (copy of docs/plans/ladder-y4/picker.html, source `picker.html` here). Read with ArtifactData `list`,
collection `picks` (doc id = skill id, fields `choice`, `comment`); the placement choice is doc `_place`. Copy his answers here:
Picked 4 Dec 2026 6:38 am NZ:
- **Yes (all 10):** before-after-20, pattern-repeat, days-week, ordinals, teens-add, count-on-back-100, te-reo-30, oclock,
  equal-groups-20, shapes-2d-3d.
- **His comments:** `equal-groups-20` "With really good help"; `te-reo-30` "With really good help and numbers less than 20"
  (so build it as te reo to 20, with a Help me card for every type).
- **Maybe / No:** none.
- **Where they go:** all on the ladder (James, decision card, 4 Dec 2026 NZ). Every yes goes on the ladder with `inWarmUp: false`; tell him in the build PR how many quick checks older pupils get.

## 6. Built (4 Dec 2026 NZ)

All ten, on the ladder (`inWarmUp: false`). `te-reo-30` was built as **`te-reo-20`** (James: numbers less than 20).

| Card | Skills (after) | Key prefixes |
|---|---|---|
| `skillPacks/y1Number.ts` | before-after-20 (facts-5), teens-add (ten-and), count-on-back-100 (teens-add), te-reo-20 (count-on-back-100), equal-groups-20 (skip-2) | `ba1:` `teen1:` `cnt1:` `reo1:` `grp1:` |
| `skillPacks/y1Other.ts` | pattern-repeat (before-after-20), days-week (pattern-repeat), ordinals (days-week), shapes-2d-3d (ordinals), oclock (dbl-half-10) | `rep1:` `day1:` `ord1:` `shp1:` `oc1:` |

- Oracles and pick checks: `shared/maths/y1/`. Help me: `shared/maths/help/year1.ts` (te reo counts on fingers in te reo and
  never shows the numeral list; equal groups say how to count the groups or share onto plates). Ten-frame help for a teen
  number plus a few (14 + 3) now says "a full frame and some more" (`help/picture.ts`). Equal-groups pictures: ringed arrays
  (`pictures/rules.ts` `equalGroups`).
- Pictures: flat shapes use the existing `shape`/`circle` figures, o'clock the clock figure. Solids are words only (no solid
  figure kind yet; the Year 2 build may add one).
- Year-tag migration: `20261204064444_maths_content_year1.sql` (check widened to years 1-8). `LadderSkill.year` and
  `Y6Row.year` take 1; `Y6Row.stage` takes `early-facts`.
- Ladder guard: 10 NEW lines (119 to 136 skills sit above each one), so pupils past them get a 3-question quick check on each.
- What's new: `ladder-year1-2026-12-04`.
