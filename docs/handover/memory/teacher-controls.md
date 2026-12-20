---
name: teacher-controls
description: Teacher controls (how teachers switch games/settings on and off): plan C1-C9 ALL LIVE 12 Nov 2026 NZ (PRs #420-#428); what exists now
metadata:
  type: project
  modified: 2026-11-11T23:49:35.661Z
---

Review 11 Nov 2026 (PR #404): docs/TEACHER-CONTROLS-REVIEW.md (has an "After" table), docs/plans/teacher-controls/HANDOVER.md (all ticked). Plan page with shared status (db collection `status`, docs C1..C9, all done): https://claude.ai/artifact/R6ymA5r5baTrTtZG2aCxyZ. Pictures: project files teacher-controls/.

Built (12 Nov 2026 NZ, merged 11 Nov UTC): C1 #420 wrong rows + bot games refuse when Non-maths off; C2 #421 every teacher_set_* refuses a null class ("Pick a class first."), save helpers take classId: string (teacher_clans_new_season still allows null); C3 #423 home re-reads settings after 30 s away; C4 #424 Games tab summary/sections, teacher_set_games(changes, class), src/data/games.ts GAME_SWITCH_COLUMNS; C5 #422 wording; C6 #425 settings_changes table (trigger on app_settings, read only via teacher_settings_changes); C7 #426 Admin → New class settings (admin_set_school_default, admin_copy_defaults_to_classes), every switch column defaults true; C8 #427 game sets on Today (class_game_sets, function-only); C9 #428 guide rule list in docs/game-guide/3-files-and-clashes.md "The teacher switch".

Not done: no live check in a teacher's browser (database checked only). Games for one group/pupil: later (James).

Lessons: security.test.sql lists every function/table granted to authenticated; new tables stay ungranted and are read through a security definer function. Don't `git add -A` in the main checkout while agent worktrees exist.

Related: [[teacher-view-progress]], [[unlimited-turns]], [[work-board]], [[teacher-progress-plan]].
