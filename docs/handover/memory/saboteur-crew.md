---
name: saboteur-crew
description: Glitches (was Saboteur Crew; Class Live hidden-role game, id crew): ALL LIVE 25 Nov 2026 NZ: game PR #863, 30 paintings + 2 tracks PR #865
metadata:
  type: project
  modified: 2026-11-25T11:35:27.384Z
---

Thread "Plan Saboteur Crew class game", 25 Nov 2026 NZ. Plan docs/CREW-PLAN.md merged (PR #860). GAME BUILT + MERGED 25 Nov 2026 NZ (PR #863; migration 20261126000200_classlive_crew, 3 trophies, classlive_crew_move, Bella clips). Not in AUTO_ACTIVITIES (set-time games). Sliding doors dropped. Art plan docs/CREW-ART-PLAN.md (30 pictures + crew-factory[-hot] music) made via Remote Control on JamesGaming (James's gaming PC), LIVE in PR #865. Repainted on James's "Repaint" (PR #866, 25 Nov): broken machines painted over the working ones (img2img, so game_art.py won't reproduce them), busier floor, hot track remade (~158 bpm). Paint sprayer and recycler sparks are faint. Left: balance tuning after a class plays it.
Gotcha: a new Class Live trophy set needs the counts in supabase/tests/database/progress_access.test.sql (lines ~78, ~135) and any new RPC in security.test.sql's list.
Preview: npx vite --config vite.classlive-preview.config.ts, ?pretend=16.

James's 21 card answers (all in the plan): hidden team called **Glitches** (rest = Crew); one map, **robot factory**; 1 Glitch per 8 pupils; **Glitches do no maths** (fake jobs on their pad, jams earn their points); delayed jam (4 s); fixes fill a bar (2 or 3 answers); daily jobs fill a power bar; **meetings called by the teacher only**; 40 s out-loud talk; secret vote on pads, counts only; voted off = helper drone; kind reveal straight away; Crew win at full power bar or all Glitches off, Glitches win with 4 jammed or time out; 4 min rounds; lights out from round 3; crew power-ups by round; big screen shows whole map, roles hidden; all years; usual Class Live rewards; Bella as the factory computer.

Build prompt on the Prompts board: doc `crew-stage1`. See [[ghost-tag]], [[four-corners]], [[musical-thrones]].

26 Nov 2026 NZ (James): game RENAMED "Glitches" everywhere (id stays crew; roles still Crew/Glitches). Every player gets a fun unique factory name per game (crewNick, game.mine[id].nick, "Turbo Toaster"), shown instead of real names everywhere in the game; pupils' maps show coloured dots with those names; sparking machines glow/flash. LIVE 26 Nov 2026 NZ in PR #871, migration 20261126000400 (replaces classlive_crew_move: spots [x,y,kind,name,colour]). Screens page: https://claude.ai/artifact/SNFxJ5Ft17QNyyxwHxoZSo (reshot as Glitches 26 Nov); Class Live gallery entry renamed and reshot too.
