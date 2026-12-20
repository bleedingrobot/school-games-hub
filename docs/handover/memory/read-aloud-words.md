---
name: read-aloud-words
description: Hear it / Help me read-aloud says symbols as words (sayAloud), LIVE 4 Dec 2026 NZ (PR #1207)
---

Review of what Hear it and the Help me speaker buttons read for Years 1-3, LIVE 5 Dec 2026 NZ (PR #1207).

- `sayAloud` in src/maths/readAloud.ts turns signs, fractions, money, units, "5s", 00 and digital times, pattern pictures, and the blank "?" into words. It is used for the question line, the choices and the help chunks. "minus" between numbers is read as "take away".
- Choices are not read when hearing them would give the answer: "Tap the number" (say-numbers), digital clock choices, and a question that is the answer in words ("one half. Which fraction is it?").
- Te reo numbers are respelt for English voices (TE_REO_SAY: whā "fah", whitu "fee-too", tekau "teh-koh"). This has not been checked by ear yet; the Prompts board has a card asking James to listen.
- Guard: checkReadAloud in shared/maths/help/help.test.ts. A separate test file put the maths area over its test budget (35), so the guard lives inside the existing help test.
