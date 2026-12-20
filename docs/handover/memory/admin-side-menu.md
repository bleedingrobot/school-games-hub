---
name: admin-side-menu
description: School admin page redesign LIVE 4 Dec 2026 NZ (PR #1196): grouped side menu (AdminNav.tsx), phone Menu button, Overview to-do cards
metadata:
  type: project
  modified: 2026-12-03T20:45:50.315Z
---

James picked option A (side menu) from three mock-ups (artifact 5zWonv2vyrCzF5vvQueX7R) on 4 Dec 2026 NZ; LIVE via PR #1196.

- `src/teacher/AdminNav.tsx` holds ADMIN_GROUPS: Overview; People (Classes, Students, Teachers, Leaving pupils); Games and events (School quests, Class Live times, New class settings); Calendar (Term dates, End of year); Maths and insights (Pulse, Question feedback, Ladder timing).
- **How to apply:** a new admin page goes into ADMIN_GROUPS (not a tab strip). Red counts come from admin_overview + admin_legacy_requests.
- Overview: Needs an admin cards (green "All good" at zero), The school, Trophy season, Quick actions.
