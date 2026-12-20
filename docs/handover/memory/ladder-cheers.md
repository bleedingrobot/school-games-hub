---
name: ladder-cheers
description: Ladder pop-ups in every maths game (halfway, ticked off, secure, fluent + what's next), PR #1238, 6 Dec 2026 NZ
---

James 6 Dec 2026 NZ: pupils get live celebratory pop-ups on ladder progress, saying what's next.

- Code: src/maths/ladderWatch.ts (reads my_ladder on first question box of a visit, re-reads after 10 min; applies each marked answer locally with server box rules; no per-answer server calls), ladderCheers.ts (skill map before/after diff), LadderCheer.tsx + ladderCheer.css (top banner, non-blocking, shows only when no question box open 0.7 s), mounted once in App.tsx (SkipRuleSync), pupils only (src/data/ladderWatchSync.ts). QuestionModal calls ladderQuestionShown + noteLadderAnswer.
- Rules: halfway = current skill reaches 35% (half of 70%); ticked = current or skipped skill turns secure; secure = review skill turns secure; fluent = skill turns fluent. Each skill+kind once per pupil (localStorage `ladderCheers:<id>`). Help me answers and placement ignored.
- 9 Dec 2026 NZ, James (plays as a teacher) saw none: teachers were excluded, and server-marked games (publicQuestion has no factKey: Potion, Diamond, Century, Class Live...) couldn't apply answers. Fix PR #1266: teachers included; a keyless answer with ladderSkill re-reads my_ladder ~2.5 s later (max every 40 s) and cheers the diff.
- Maths test budget kept at 35 by merging two place.test.ts tests.
