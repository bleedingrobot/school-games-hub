---
name: page-away
description: "Leaving the game" tracking (pupil alt-tabs / switches app): LIVE 14 Nov 2026 NZ (PR #502); what it counts, thresholds, follow-ups
metadata:
  type: project
  modified: 2026-11-13T18:33:02.377Z
---

James, 14 Nov 2026 NZ: asked if we can tell when a pupil alt-tabs or switches to a calculator; "just start tracking it", "only a problem if some kids do it a lot". Built and merged PR #502 (migration 20261114000400_page_away.sql).

- Browser: src/data/pageAway.ts (started in main.tsx) notes each time away >= 3 s on play pages (NOT_PLAY list excludes home, teacher, leaderboard...), kind tab/window, plus the question box's spot if one was open (questionOpened() in src/maths/questionLog.ts, called by QuestionModal and PracticalAsk).
- DB: page_away table (kept 60 days, cron tidy), log_page_away() (teachers' notes not stored), teacher_page_away(class, days).
- Teacher: "Leaving the game" panel under the Progress tab (src/teacher/progress/AwayPanel.tsx). Flags 15+ times in 7 days or 6+ during a question; breaks over 10 min not counted; "Show everyone" button.
- Framed as a signal, not proof (can't see which app; a second device is invisible).

Follow-ups (not done): tune thresholds once real data exists; maybe a line on Today or the pupil page; games with their own question screens (junior games, Order Up, training) don't mark "during a question" yet.

Related: [[teacher-progress-plan]], [[work-board]].
