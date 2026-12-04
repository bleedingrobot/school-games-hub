# Years 1-3 questions: child-friendly and accessible review (4 Dec 2026 NZ)

For Claude. James asked for every Year 1-3 ladder question to be checked for 5-7 year olds: words, pictures, easy to use
on iPads and phones, Hear it, contrast and colour. Read from `npm run ladder:sheet` (all 43 Year 1-3 skills, 3 rolls each)
and the ladder-cards preview at 1024x768 and 390x844. The older untagged early skills (facts to 5/10/20, doubles, ten and,
skip counting, ×2 ×5 ×10) were read too: plain sums with ten-frame pictures, nothing to fix.

Scores: 5 = fine for a 6 year old, 3 = works but hard to read or use, 1 = blocks some pupils. After = with this PR.

## Problems found and fixed

| # | Problem | Where | Fix |
|---|---|---|---|
| 1 | Words in the question line drawn at 0.42em: **9px on phones** ("Birds now", "This shape is called", "Quarter past 8 is") | every question with words | `.question__word` / `.question__unit` never below 18px |
| 2 | "Biggest = ?", "Odd = ?", "True = ?", "eighteen = ?", "Fraction shaded = ?": maths notation for a word label | compare, odd/even, say numbers, fractions, te reo, story sums, sharing | shown as "The biggest is ?", "eighteen is ?", "Birds now: ?", "Share 12 between 4. Each gets ?", "How many 5s in 20? ?" (`friendlyParts`, display only: marking, Help me and Hear it unchanged) |
| 3 | Colour patterns told only by colour (red and green both offered): colour-blind pupils can't see them | `rep1:*`, `rep2:*` | every colour is its own shape too: 🟥 red square, 🔷 blue diamond, 💚 green heart, ⭐ yellow star, 🟣 purple circle |
| 4 | Year 2 patterns written as words ("yellow blue blue yellow …", tiny and wrapping) or letters ("C C A") | `rep2:*` | animals and coloured shapes instead |
| 5 | Four-picture choices wrapped onto two lines on phones ("■ ■ ★ / ■") | `rep2:unit` | choice size counts pictures, not letters |
| 6 | Help me for "Which part repeats?" said "where does the first item come up again?", wrong when it repeats straight away (🐟 🐟 🐱) | `rep2:unit` help | new card: say each choice over and over; does it make the whole pattern? |
| 7 | "? = 13" under the prompt "Which one is true?" | `miss3:true` | prompt "Which one makes 13?" |
| 8 | "Quarter past 2 is 2: ?" with nothing saying it's a digital time | `clk2:say` | prompt "On a digital clock" |

Keys, answers and marking are unchanged (rewording only), so pupils' mastery stays; the ladder guard shows no change.

## Scores by skill (before → after)

| Skill | Words | Pictures | Use | Access | Note |
|---|---|---|---|---|---|
| before-after-20, count-on-back-100, teens-add, add-three, add-tens-ones, numbers-120 | 5 | 5 | 5 | 5 | plain sums, track/ten-frame help pictures |
| pattern-repeat | 5 | 4 | 5 | 2 → 5 | #3 |
| days-week, months-seasons, time-units-y2, time-facts | 5 | 4 | 5 | 5 | words only; Hear it reads them |
| ordinals | 4 | 5 | 5 | 3 → 5 | "The 2nd is" was 9px (#1) |
| shapes-2d-3d, shape-names-y2 | 4 → 5 | 5 | 5 | 3 → 5 | #1; "square-based pyramid" wraps but fits |
| oclock, clock-quarters | 4 → 5 | 5 | 5 | 3 → 5 | #1, #8 |
| te-reo-20, say-numbers | 3 → 5 | 4 | 5 | 3 → 5 | #2 |
| equal-groups-20 | 3 → 5 | 5 | 5 | 3 → 5 | #2 |
| compare-120, compare-1000, odd-even-120, odd-even-1000 | 3 → 5 | 4 | 5 | 3 → 5 | #2 |
| missing-20, missing-y3 | 4 → 5 | 4 | 5 | 5 | #7 |
| story-20 | 4 → 5 | 4 | 5 | 3 → 5 | #1, #2 |
| repeat-pattern | 2 → 5 | 2 → 5 | 3 → 5 | 2 → 5 | #3-#6 |
| coins-notes | 5 | 5 | 5 | 5 | real NZ coins (PR #1195) |
| name-fractions, fraction-compare-small, half-quarter-of, fraction-names, count-fractions, fraction-half-whole | 4 → 5 | 5 | 5 | 3 → 5 | #1, #2 |
| place-1000, count-10-100, facts-hundreds, add-sub-1000, count-back-y3, pattern-y3, estimate-y3 | 5 | 4 | 5 | 5 | plain sums |
| area-squares | 5 | 5 | 5 | 4 → 5 | #1 |
| units-y3 | 4 | 4 | 5 | 5 | choices show m, cm, kg …: kept, they are the symbols Year 3 learns; Help me explains them |

## Left as they are (and why)

- O'clock questions also say where the hands point in words: helps pupils who can't see the picture well.
- "Millennium" (time-facts) is in the Year 3 curriculum item James picked.
- "2 quarters = 1/?" reads aloud as "1 over what": the sayAloud wording was settled in PR #1207.
