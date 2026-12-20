---
name: monsters-alien-world
description: Maths Monsters alien world (second world after finishing Earth) ideas vote page, 17 Dec 2026 NZ
---

James, 17 Dec 2026 NZ: expand Maths Monsters into a new alien world where all monsters are alien types; it must only unlock once the current world is completed. Big brainstorm, build nothing until he votes.

Page: https://claude.ai/artifact/3rsrBWCTUHaQKFB5kVsMfc (slug 17290ee7-0356-4340-a992-2219e15742ff), 41 ideas. Source /mnt/project-files/monsters-alien-world/index.html (copied from the trader-aliens page). Votes in its db, collection `votes`, doc per idea id {vote: yes|no|"", comment, at}; owner-only writes.

Proposed "world complete" (from code): 6 Tower badges (shared/monsters/world/areas.ts) + 3 giants woken (quests/giants.ts: snorumble, drowsea, yawnberg) + `finale` quest done (quests/quests.ts, Teacher's big question).
Proposed alien types: Goo > Plasma > Crystal > Gravity > Spore > Void > Goo; Earth vs alien neutral plus buddy types. Kept distinct from Star Trader alien invasion (friendly aliens, no invasion).

Idea ids: complete teaser meteor rocket launch pad | landing swamp canyon float fungi plasma dark | wheel mix book silly glitch | cosmic cap helmets | domes sleepers zib keeper daily | balls boots market eggs | door puzzles | story weather stretch | achieve trophies title board | music teacher.

James's votes 17 Dec 2026 11:48am NZ: YES to all 41. Building: plan in docs/plans/monsters-alien-world/PLAN.md (Status line = truth). Stages AW.1-AW.9 LIVE (#1322 … #1337); AW.10 achievements/trophies/boards/teacher switch LIVE 17 Dec (PR #1339, main green; PLAN Status still says "in PR", fix in the AW.11 PR) (migration 20261217124659_monsters_alien_rewards.sql). AW.11 art: James 17 Dec ~12:37pm NZ paused ALL gaming-PC painting while he uses it; "get everything ready to paint tonight". Ready: docs/plans/monsters-alien-world/ART.md (324 pictures + 3 music tracks, Tonight's run section, loose ends) + scripts/monsters-alien-paint.py (one try each, --only/--list). Painted 17 Dec ~3:30pm NZ (James freed the PC): raw PNGs + music takes on branch monsters-alien-art-inbox (never merge); clone on PC is Games Hub\alien-art. All wired in PR #1355 (AW.11), LIVE 17 Dec ~6:20pm NZ, main green. WHOLE ALIEN WORLD FINISHED (PLAN Status still says AW.11 "in PR"). Map parts are NOT committed (82 MB): rebuild with monsters-map-paint.py planet-parts from the inbox branch. Left: scene-blast-off unused; dome rooms use code stand-ins for door/portholes/ladders. One PR per stage on branch claude/project-thread-ocvvud. Monsters test budget full (10): fold asserts into existing tests. Related: [[monsters-ladder]], [[monsters-puzzle-art]], [[trader-ideas-32]].
