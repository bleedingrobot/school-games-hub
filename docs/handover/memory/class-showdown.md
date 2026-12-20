---
name: class-showdown
description: Class Showdown (id showdown, live whole-class boss game): stages 1-6 LIVE 23 Nov 2026 (PRs #765-#774), on for every class; stage 7 arenas Sky Climb, Island live; all 6 arenas LIVE with painted art (#796), How to play screen (#794), harder boss (#792)
metadata:
  type: project
---

Class Showdown (docs/SHOWDOWN-PLAN.md, plan PRs #763/#764, all decisions answered by James 23 Nov 2026).
- Stage 1 rules + simulator: PR #765 merged 23 Nov 2026. Boss health tuned to ~80% wins.
- Stage 2 server/live: PR #766 merged 23 Nov 2026. Server steps in shared/showdown/server.ts (edge fn `showdown`, tests and the preview share it); compare-and-swap saves on room version; feed teacher-only; join pop-up via hub_here; test page `npx vite --config vite.showdown-preview.config.ts` (?pretend=30&mode=). Code switch src/games/showdown/switch.ts OFF until stage 4.
- Stage 3 screens: PR #767 merged 23 Nov 2026 (Projector.tsx, Controller.tsx, audio.ts, voiceLines.ts; preview toggle Be a pupil / Big screen).
- Stage 5 PR #770 merged 23 Nov 2026: rewards (points + chest to Goblin Storm/Archery), 8 achievements, 4-boss roster, Again?, on for every class. Migration 20261124000500.
- Stage 6 Gold Rush PR #774 merged 23 Nov 2026: shared/showdown/goldrush.ts is the model for new arenas (arena checks in Projector/Controller, SeamPicker.tsx); Gold Rush wins send done.roster=false (no roster row, no boss achievement). Migration 20261124000600.
- Test budget 14 (stage 6).
- All 60 pictures painted 23 Nov 2026 and copied into src/games/showdown/art/paint/ (+ home card) in the stage 4 PR. Questions leave out untimed ladder skills (James 23 Nov).
- James 23 Nov: other whole-class games will be built in a separate thread reusing Showdown's live server/controller; keep those parts reusable and documented.
- Art: docs/SHOWDOWN-ART-PLAN.md + docs/showdown-art/config.json (50 pictures); painted on JamesGaming (James's gaming PC) (ComfyUI 127.0.0.1:8188) via Remote Control into C:\Users\Giant\Games Hub\showdown-art-out\, fetched from there.
- James, 23 Nov 2026: wants flashy, immersive graphics/animation; wants cheap parallel helpers (Sonnet/Haiku) to speed things up; keep going through ALL stages without stopping, resume if usage runs out; controller must work on MacBook Chrome too (keyboard typing).
- James, 23 Nov 2026 NZ: don't wait on him for decisions at all, make the best call and keep working (no decision cards for routine choices). PC may push art batches straight to the branch (said yes 23 Nov).

**How to apply:** next stage prompt is docs/prompts/showdown-s<N>.md and on the Prompts board as `showdown-s<N>`.
- James, 24 Nov 2026 NZ: said stop after current games; then said "Do it" for Stage 7 (4 arenas, one PR each, art on his PC, Bella voice, to live). Whole-class individual race still not wanted.
- Stage 7: Sky Climb LIVE PR #783; Shrinking Island PR #785 (island.ts, RoomView.island); art for all 4 arenas in config, painting on PC (RC paused on usage limit 24 Nov, resumes itself). Sky Climb (skyclimb.ts; arena words table src/games/showdown/arenaWords.ts = one entry per new arena; migration 20261124000900 allows skyclimb/island/hill/auction). Next Shrinking Island, King of the Hill, Auction House. Test budget 16.
- 24 Nov 2026 NZ, first real class round (19 pupils, solo) hung at the end: Supabase Realtime rate limit dropped postgres_changes on the room row. Fixed in #787: iPads poll `look` every 2s instead of watching the room row (keep it that way; never add per-iPad postgres_changes on busy rows). Also role calls on iPads, announcer gap rules (1.8s gap, 8s no-repeat).
- PR #789: King of the Hill + Auction House + 59 Bella narration lines (NARRATION/ARENA_CALLS/TAKES in voiceLines.ts) + pitch variety and per-arena hit sounds. Test budget 18. Solo/team layouts use stage classes sd-p--solo / sd-p--aucteams.
- 24 Nov 2026: iPad boss animations (#790); harder boss tuned to real classes (#792: bots think 0.6x, REAL_CLASS_PACE 1.3 in bossHealth.ts); How to play screen before every round (#794, howToPlay.ts); stage 7 painted art LIVE (#796, picks in docs/showdown-art/picks.json; PC pushed PNG tries to branch art/showdown-stage7, tidied here with a fresh ~/.cache/rembg-venv). Stage 7 finished.
