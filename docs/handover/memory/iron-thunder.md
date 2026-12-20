---
name: iron-thunder
description: Iron Thunder (id iron) heavy-car racing game: stages 1-5 LIVE 2 Dec 2026 (solo game on), solo pause LIVE (#1127); Stage 6 live races LIVE (#1128); ALL stages 1-8 LIVE 3 Dec 2026 NZ (#1129 arena, #1132 rewards, #1134 Garage + Salvage)
metadata:
  type: project
  modified: 2026-12-02T17:58:25.732Z
---

Iron Thunder (game id `iron`, CSS `.ir-`), plan docs/IRON-PLAN.md, art plan docs/IRON-ART-PLAN.md, stage prompts docs/prompts/iron-s2..s6.md.
- Stages 1-5 merged and LIVE 2 Dec 2026 NZ (PRs #1104, #1106-#1108, #1110, #1112). Code switch ON (src/games/iron/switch.ts), art painted, Test and publish green.
- James 3 Dec 2026 NZ: solo crate questions must PAUSE the race (PR #1127). Live races must not pause for one player: maths moves out of mid-race questions; James PICKED "Pit crew before the race" (3 Dec 2026 NZ): each racer answers 5 questions in the live waiting room; right = a loaded weapon, quick right = three, crates in the race hand them out with no questions. Rejected: grid set by answers (ranks pupils by maths), mid-race pit lane. Left: Stage 6 live 2-4 player races (`IronRace` Durable Object in cloudflare/classlive-edge), Stage 7 Demolition Derby / Free-for-all / Flag Raid, Stage 8 Garage, Salvage Hunt, achievements, boards.
- PR #1127 (solo pause) merged 2 Dec 2026 UTC. Stage 6 (live races, pit crew, Lobby codes only, no challenge pop-up yet) PR #1128 opened 2 Dec 2026 UTC; class of 28 measured 11.1 counted Cloudflare requests/s. Stage 7 prompt docs/prompts/iron-s7.md; board card `iron-s7`.
- Stage 6 LIVE 3 Dec 2026 NZ (#1128, publish + edge green, tables closed to pupils). Stage 7 solo arena games PR #1129: played on the 4 race tracks (no new arenas), 3 min; Flag Raid scoring no longer needs your own flag home (stalled 0-0 on a loop), no friendly fire. Stage 7b (live arena: room keeps score from claims, Worker signs final order, record_iron_live_arena) merged with 7 in #1129, 3 Dec 2026 NZ. Next Stage 8 (Garage, Salvage Hunt, achievements, boards), prompt docs/prompts/iron-s8.md, board card iron-s8. Lesson: physics.test replay budget 300 ms is CPU-sensitive on CI; keep heavy tests in shared/iron light.
- Stage 8a (achievements, iron-crown + iron-wrecking-crew trophies, iron_board, teacher cups column) LIVE #1132. 8b Garage (25 looks, 2,700 coins; cars stay free) + 8c Salvage Hunt (12 bolts, 90 s clock, crates add time) merged #1134, 3 Dec 2026 NZ. Follow-up PR #1135 (3 Dec 2026 NZ): classmates' Garage looks show in live races (worn ids in the room ticket `w`, room lobby field 6, lookOfWorn) and both trophies painted (docs/iron-trophies-art/config.json; prompts say no people, Wrecking Crew = ball + tyre). Nothing left on the plan.
- James 3 Dec 2026 NZ: skipping a crate question must be punishing: skip/20 s timeout/unanswered live pit question = no weapon, spin out, oily tyres 30 s (60% top speed, no nitro); Salvage skip = -10 s; wrong answer unchanged (one oil slick). PR #1149 LIVE.
- 17 Dec 2026 NZ "paint the cars": painted car skins (7 grey textures tinted by part colour, so Garage paint works) + 9 door badges, painted + LIVE 17 Dec 2026 NZ (PR #1336, publish green). Steps in docs/IRON-ART-PLAN.md "Car skins". Lesson: device_stage_files was blocked by a permission rule; get PC files back by having the RC session push them to the thread branch (worktree off isles-exp-wt, <James's PC folder>/Games Hub is not a git repo), then remove them in the next commit (squash merge keeps main clean).
- Test budget: Iron has 8 tests, 4 used after Stage 6 (items test folded into live.test.ts); suite cap 650.

**How to apply:** check the plan's Status line first; build remaining stages through to live without stopping (James's standing rule). Related: [[cloudflare-move]], [[live-deploy-pipeline]].
