---
name: question-popup-fit
description: Question pop-up rules from James 26 Nov 2026 (PR #901): one line, Help me kinds, figures passed through, no carrying in more/less
metadata:
  type: project
  modified: 2026-11-26T06:01:04.285Z
---

James, 26 Nov 2026 (PR #901, thread "Fix maths question pop-up problems"):
- Every question in QuestionModal must fit on ONE line: the fit effect shrinks the font (floor 16px, 22px if the question has words, since words are 0.42em), wrapping only if a long sentence still won't fit.
- Free "Help me" kinds live in shared/maths/hint.ts helpKind(): angles, symbols (< > ≤ ≥ ≠), remainder (parts include 'r'), axes (prompt names x-/y-axis), fractions (different bottoms, worked from the numbers), hours (h to min: 6 times table), units (metric km/m/cm/mm/kg/g/L/mL), turns (compass questions, which also show a compass with a facing arrow); angles also fire on angle-kind choices with no picture. Units show as words (unitWords in QuestionModal). PRs #901, #905, #908, #912, all live 26 Nov.
- A separate plan for Help me on EVERY ladder question lives in docs/plans/help-me/PLAN.md (another thread); it builds on helpKind.
- If James reports old wording, his tab is stale: games make questions in the page, and a loaded game chunk doesn't refresh until reload.
- 1-4 key badges must never cover choice text (padding-left on keyed choices).
- Perimeter questions show the shape with one side labelled (figure kind 'shape' has optional `side`).
- Games that build a ShownQuestion from a server PublicQuestion must pass `figure` (several dropped it, so Battle Cry showed no pictures).
- "N more/less than" questions (placeValue moreLess, y5 count-big) never cross a place: no carrying/borrowing in new questions.

**How to apply:** new question types or games follow these; see [[question-popup-keys]].
