---
name: goblinstorm-rounds
description: Goblin Storm round bonuses (beat every boss again: +10, +20, +30 … gold), per-map "beaten N×" counts; PR #955, 27 Nov 2026
metadata:
  type: project
  modified: 2026-11-29T00:15:23.427Z
---

James, 27 Nov 2026 NZ: to spread play across Goblin Storm maps, each map card shows its boss wins ("👑 beaten 3×") and a strip shows the next round. Beating every boss in a group once more pays round n × 10 gold. Kingdom (maps 1–5) and Storm Lands (6–10) round separately. Rounds finished before launch are paid on the pupil's next run in that group. Gold only, no hub points. Merged in PR #955 (migration 20261127210645, kept after a same-second clash with Rocket Relay, which moved; #959 renamed it by mistake, #961 put it back: goblinstorm_saves.beats, rounds_paid). Rules are in shared/goblinstorm/rounds.ts.

Lesson (27 Nov 2026): when two threads clash on a migration number, only ONE should rename. Before renaming, check main: if the other thread already moved theirs and a publish went green, yours is live under the old number and renaming it makes the next publish apply it twice.

Hero rounds, 28 Nov 2026 NZ (PR #965, migration 20261128064254): a boss win with every open hero = a hero round (+10, +20, +30 … gold); a hero unlocked mid-round joins it; hero cards show boss wins; no back-pay. Same PR: the level-up "held" row shows each weapon with its evolve power and both levels (faded at 0, green glow when ready to evolve).

Box bars, 28 Nov 2026 NZ (PR #967, LIVE): hero and map screens show a WinsBoard above the cards: one row per hero/map, boss wins as up to 10 gold boxes, tap a row = pick it.
James, 28 Nov 2026 (PR #969, LIVE): only the most-behind rows show the call (heroes still needed with the fewest wins), worded with the gold: "Win with me for +10 bonus gold".
James, 29 Nov 2026 (PR #1011): the green "counts for this round" box confused him, so it's gone. All boxes are gold, and rows already done this round show a green line "✅ Done for round N" (hero board: "Done for hero round N").
