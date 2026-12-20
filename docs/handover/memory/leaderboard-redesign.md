---
name: leaderboard-redesign
description: Leaderboard redesign + homework achievements/trophies (13 Nov 2026 NZ, PRs #471-#474): boards, filters, trophies board, James's choices
metadata:
  type: project
  modified: 2026-11-12T18:28:39.760Z
---

James asked 13 Nov 2026 NZ (thread "Redesign leaderboards around effort and achievements"): achievements count is the main board, highlight effort, a "recent trophies" strip at the top of the home page, filters by year and class, plus homework achievements and trophies for playing outside school hours.

- Plan page (feedback boxes, db collection `feedback`): https://claude.ai/artifact/SNg7naPBB2zvHXCkRFykyk. Repo doc: docs/LEADERBOARD-PLAN.md.
- PR #471 (migration 20261113000100): achievements_board, hard_workers_board, achievements_by_game, recent_trophies (my_home_page recentTrophies), home_time, homework_*.
- PR #474 (migration 20261113000400), merged 13 Nov: 🏆 Trophies tab (trophies_board, trophies_of), a board for EVERY game on Game boards (game_board: achievements in that game, then games finished; chess/checkers/gem-keep/monsters keep their own), teacher Year + Class pickers (board_pupils scopes `year:<n>` / `class:<id>`, teachers only), trophy cabinet hover shows "how you won it", game guide notes.
- James chose effort = **school days played** (Mon-Fri with a finished scored_games row), then games.
- Achievement counts exclude maths-level measures (`*_step`, `maths_right`).
- James, 13 Nov 2026: maths-result trophies (Royal Crown) DO show on the Hall of fame / New trophies; he dropped the "keep private" rule. trophy_types.on_hall exists (#472) but is true for all.
- James, 13 Nov 2026: teachers never show on boards or the Hall (e.g. Dragon first five has only 4 pupils because the 5th slayer was a teacher; that's correct).
- "My year" uses year_level_of(uuid). Never show other pupils' years.
- Homework = school days 6-8:30am / 3-8:30pm, weekends 7am-8:30pm. Hub group `homework`, 7 achievements, trophies hw-star / hw-weekend / hw-cup.
- Garden games don't write scored_games, so they don't count on Hard workers yet (follow-up).

Related: [[home-layout]], [[dashboard-review]], [[work-board]].

**Hall look, 25 Nov 2026 (PR #840):** James asked for the leaderboard AND the lobby to match the Achievement Hall. Both now render inside `HallWindow` (src/achievements/HallWindow.tsx: full window, hall painting, ⌂ Hub + sound, gold title); `hallPages.css` repaints the shared hub parts inside `.hall-page` only. Both reuse the hall painting; own paintings are an optional prompt on the board (hall-look-backdrops).
