---
name: online-now
description: "Online now" count of pupils with the hub open, on teacher header + pupils' home page, LIVE 25 Nov 2026 (PR #830)
metadata:
  type: project
  modified: 2026-11-25T05:28:29.640Z
---

James, 25 Nov 2026: asked for a small tracker of how many kids are on right now; picked "Both" dashboards.

- Data: existing `hub_here` heartbeat (src/data/hubAsks.ts via HubChallengeBanner in Layout, every 30 s while visible, any page incl. games); a pupil counts for 75 s.
- DB: `hub_online_now()` {school}, `teacher_online_now(class)` {class, school}; counts only (migration 20261125000600_online_now.sql; listed in security.test.sql).
- UI: src/data/onlineNow.ts `useOnlineNow` (polls 30 s); TeacherShell header `OnlineNowFact`; Dashboard hero `OnlineNowChip`.
- src/data is at its test budget (20), so no unit test for it.

Idea not built: show the count on Class Live / Showdown start screens.
