---
name: archery-maths-on-path
description: Archery Challenge "maths on the path" (supply chest, loot chest, restock, halved prices) live 28 Oct 2026, plus lessons from going live
metadata:
  type: project
  modified: 2026-10-28T21:30:49.187Z
---

Fully live on 28 Oct 2026 (PRs #82 and #83; plan and notes in docs/ARCHERY-QUESTIONS-PLAN.md). James chose option B because kids fought but skipped speed rounds, and only 2 of 29 owned a bow.
- What kids get: a supply chest before every bot fight (3 questions, 10 coins each), a restock between rounds, and a loot chest after every fight (20 per right answer after a win, 10 after a loss). Also a +5 streak bonus, a 600-coin daily cap, a 5 s speed-round floor, halved prices, and 100 starting coins.
- Migrations 20261029000200 and 000300 were pasted by James; he deployed `archery` from Terminal (/tmp/sgh-deploy).

**Lessons:**
- #82's site publish was skipped because CI's database check (pgTAP, which runs only on pushes to main) failed. After merging, always watch the "Test and publish" run (`gh run watch <id> -R bleedingrobot/school-games-hub`).
- A plpgsql function whose argument names match column names breaks `on conflict (col)` ("ambiguous"). Use `#variable_conflict use_column`.
- Test a new SQL function live inside `begin; … rollback;` with execute_sql.

Related: [[supabase-connector-prompts]].
