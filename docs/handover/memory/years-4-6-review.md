---
name: years-4-6-review
description: Years 4-6 question review 5 Dec 2026 NZ: 20 fixes LIVE (PR #1211), all 13 Help me materials (PR #1212)
---

Review of all 51 Year 4-6 ladder skills (134 types), scores in docs/plans/years-4-6-review/REVIEW.md. Page: https://claude.ai/artifact/9XEpYrcXWUTum42SHECVHL (copy in /mnt/project-files/years-4-6-review/).

- Fixes LIVE 5 Dec 2026 NZ (PR #1211, wording/display only, keys unchanged): number choices with show() spacing + `question__choices--nums`; money keeps cents (`choiceShown`, help `cash()`); friendlyParts sentences (Mean/Range/Area/Volume/Perimeter, "Chance of X", "N rounded to the nearest X is ?", "Double 150 is ?"); perimeter shape in the prompt; "1 tenth" singular; sayAloud "5 pm", sign choices read.
- James "Do all thirteen": materials M1-M13 LIVE 5 Dec 2026 NZ (PR #1212, Test and publish green). Rules shared/maths/help/materials456.ts (tried after Y1-3 rules; with a figure only protractor/time line/layers); drawings in src/maths/MaterialPicture.tsx; guard keys in MATERIALS (help.test.ts). Turns (turn4) keep the clock-hand card, no protractor. Place value slide only moves non-placeholder digits.
- "Maths review changes" page https://claude.ai/artifact/2wuhqn3UJfGWnLSNvppeSs has sections #y456 (before/after) and #y456mat (materials gallery).
- Screenshots: preview/ladder-cards (`npx vite --config vite.ladder-cards-preview.config.ts`, port 5191, ?keys=...&mc=1&seed=review) at 358px; to shoot Help me cards click `.question__hintbtn` then screenshot `.help-card` containing `.help-card__material`.
