---
name: pupil-years
description: Each pupil's school year, asked on first sign-in (PR #470, 12 Nov 2026); replaces the class year level; table/functions
metadata:
  type: project
  modified: 2026-11-12T17:05:52.873Z
---

James, 12 Nov 2026: ask kids their school year the first time they sign in; teachers can edit it later; it **replaces teachers setting a class year level**.

- PR #470 (branch claude/project-thread-dud9qi), migration 20261113000200_pupil_years.sql. Table `pupil_years` (student_id, year_level, school_year = NZ calendar year it was true for, set_by pupil|teacher), RLS, no grants.
- `year_level_of(uuid)` (internal, security definer) adds one per new NZ calendar year, capped at 13. Client functions: `my_year`, `set_my_year` (pupil, once, 1-8), `teacher_student_years(class)`, `teacher_set_student_year(student, level|null)` (0-13; null clears so the pupil is asked again), `class_years()`.
- Pupil screen: src/year/YearQuestion.tsx (YearGate in Layout), Bella clips public/voice/year/. "I'm not sure" skips for the day (localStorage). Existing pupils are asked at their next visit too (no backfill from class year: James's classes are composite).
- Teacher: Year column picker on the Students tab roster. Class year-level pickers removed (create, settings, Admin); lists show pupils' years. `classes.year_level` column kept, not dropped (dropping needs James's OK on a card).
- Leaderboard thread (claude/project-thread-rcpj10) filters by year using year_level_of.
- Board prompt `pupil-year-next`: use pupils' year wherever classes.year_level is still read.

Never show a pupil's year to classmates. Related: [[teacher-controls]], [[badge-sign-in]].
