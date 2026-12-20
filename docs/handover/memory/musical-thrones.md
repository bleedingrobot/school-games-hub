---
name: musical-thrones
description: Musical Thrones (Class Live activity thrones, musical chairs with thrones): James's answers 25 Nov 2026 NZ, files, status; plus the shared Class Live activities base (PR #832)
metadata:
  type: project
  modified: 2026-11-25T07:10:52.319Z
---

Thread "Build Musical Thrones class game", 25 Nov 2026 NZ. Plan docs/THRONES-PLAN.md, art docs/THRONES-ART-PLAN.md + docs/thrones-art/config.json (39 pictures), migration 20261125001100_classlive_thrones (inserts only).

James's answers (cards): fewer thrones every round; standing kids "Both" (3 right to rejoin, 3 in a row = Crown thief scroll to steal); win by crowns (1 throne, 3 golden, +1 dance tile, steal takes 1); free roam + dance tiles; four halls (castle, ice, jungle, pirate). Class Live test budget raised to 18 (2 per new map game, James 25 Nov).

Shared base (PR #832, migration 20261125000800_classlive_activities), built by this thread for the 5 parallel map games (Floor is Lava 1000, Thrones 1100, Colour Clash 1200, Ghost Tag 1300, Shark Bay 1400): table classlive_activities (id, name, moves, max_speed, reward_line); classlive_stats.extra summed from PupilReward.extra, counts as classlive_<key>. New activities only INSERT; never create-or-replace classlive_move/finish/counts/rules/here. See docs/CLASSLIVE-PLAN.md section 5.

Server: shared/classlive/thrones.ts (rules), thronesServer.ts (views + steps, given server.ts helpers). Music cuts out on the stop: src/games/classlive/thronesMusic.ts useMusicOn. Bella clips can be made in the cloud: Kokoro in ~/kokoro (curl from github releases works), `~/kokoro/.venv/bin/python -I scripts/voice-clips.py classlive`.

GAME LIVE 25 Nov 2026 NZ (PR #838; DB row + 4 trophies checked live). 8 music tracks done on JamesGaming (James's gaming PC) (branch thrones-art-inbox) -> PR #843 MERGED 25 Nov. 39 paintings LIVE (PR #847, 25 Nov). PR #844: thrones hidden during the music, appear at the stop away from pupils (scatterThrones, James asked what stops campers). Mimic thrones (eyes; touch one and it bites you = same as no throne; from round 2, 1-3 per round; painted mimic + mimic-bite in thrones-fx) LIVE 25 Nov (PR #857). ALL DONE. See [[four-corners]], [[classlive-changes]].
