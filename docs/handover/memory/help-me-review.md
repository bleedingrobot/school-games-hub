---
name: help-me-review
description: Full Help me quality review of all 339 ladder question types (26 Nov 2026): page link, picks collection, fixes LIVE 27 Nov 2026 (PR #931, round 2 #933 + #934)
metadata:
  type: project
  modified: 2026-11-27T01:47:00.000Z
---

Help me full review, published 26 Nov 2026 NZ: https://claude.ai/artifact/RBu4STB9YKigPjve9Jn4Li (private to James, page has `db`).
- 339 types (36 fact families like `tables-9.div`, 303 generated keys), 3 samples each, 8-criterion rubric 0-3 (giveaway, numbers, picture, strategy, finish, readable, pictureQuality, sound), 240 fixes.
- James picks fixes on the page: collection `picks`, doc id = question key with `/` as `.`, shape `{fixes:{<fix index>:{choice, comment}}, updated}`. Fix text is in the page's `review.json` (types[].fixes[]).
- Working files were in /tmp (gone after this session); the published page is the record.
- Board card `help-review-fixes` (ready) holds the build prompt. No game code changed.
- Teacher note 2 (skip counting after Halve it) already live; notes 1, 3, 5 (÷ arrays, n ÷ n sharing story) and 4 (numerator/denominator in brackets) have fixes on the page.

- 27 Nov 2026 11:16 am NZ James: "use this review to plan and implement improvements" = build all the fixes (no per-fix picks). Built in 5 parts by file (basic, number, fractions, measure+boxes, pictures), one PR from branch claude/project-thread-h8d962. LIVE 27 Nov 2026 12:00 pm NZ (PR #931): all 4 teacher notes done, overflow 22 -> 0; (balance weights + negpow strip done later in #936). Re-check tool: a vite ssrLoadModule script that prints helpCardsFor for each type with the review's seeds (was in /tmp, rebuild from gen.ts idea if needed).

- Round 2 re-review 27 Nov 2026 (same page, same seeds, blind Sonnet scorers): avg 21.2 -> 22.4/24, weak 23 -> 0, good 238 -> 303, overflow 22 -> 3 samples. Picks for round 2 fixes go in collection `picks2` (round 1 `picks` unused). Regressions from #931: rounding digit card last step drops front digits (number.ts roundCard), mtime:min-h shows minutes->seconds box, addten:take leads with 32-tenth count. Scorer noise: of 134 types with unchanged help, 46 scored lower and 15 higher, so compare changed types. The 3 regressions fixed and LIVE 27 Nov 2026 2:40 pm NZ (PR #933). Round 2 fixes (~100 of 111, James 'work through the new fixes') LIVE 27 Nov 2026 4:00 pm NZ (PR #934): ÷ arrays up to 60, Half of n as array, x1 'one lot', loose-slice mixed numbers, clock ring card. Leftovers (second cards via HelpCard.also, balance-pan weights, negpow place strip, ang6 next-to angle on crossing lines) LIVE 27 Nov 2026 5:15 pm NZ (PR #936): every review fix is now built. Board card help-review-r2-fixes done. Chance questions in plain words + 'Perimeter' labels LIVE 27 Nov (PR #953). James 27 Nov 'Help should also offer known fact help': doubling/halving cards (perimeter of regular shapes, 4/8 tables, ÷4/÷8) get a 'Use a fact you know' also-card from 2/5/10 lots (knownFactSteps in help/basic.ts), LIVE 28 Nov 2026 8 am NZ (PR #971). "25/30 = 5/?" pictures as two bars (25 in groups of 5 + a 5-part bar as long as the 25, rest "?"; bars `group`/`fill` fields) LIVE 28 Nov 9 am NZ (PR #973).

**Why:** the review found answers given away, ÷ pictures not arrays, card/picture mismatches, overflow.
**How to apply:** after the build PR is live, any new Help me card must follow the same rules (no answer, picture card first, skip counting last). Related: [[help-me-plan]].

- 4 Dec 2026 NZ: James asked for a review of which questions need MORE generous Help me ("practically give away the answer" is fine now). Doc: https://claude.ai/artifact/XEC3EVmAB7D9FACy5KwgyU. Findings: 5 wrong cards (decimal ordering + negative decimals use whole-number "count the digits" rule; times-decimals "where it is in ?"; chance-words coin card; rounding 9.79 wording); proposal = hidden "Show me" last step with the answer on every card + 14 ranked families to rewrite. James chose "Show me gives the answer"; built and LIVE 5 Dec 2026 4am NZ (PR #1204, Test and publish green). Board card done. Dump tool: `npm run ladder:sheet` with LADDER_SHEET=<all ids from ladder-lock.json>.
