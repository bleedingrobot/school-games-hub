---
name: refactor-29nov
description: refactors: call guard #1033, games by folder #1034, preview config #1036, junior teacher parts #1039-#1042 (T4 waits); Dec shared-code items 1-8 (docs/plans/shared-code-dec/PLAN.md)
metadata:
  type: project
  modified: 2026-11-29T20:01:18.921Z
---

29 Nov 2026 NZ, thread "Decide whether to refactor Games Hub". Verdict: no big rewrite.

- PR #1033: `src/lib/calls.ts` `pollEvery` / `gated`; `scripts/network-timers.test.ts` fails a bare network setInterval unless marked `// gated: why`.
- PR #1034: registry finds `src/games/<id>/index.tsx` default exports (`order`, `on` fields); FUNCTIONS = every supabase/functions dir with entry.ts.
- James 30 Nov "Do 1 and 2 slowly and carefully":
  - 1) PR #1036: one `vite.game-preview.config.ts` (PREVIEW=<name>, PREVIEW_INLINE=1, SPECIAL table) for the 36 plain previews; 11 unusual previews keep their own config. Outputs byte-identical.
  - 2) docs/plans/teacher-shared/PLAN.md. T1 #1039 `teacher_junior_classes(target_class)` (one DB call); T2 #1040 `src/data/juniorClasses.ts` (Games tab 11 calls → 1); T3 #1041/#1042 all 11 junior games' teacher parts in `src/teacher/junior/<game>.tsx` on `parts.tsx` (no more src/pages/Teacher<junior>.tsx). Checked by before/after rendered HTML: identical.
  - T4 LIVE 7 Dec 2026 NZ (PR #1260, James's card OK): migration 20261207160847 dropped the 11 old `teacher_<game>_class` functions (0 calls in API logs since 30 Nov). A `drop function` migration goes live through the normal publish; no paste needed.
  - Item 6 (junior SQL "near-copies") checked 7 Dec: of 12 function kinds only `_last_played` and `_players_list` are true copies; the rest differ per game. Skipped on purpose (coordinator: go with the recommendation); plan closed in PR #1261. The Dec shared-code clean-up is FINISHED; don't re-offer item 6 unless James asks.

3 Dec 2026 review (James: "careful review, centralise/modular", build nothing, card posted). Ranked: 1 per-class readSettings uncached (src/data/classSettings.ts: ~40 identical teacher_class_settings calls on Games tab, ~40 on Progress); 2 Class Live pads' question open/close per pad (#1114 stuck-box fix only in Crew); 3 src/games/sounds.ts never resumes a suspended AudioContext (63 importers; 7 separate audio contexts); 4 daily turns/unlimited/double per game (#1139 touched 79 files); 5 supabase/functions entry.ts plumbing + client fetch block copies; 6 junior SQL near-copies (~100 fns); 7 PupilSitting 30 s heartbeat not on pollEvery, Trader/Clans art no size limit. Leave alone: QuestionModal, points cap, voice, quests/trophies, Goes.tsx, one-off teacher pages.

James 3 Dec "Do them all, slowly and carefully" (+ big game-guide update): plan docs/plans/shared-code-dec/PLAN.md. ALL LIVE 4 Dec 2026 NZ: 1 #1173, 2 #1178, 3 #1179, 7 #1180, 4 #1182, 5 server #1185 (_shared/admin.ts, settingsOf.ts), 5 browser #1187 (src/lib/gameFunction.ts), 8 guide #1190. Item 6 (junior SQL near-copies) waits on T4. ~25 older src/data files with differing fetch blocks left on purpose. Ladder-loop tests near the 20 s limit as the ladder grows (Goblin Storm fixed in #1187; Gem Keep save test also slow). James 3 Dec: OK to merge in school hours, one at a time.

Still parked (don't re-offer unless James asks): split huge files when next touched (Toon Flap renderer, Archery, Showdown Projector); the ~17 one-off teacher pages.

Lesson: a worktree's `node_modules` symlink got committed by `git add -A` in #1034 (fixed #1035, publish fix #1038 `ln -sfn`). Add files by path in worktrees.

See [[db-crash-26nov]], [[game-guide-review]].
