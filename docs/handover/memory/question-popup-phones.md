---
name: question-popup-phones
description: Question pop-up on upright phones fits (picture shrinks, scrolls, music buttons hidden, ? inside words is the answer box), PR #954, 27 Nov 2026
metadata:
  type: project
---

James, 27 Nov 2026 (Goblin Storm "Level up!" coordinate question on an Android phone): no answer box and the keypad ran off the bottom. Fixed in PR #954 (src/maths/maths.css, QuestionModal.tsx Part):
- A `?` inside words ("Now at (7, ?)") renders as the answer box.
- Upright phones: .question__figure max-height 27dvh (22dvh under 700px tall), shorter keys; on their side 34dvh.
- .question-backdrop scrolls with a finger even when the game sets touch-action: none (pan-y, safe center).
- .game-music floating buttons hide while a question-backdrop is open.

**How to apply:** new pictures in the question box must scale with max-height; see [[question-popup-fit]], [[question-popup-keys]].
