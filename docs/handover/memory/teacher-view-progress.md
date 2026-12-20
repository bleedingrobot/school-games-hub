---
name: teacher-view-progress
description: Where the teacher-view rebuild (docs/TEACHER-VIEW-PLAN.md) stands: stages live, and what comes next
metadata:
  type: project
---

As of 28 Oct 2026:
- Live: teacher view stages 0–5, stage 6 part 1 (Admin: Overview, Students, Teachers; 20261028000800) part 2 (Admin → Classes; 20261028000900, pasted by James; PRs #75, #76) and part 3 (Admin → End of year + admin_log; 20261028001100, pasted by James; PR #77). The points-season reset now lives only on End of year (James's choice).
- The 4 old whole-school class reports were dropped (20261028000600, run by James in the SQL editor because the Supabase MCP confirm prompt never reached him).
- Not live on purpose: 20261028000400 (Dragon Maths one season per school) — needs James's read-only check (DRAGON-SCHOOL-SEASON.md 2.3) and teachers told the day before.
- Next: Safety (alerts across the school, player lookup), then School game settings. Check free migration numbers with scripts/migration-numbers.mjs (other threads add migrations in parallel).
- Old stacked PRs #49–#65 closed on 28 Oct 2026 (all in main); branches left in place.

**How to apply:** write a design file first (as for Admin parts 1–2), then build with Sonnet helpers ([[agent-models]]), go live per [[going-live-approval]], ask via cards ([[ask-with-question-cards]]).
