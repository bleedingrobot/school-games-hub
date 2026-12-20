---
name: unlimited-turns
description: Per-game "Unlimited turns today" teacher switches (LIVE 4 Nov 2026, PR #198): where they live and the points rule James accepted
metadata:
  type: project
  modified: 2026-11-04T16:52:11.335Z
---

LIVE 4 Nov 2026 (PR #198, migration 20261105000200_unlimited_turns.sql, `shared/unlimited.ts`). Teacher's Today page has an "Unlimited turns today" panel with ONE SWITCH PER GAME (James asked for per-game, not one for all): Dragon Maths (forest + arena), Clan Quest (mine fights), Maths Monsters (battles), Diamond Drop (new levels), Star Trader (jumps), Sky Isles (turns). Master tries, builds, races, gifts keep limits.

- Stored as `app_settings.unlimited_days` jsonb { game id: NZ date }; off again at NZ midnight.
- Rule: normal turns first; extra turns give game rewards but no hub points (Clan Quest extra fights also no fame/win counts; Sky Isles once-only milestones still count).
- A new game with a daily limit: add to `UNLIMITED_GAMES` and to the list in `teacher_set_unlimited_today()` (GAME_DEVELOPMENT_GUIDE 1a.3).
- Follow-up prompt on the board: `unlimited-turns-after-first-use`. Related: [[work-board]], [[live-deploy-pipeline]].
