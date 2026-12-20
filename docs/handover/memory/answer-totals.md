---
name: answer-totals
description: Running total of maths questions answered (answer_totals table + hub_answer_totals()), PR #223, 5 Nov 2026
metadata:
  type: project
  modified: 2026-11-05T01:50:22.646Z
---

James, 5 Nov 2026: "keep a running total of questions answered". Built in migration `20261105000800_answer_totals.sql` (PR #223), LIVE 5 Nov 2026 (20,783 at go-live).

- `answer_totals(day, source, answered, correct)`: triggers on `gem_keep_facts` (all games' shared record; source = pack) and `training_answers` (source = 'training') add each new student answer. Never cleared by New Season/resets. Students only.
- Seed rows (day null) = what records held 5 Nov (~10,283 games, training by day ~10,491). A minimum.
- Not split by game (the shared record has no game); by kind of maths only. Per-game would need every function to pass the game.
- Read: `select public.hub_answer_totals()` (any school user) or sum `answer_totals` directly in the Pulse dashboard.
- Open: James asked where to show it (dashboard only / kids' home page / teacher view) via card.
