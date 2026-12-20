---
name: diamond-reroll
description: Diamond Drop anti-reroll: field kept until a go ends (PR #887, 26 Nov); Leave-button reroll of Fablet Rose closed (PR #1121, 2 Dec 2026)
metadata:
  type: project
  modified: 2026-12-02T04:41:01.809Z
---

James, 26 Nov 2026: kids were leaving and re-entering Diamond Drop levels to reroll rare gem / monster spawns.

Fix 1 (PR #887, LIVE 26 Nov): the buried field has its own seed, kept in the save as `fields[level]` (Player.fields in shared/diamond/progress.ts, set in levelStart, shared/diamond/server.ts). Leaving a go unfinished (closing page) keeps it.

Fix 2 (PR #1121, 2 Dec 2026): pupils pressed the in-game "Leave this level" button (ends the go as a time-out, ~2 s per go) hundreds of times to reroll the Fablet Rose (1 pupil 686 goes in a day; 2,004 goes total vs ~300 normal; rate itself was fine ~1%). Now the field is only cleared when the go passed, or caught its rare gem or a monster (`newFieldAfter` in server.ts). (Rose take-back below.)

Spotting farming: diamond_levels rows per player per NZ day, median ended_at-started_at seconds.

Related: [[diamond-monsters]], [[diamond-menu]].

Rose take-back LIVE 2 Dec 2026 (James asked): 10 pupils with 20+ quick Leaves on 2 Dec (migration 20261202174730) + three other pupils for earlier days (20261202175916, PR #1122). Rose page, diamond-phoenix trophy + achievement removed; `Player.note {kind:'roseRemoved', resets}` shows once in the Gem Book, cleared by the `noteSeen` action. James chose to leave a pupil (9 quick leaves, 1 rose) alone.
