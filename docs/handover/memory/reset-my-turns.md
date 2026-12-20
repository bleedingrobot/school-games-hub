---
name: reset-my-turns
description: Teacher "Reset my turns in every game" (Profile) covers every hub_games game automatically since PR #1012 (29 Nov 2026); how new games join
metadata:
  type: project
  modified: 2026-11-29T01:35:04.492Z
---

Teacher-only button on Profile, `teacher_reset_my_turns()` (first 20261123000300, every-game version 20261129142003_reset_my_turns_every_game.sql, PR #1012, 29 Nov 2026 NZ).

- Gives the teacher a Bonus Turns Day today in EVERY `hub_games` game + the older ids (dragon-maths, clan-quest, monsters, diamond, trader, isles). `bonus_turns.game` now takes any id.
- A game whose server reads its limit via `settings_of` (isUnlimitedFor / unlimited_today) is covered with no work (Smash Quest, Circuit, Toon Flap, Goblin Storm, Marble, Mine Runner, future Neon Jump).
- A "done today" count kept in the game's save needs `hub_games.turns_reset_fn` (fn(who uuid) returns text name or null). Potion Shop: `potion_reset_turns` sets rightToday 0.
- Don't edit teacher_reset_my_turns() for new games. Guide: 1-design.md q3, README steps 15 and 22a.

Related: [[unlimited-turns]], [[potion-shop]].

Students tab (29 Nov 2026, PR #1016): "Today: games (questions)" counts question_log notes. 15 games with their own question screens (foundational tap games, Bond Match, Glyph, Order Up, Star Web) now call noteQuestion once per answered go; src/games/registry.test.ts fails for any maths game folder that doesn't (NO_MATHS list for card101/checkers/chess/power-clash). Guide README 22a.
