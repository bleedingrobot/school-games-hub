---
name: classlive-auto
description: Class Live set-time games (server starts them, no teacher, iPads only, Admin "Class Live times"): LIVE 25 Nov 2026 NZ (PR #831)
metadata:
  type: project
---

James, 25 Nov 2026 NZ (thread "Auto-start Class Live games at set times"): the server starts Class Live games at set times and runs them only if enough players join. Plan docs/plans/classlive-auto/PLAN.md, PR #831, migration 20261125001700_classlive_auto (renumbered after a clash).

James's answers: Serpent, Mural and Four Corners only (Star Web needs the big screen); whole school gets the pop-up (no year filter); too few at start = call it off and say so; NO big screen / teacher watch (iPads only).

How: classlive_times (admins via classlive_times_list/save/remove); pg_cron 'classlive-auto-open' every minute runs classlive_auto_open() which inserts a room with class_id/teacher null, auto=true, session.game null + session.auto {startsAt,min,level}; the first TS step makes the game (gameFor); pupils' 'look' steps start it / call it off / move it on (dueNow). Rooms with no class are paid in classlive_finish via the lobby rule.

See [[classlive]], [[classlive-changes]].
- All 8 non-Star-Web games are set-time games (PR #856, migration 20261125001800, live 25 Nov). Number boxes fixed (text state, clamp on blur).
- Kids vote option (James 25 Nov): activity 'vote' -> pupils in the waiting room pick 1 of 3 random AUTO_ACTIVITIES, most votes starts (PR #859, migration 20261126000100_classlive_vote).
