---
name: monsters-ladder
description: Maths Monsters moved onto the maths ladder (26 Nov 2026) + rare/shiny fanfare (PR #907) and type wheel beside the menu
metadata:
  type: project
  modified: 2026-11-26T06:42:44.953Z
---

26 Nov 2026 (James): Maths Monsters asks every battle question from the pupil's maths ladder / focus, like the other games; monster types no longer stand for a maths topic (they only decide strong/weak).

How: MonstersPlay loads `my_ladder()` (fetchMyLadder) and builds one `makeFocusPack` per visit; BattleScreen `ladder` prop. Each step reports `{ topic: 'ladder', key, parts, params, given }`; server `shared/monsters/save/verify.ts` rebuilds it with `solveClaim`, answers are recorded per ladder pack (packIdOfKey) and move the ladder place. Old topic/band questions stay only as a fallback (ladder failed to load, test page) and for old queued saves. Teacher "Topics on" chips replaced by a note (topic column `monsters_topics` still in DB, unused).

Same day, PR #907 LIVE: big fuss when a rare / ultra rare / shiny wild monster appears (`src/games/monsters/RareArrival.tsx`, `rare-arrival.css`, sounds rare/ultra/shiny/shiny-max), and the "Who is strong against who?" wheel left of the map menu.

27 Nov 2026 (James, PR #948): ONE "Power up!" question per battle for every battle (wild, trainers, Tower leaders, giants; before only random wild). Right = every attack x1.25 (quick x1.4) that battle, wrong = normal hits + answer shown. Catching still asks its own question. Old per-attack saves still check.

27 Nov 2026 (PR #977): all player-facing text that said each type asks its own maths (area signs, Tower guides/trainers, Hermit, Hine, Harbour Town teacher, start screen, How to play, teacher switch note) rewritten for the ladder. Map text lives in BOTH shared/monsters/maps/*.json and scripts/monster-maps/*.mjs (they had drifted; edit both).

28 Nov 2026 NZ (James, PR #985): knocked-out monsters that fought a foe still share its exp (`faintedShare` on BattleSetup, set by wild/trainer/giant setups; saves without it replay with the old alive-only rule). Bench monsters get none.

Related: [[ladder-y6]], [[diamond-monsters]].
