---
name: question-popup-keys
description: Maths question pop-ups ready to type on open + 1-4 keys for every pick-one question, LIVE 24 Nov 2026 (PR #795)
metadata:
  type: project
  modified: 2026-11-24T04:02:05.502Z
---

James, 24 Nov 2026: every question pop-up must be ready to type when it opens (no click first) and every multiple-choice question needs 1 2 3 4 hotkeys. All games already used the shared box (src/maths/QuestionModal.tsx; PracticalAsk for Clan Quest Battle Cry). PR #795 (merged 24 Nov) moved the keys to src/maths/questionKeys.ts (window capture listener, newest box only, keys don't reach the game) and made 1-4 always on (the old per-game `choiceKeys` prop is gone). Guide (docs/game-guide README step 10, 3-files, 4-maths) says new games must use it.

**How to apply:** a new question display uses QuestionModal, or useQuestionKeys/choiceForKey if it must draw its own.
