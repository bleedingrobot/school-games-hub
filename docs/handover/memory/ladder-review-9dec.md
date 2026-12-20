---
name: ladder-review-9dec
description: Ladder questions + Help me full review 9 Dec 2026 NZ (~80 fixes, PR #1268) + number-choice typing bug (PR #1267)
---

James 9 Dec 2026: "high quality review of the ladder questions and the help offered, best order, images, kid friendly".
- Fixes LIVE 9 Dec 2026 ~5:20 pm NZ (PR #1268, Test and publish green). Leftovers on the Prompts board card ladder-review-9dec-leftovers. Write-up + order rules: docs/plans/ladder-review-9dec/REVIEW.md. Before/after page https://claude.ai/artifact/LsXe1WoSGf66q81qbcDiFc (files /mnt/project-files/ladder-review-9dec/).
- Method that worked: ladder:sheet per band (now prints `[drawn: kind]` per card), Sonnet readers per band, then `LADDER_SHOTS=all npm run ladder:shots` (920 types) cut into 2-up montages for 4 visual readers. The screenshots found the worst bugs (calendar dates, 19 ÷ 2 with 18 dots, pictures showing answers); text sheets alone miss them.
- Sheet shows raw parts: "Biggest = ?" labels and run-on sentences are already fixed on screen by friendlyParts, so don't re-report them.
- James 10 Dec: he LIKES the dashed "same?" line at the answer height on the mean towers picture: put back (PR #1269). Lines/marks that help a pupil see the target are fine in Help me pictures.
- Kept on purpose: "Find the middle" between-card (James 5 Dec; 14 Dec James: ends closer + no halves, so ord3:between gap is now even 6-14, PR #1273), algebra read "3 x" (not "3 times x").
- 12.5 bug (PR #1267, LIVE 9 Dec): on number-choice questions the 1-4 keys picked by place, so typing 12.5 picked choice 1 (2.5). Now typeChoice (src/maths/questionKeys.ts) types the number. Pupils' wrong answers are in gem_keep_facts.wrong_recent (pack 'generated').
- Left: day-of-week strips still arrow onto the answer day; prime "Test the choices" rules out choices one by one.
