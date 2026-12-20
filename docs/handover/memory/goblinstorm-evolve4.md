---
name: goblinstorm-evolve4
description: Goblin Storm Full Power achievement + Four Storms Star trophy (4 evolutions in ONE run), PR #1003, 29 Nov 2026 NZ, back-awarded
metadata:
  type: project
  modified: 2026-11-28T22:05:20.212Z
---

James, 29 Nov 2026 NZ: "a trophy and an achievement for getting 4 evolutions in Goblin Storm". Read as 4 in one run (a run holds 4 weapons; Dragon Kid unlocks at 3 in one run). Measure `goblinstorm_best_evolutions`, achievement `goblinstorm-evolve4` "Full Power", trophy `goblinstorm-evolve4` "Four Storms Star", trigger on goblinstorm_runs. Migration 20261129105435, PR #1003. Back-awarded to 4 pupils + James's teacher account.

James wants pupils' REAL names in lists like this ("Give me real names"): full name is auth.users.raw_user_meta_data->>'full_name' (email local part is the short form).

Lesson: adding an achievement means updating TWO counts in supabase/tests/database/progress_access.test.sql (all achievement_types, and my_progress achievements length). What's new text max 90 chars.
