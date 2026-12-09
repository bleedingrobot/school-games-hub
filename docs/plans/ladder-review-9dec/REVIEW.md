# Ladder questions + Help me review (9 Dec 2026 NZ)

For Claude. James asked for a high-quality review of every ladder question type and its Help me: best order when there
are several cards, question and help pictures that match, kid friendly everywhere. Builds on the Years 1-3 (#1208),
4-6 (#1211/#1212), 7-8 (#1215/#1216), Help me (#1204), materials (#1210), time pictures (#1201) and beside-the-ladder
(#1262) reviews. Before/after page: https://claude.ai/artifact/LsXe1WoSGf66q81qbcDiFc (files in project files
ladder-review-9dec/).

How it was done (repeat it this way):
1. `npm run ladder:sheet` per year band (core facts, 1-3, 4-6, 7-8). The sheet now prints `[drawn: kind]` for each card's
   material, so reviewers don't flag "no picture" where the card draws one (most of the false alarms last time).
2. One reader per band against a brief: card order, giveaways before Show me, picture fit, words, maths, grammar, speech.
3. `LADDER_SHOTS=all npm run ladder:shots` (920 types at 360 px), cropped into 2-up montages, looked at by 4 readers for
   picture mismatches. This found what the text could not: the calendar drawn with the 1st on Monday when the question said
   the 3rd was, 19 ÷ 2 drawn with 18 dots, compass/season/sieve/factor-tree pictures showing the answer, m² steps that
   didn't match the grid, scales and jug pictures at amounts the question never had, cubes too small to count.
4. Fixes by band, then every changed card re-read (sheets diffed) and all 920 screens shot again (0 overflow).

Order rules added on top of "picture first, other strategies, skip counting last":
- Doubling-family questions lead with doubling (2 rows: Double it; 4 rows: double, then double again; 3 rows: add the rows).
- ÷ with answer 10 leads with the times fact, never "halve three times".
- Near doubles: "start from double 5" for 6-7, "start from double 10" only for 8-9.
- 1 more / 1 less: say the next/previous number, not a count-on card twice.
- Hundreds facts (300 + 400): "Think in hundreds" before the board walk.
- Take-away / "Taking away 0" cards before the frames card when they fit.
- LCM of numbers with nothing in common: multiply first. Mean: make the towers fair first.
- Unit conversions with whole amounts: "lots of the small unit" before the unit ladder.
- Negative-answer equations: undo/number line before the balance.
- Fraction × fraction: "part of a part" bars before the rule.
- Never work out every wrong choice in the steps ("..., not 15. Which choice is left?"): that goes in Show me.

Kept on purpose: "Find the middle" for between questions (James, 5 Dec); `47 dollars 60` speech; algebra read as "3 x".
Not done: day-of-week strips (day1, cal3:next) still draw the arrow onto the answer day; prime "Test the choices" card still
rules out choices one by one; compass:turn keeps its end label (it is given in the question).
