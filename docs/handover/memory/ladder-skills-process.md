---
name: ladder-skills-process
description: How ladder skills get added/changed/removed since 4 Dec 2026 NZ: docs/game-guide/ladder-skills.md, ladder guard + lock, question sheet (PR #1167)
metadata:
  type: project
  modified: 2026-12-03T16:12:46.462Z
---

James asked 4 Dec 2026 NZ for a review of how maths ladder skills get added and a more thorough process. Result: PR #1167.

- Process doc: docs/game-guide/ladder-skills.md (linked from CLAUDE.md); plan template docs/game-guide/templates/ladder-skills-plan.md.
- Ladder guard: scripts/ladder-guard.test.ts vs shared/maths/ladder-lock.json. Any LADDER change fails until the PR pastes the printed pupil-impact lines and `npm run ladder:lock` is run. MOVED / KEYS GONE / on-warmUp changes need James's OK on a card.
- Removing a skill: FORMER_SKILLS entry with `place` (skill after it); lock keeps a `removed` list.
- Question sheet: `npm run ladder:sheet` (or LADDER_SHEET=id,id) writes ladder-sheet.md to read wording + Help me before merging (most Y5/Y6 follow-up fixes were wording James spotted).
- Review finding: Y5/6/7-8 builds did NOT move pupils' places (saved by skill id), but nothing checked it before.

Related: [[ladder-y4]] (next ladder build), [[ladder-y5]], [[ladder-y6]], [[help-me-plan]].
