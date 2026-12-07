# Shared teacher parts for the junior games

James, 30 Nov 2026 NZ: "Do 1 and 2 slowly and carefully" (2 = one shared teacher page and database function). Thread
"Decide whether to refactor Games Hub".

## What the survey found (29 Nov 2026)

The teacher **pages** are already shared: the Games tab drawer (`src/teacher/Games.tsx`) and the pupil page
(`src/teacher/StudentPage.tsx`) show whatever each game's `GameDefinition.teacher` gives them. What is copied is the
**content** for the 11 junior games (Weka, Tūī, Pipi, Korora, Hop, Lizard, Parrot, Pigeon, Swamphen, Robin, Beanstalk):

- `src/pages/Teacher<Game>.tsx`: 11 files of 70-110 lines, the same skeleton (help setting with three choices, an "off for
  this class" note, a one-line pupil summary, a pupil panel of 3-4 lines). Only the words, the reward names and a few
  fields differ.
- `teacher_<game>_class(target_class)`: 11 database functions, **identical** except the table (`<game>_progress`) and the
  reward word in the answer (`baskets`, `nests`, `pearls`, ...). The Games tab calls all 11, one call each, every time a
  teacher opens it.
- `teacher_<game>_student(student)`: genuinely different per game (each game's slip kinds and hardest facts). **Left alone.**
- The other ~17 teacher files (Clans, Dragon Maths, Monsters, Archery...) are one-offs. **Left alone.**

So the real job is smaller than first pitched: one database function instead of 11 near-copies, and one shared junior
panel instead of 11 page files.

## Stages (each its own PR, merged and checked live before the next)

- **T1 Database, add only.** New `teacher_junior_classes(target_class)` returns every junior game's numbers in one answer:
  `{ "weka": { "players": 3, "rewards": 1 }, "tui": {...}, ... }`. Same guard as today (`require_teacher()`, then
  `teaches_class(target_class)`), `security definer`, `stable`, `search_path = ''`, granted to `authenticated` only.
  The old 11 functions stay. A database test checks the new answer equals each old function's answer for a class with
  pupils in several games, and refuses a class the teacher doesn't teach.
- **T2 Site, Games tab.** The 11 junior summaries read the one call (shared per class, so 11 calls become 1). Same
  words on screen. Remove the 11 `fetch<Game>Class` helpers.
- **T3 Site, shared junior panel.** `src/teacher/junior/` holds one Settings drawer, pupil summary and pupil panel, driven
  by a small config per game (help choice words, reward words, which fields, how a fact is written). First PR moves
  Weka and Tūī and compares screenshots before and after; the second moves the other nine. The old page files go.
- **T4 Database, remove (asks James first).** After a week with no calls to the old `teacher_<game>_class` functions
  (checked in the logs), drop them. Dropping is hard to undo, so this waits for James's OK.

## Checks for every stage

- Same numbers and same words on screen before and after (screenshots of the Games tab and two pupils' pages).
- Full test suite before merging; database tests for T1 and T4.
- Nothing writes pupil data: every stage only reads.

## Status

- T1: LIVE 30 Nov 2026 NZ (PR #1039: migration 20261130081530_teacher_junior_classes.sql, test teacher_junior_classes.test.sql).
- T2: LIVE 30 Nov 2026 NZ (PR #1040: src/data/juniorClasses.ts; each fetch<Game>Class reads it).
- T3a: LIVE 30 Nov 2026 NZ (PR #1041): Weka and Tūī moved to src/teacher/junior/ (shared parts in parts.tsx: JuniorDrawer,
  JuniorPupil, HardestLine, slipLine, when/whenDay, metalCounts). Checked by rendering both games' drawer, pupil panel and
  summary for every slip kind, before and after: the HTML is identical.
- T3b: the other nine moved the same way; all 11 src/pages/Teacher<junior game>.tsx files are gone. Same before/after
  HTML check for all 11 games: identical.
- T4 LIVE 7 Dec 2026 NZ: no calls in the API logs 30 Nov-7 Dec, no callers in code or the database; James OK'd on a card. Migration 20261207160847 drops the 11 old teacher_<game>_class functions; teacher_junior_classes.test.sql now checks the numbers themselves.
