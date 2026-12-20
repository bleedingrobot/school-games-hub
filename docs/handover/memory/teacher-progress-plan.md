---
name: teacher-progress-plan
description: Teacher progress plan P1-P12 ALL LIVE 11 Nov 2026 (Progress tab, ladder board, pills, pupil steps card, slips, first try, step history, wrong answers, other games, guide 1b); follow-ups
metadata:
  type: project
  modified: 2026-11-11T12:56:20.257Z
---

11 Nov 2026: the teacher progress review (docs/TEACHER-PROGRESS-REVIEW.md) and plan (docs/plans/teacher-progress/, HANDOVER.md) are fully built and LIVE.
- PRs: P1 #393, P2 #394, P3 #395, P4-P7 #396, P12 #397, P8 #398, P9-P11 #399.
- Plan page: https://claude.ai/artifact/XVpd7cVC83aZGST9kfjQKA (db `status`, docs P1..P12, all done).
- Code: src/teacher/progress/ (Progress tab beside Today, /teacher/:classId/progress, ?view=board&game=, ?show=stuck|nearly|top|quiet), PupilSteps on the pupil page.
- Migrations: 0300 (Lizard/Swamp Hen slips), 0400 (good/since), 0500 (f/ms), 0600 (gem_keep_facts.wrong_recent, FactAnswer.given), 0700 (step_changes + triggers), 0800 (teacher_progress_other_games). Newest teacher_foundational_class body is in 20261111000700.
- James (11 Nov): the game development guide must match. Section 1b of docs/GAME_DEVELOPMENT_GUIDE.md says what a new game adds. Any change to that list updates 1b in the same PR.

Follow-ups, not done (prompt "teacher-progress-after-trying" on the Prompts board):
- The Foundational tap games, Archery and Trader don't send `given` yet.
- The class wrong answer isn't on Gem Keep, Dragon Maths or Monsters hardest rows yet.
- New Season doesn't clear step_changes. Clearing it at year end deletes data, so ask James first.
- TeacherShell test flake fixed in #398 (it now waits for the Skill map code).

Related: [[teacher-view-progress]], [[work-board]], [[maths-review-2]].
