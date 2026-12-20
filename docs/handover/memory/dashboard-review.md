---
name: dashboard-review
description: Pupils' home page review + plan D1-D9: all built and live 12 Nov 2026 (PRs #437-#448); doc, artifact, decisions
metadata:
  type: project
  modified: 2026-11-11T13:41:44.427Z
---

11 Nov 2026: James asked for a review of the pupil dashboard (home page). Review and plan only, no code changed.

- Doc: docs/DASHBOARD-REVIEW.md + docs/plans/dashboard/HANDOVER.md (PR #401). Pictures: project files dashboard-review/.
- Plan page with copy-ready prompts and shared status (db collection `status`, doc ids D1..D9): https://claude.ai/artifact/JQ6WqLGiEMCiNsHG8pnSm6
- Prompts board docs: dashboard-d1 .. dashboard-d9 (status ready).
- Key facts found: live has one year-level class (Riley, Year 6) + Starter (no year); 38 of 45 home layouts have pins (Dragon Maths 21, Archery 18, Diamond 13); hero Play always Chess vs Easy; layout shift 0.80; 107 JS files on home.
- James decided 11 Nov 2026: early-years games stay at the TOP for every class (D3 dropped); the big hero Play button is REMOVED (D2 puts My games in its place). Follow-up PR #402.
- 12 Nov 2026: James said the plan was "not quite right"; plan is ON HOLD (board titles prefixed ON HOLD). Artifact v4 has a feedback box under every finding, picture and step; notes save to db collection `feedback` (doc ids find-*, pic-*, step-D1.., overall). Read them back with ArtifactData list before revising.
- James's notes 12 Nov: KEEP the 'In development' tag for pupils (it asks kids for feedback); D2 must keep the old Pinned section + hero Play in code behind `MY_GAMES_ON` so he can revert. Plan page v5 + board D1/D2 updated; repo docs/DASHBOARD-REVIEW.md not yet updated (do it in the D1 PR). 12 Nov 2026 ~1:20 pm NZ: Skill map finished, BUILD STARTED (one PR per card, in order D1, D2, D4-D9).
- 12 Nov 2026: ALL BUILT. D1 #437, D2 + paintings #442, D4 #444, D5 #445, D6 #446, D7 #447, D8 #448, D9 'After' section. See [[home-layout]] for how the page works now.
- Mock-up method: build home preview with every *_enabled true in fake app_settings (don't commit), inject DOM/CSS with Playwright.

Related: [[home-layout]], [[home-art-plan]], [[work-board]].
