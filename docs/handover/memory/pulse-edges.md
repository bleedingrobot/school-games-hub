---
name: pulse-edges
description: Admin Pulse "Before and after school, and Sundays" panel with real names (PR #1202, 4 Dec 2026 NZ)
metadata:
  type: project
  modified: 2026-12-04T05:54:35.013Z
---

James asked 4 Dec 2026 NZ: on the admin Pulse page, who played before 8:15 am / from 3 pm on school days, and anyone on Sundays, with real names and what they played. Built in PR #1202 (merged 4 Dec).

- Server: `admin_pulse_edges(days)` (migration 20261204184002_pulse_edges.sql), require_school_admin. Times from question_log (every answer) + pulse_plays (minus century/trader/potion, whose "go" is a whole day). Real name = email prefix (house convention).
- School day = Mon-Fri inside school_terms; **no term dates were set on 4 Dec 2026**, so every Mon-Fri counts until an admin adds them (Admin -> Term dates). Saturdays not shown.
- UI: src/teacher/pulse/Edges.tsx, shown only on /teacher/admin/pulse; class Pulse tab stays counts-only.
- Gotcha: a new signed-in function must be added to the list in supabase/tests/database/security.test.sql or "Database checks" fails. src/teacher test budget was full (29), so no unit test was added.

Related: [[site-dashboard]], [[admin-side-menu]]
