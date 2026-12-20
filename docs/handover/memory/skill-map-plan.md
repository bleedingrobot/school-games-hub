---
name: skill-map-plan
description: Skill map (Teacher > Maths > Skill map) plan K1-K8 ALL LIVE 12 Nov 2026 (PRs #431-#436); plan page 8pmT7dEjGECiDBvAbDxqJU; follow-ups
metadata:
  type: project
  modified: 2026-11-12T01:15:43.791Z
---

11 Nov 2026: James said the Skill map was very hard to read. Review + plan merged (PR #418): docs/SKILL-MAP-REVIEW.md + docs/plans/skill-map/HANDOVER.md (cards K1-K8; "Done and live" + "Follow-ups" sections).
Plan page with shared status (db collection `status`, docs K1..K8): https://claude.ai/artifact/8pmT7dEjGECiDBvAbDxqJU
Pictures: project files skill-map/ (mock-*.png) and skill-map/build/ (made-up class screenshots per card).

12 Nov 2026 built and live: K1 tidy grid + short names (shared/maths/skillNames.ts) #431; K2 skills in use + K3 side panel #432; K4 "who needs a look" pills #433; K5 gem_keep_facts.first_seen + "stuck 2+ weeks" (migration 20261112000700) #434; K6 By skill cards (default under 900px) #435; K7 links from Students/Progress, empty state, ?pupil= + K8 guide (docs/game-guide/4-maths.md step 6) #436.

James chose 11 Nov: laptop default = grid of skills in use; Foundational-only early skills show only when started.

Follow-ups: no live screenshots on a real class (Claude can't sign in as a teacher); "stuck" needs ~2 weeks of first_seen data (board prompt skill-map-after-two-weeks, after 26 Nov). A new ladder game: add its name to LADDER_GAMES in src/pages/SkillMap.tsx.

Related: [[teacher-progress-plan]], [[teacher-controls]], [[work-board]].
