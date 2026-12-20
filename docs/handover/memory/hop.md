---
name: hop
description: Hop's Glow-worm Pond (skip counting, ages 5-7): plan file, branch, stage reached, key rule choices
metadata:
  type: project
  modified: 2026-11-03T23:48:02.493Z
---

Hop's Glow-worm Pond, sister game to Kiwi's Beanstalk (branch `beanstalk`). Plan: `docs/HOP-PLAN.md` on branch `hop`.

- Stage 0 plan done; shared skip-counting maths LIVE 4 Nov 2026 (PR #163, `skip10/5/2:up|next|back:N` keys in earlyFacts.ts).
- **Stage 1 done 4 Nov 2026**: `shared/hop/round.ts` (stepFor, makeRound, showRound), `play.ts` (replay), `progress.ts` (pondAfter, finishChallenge; copied from Beanstalk), 4 tests in `hop.test.ts`. Pushed to `hop`, nothing live.
- Step choice: Hop picks its own step from records (70% of up+next keys secure, back excluded), not via makeFocusPack; server must save `reached` step (never drops) and the round's hops at start.
- **Stage 2 done 4 Nov 2026**: `src/games/hop/` play screen with stand-in art drawn in code, trial backend, preview `preview/hop` (`npm run hop:single`), try-out page https://claude.ai/artifact/Pgag3omCMSV8rYnuNt7E33. `scripts/hop-art.py` ready (33 pictures); James paints on the gaming PC the evening of 4 Nov.
- **Stage 3 done 4 Nov 2026**: migration `20261104000600_hop.sql` (renumbered: main took 000500) (hop_progress with `reached` step, hop_rounds keeps the server-made hops), function `supabase/functions/hop` (not yet in FUNCTIONS), rules `shared/hop/server.ts`, `src/data/hop.ts`. Draft PR #168 (don't merge: it would deploy); CI green 4 Nov incl. hop.test.sql. New teacher_* functions must be added to security.test.sql's allowed list.
- **Stage 4, painted art and go-live done 4 Nov 2026 by James's local session**: PR #168 merged 04:30 UTC ("go live, switched on"; hop_enabled on by default). Art.tsx renamed HopArt.tsx.
- **Bella voice LIVE 4 Nov 2026** (PR #188): `src/games/hop/voiceLines.ts` lists all 312 lines, clips in `public/voice/hop/`, recorded with `scripts/voice-clips.py hop`. Publish first failed on slow Star Trader screen tests; #192 raised their wait to 5s.
- **Hundreds board helper** (James 4 Nov): `HundredsBoard.tsx`, a '100 board' button on the play screen, tap lights a number; LIVE 4 Nov 2026 (PR #197).
- Known: `src/teacher/TeacherShell.test.tsx` "lesson switch can't be loaded" fails on main too (not Hop's).
- Work board: prompts go to https://claude.ai/artifact/H9XZJbsYM8Dop3UamV9xnc (collection `prompts`: title, game, text, status ready/used, created, updated); doc `hop-stage-2` added 4 Nov. James's own copy (1M6n6…) is from another org and refuses writes. Related: [[work-board]].
