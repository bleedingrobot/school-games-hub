---
name: trader-ideas-32
description: 32 new Star Trader ideas vote page (ships, pirates, places, gear...), 17 Dec 2026 NZ
---

James, 17 Dec 2026 NZ: "what else could we add to star trader? new ships new pirates? lots of ideas". Ideas only, build nothing until he picks.

Page: https://claude.ai/artifact/JSbFNBykVexJozLrpqmjTP (slug 8d3e0eae-946a-474a-b342-07a41a3d42e2). Source /mnt/project-files/trader-ideas/index.html. Votes in its db, collection `votes`, doc per idea id {vote: yes|no|"", comment, at}; owner-only writes.

James, 17 Dec: if new ships are added, players must pick which ship to fly per trip, with ship categories so kids know what each is good for -> added idea #1 `hangar` (keep every ship, pick per trip; types Hauler/Fighter/Scout/Sneak/All-rounder with Cargo/Fight/Speed/Sneak bars; "Best ship" hint on quests). Treat as required with any new ship.

Idea ids by group: ships hangar, dragonfly, stag, moth, queen, paint; pirates mines, phantom, armada, kraken, cutlass, patrol; places cove, wormhole, nebula, wreck, mine; gear tractor, cloak, scanner, crew; forge whales, silly, visitors; events events, nova, siege; class station, armadaboss, gifts; collect relics, ranks, pets.

James's votes 17 Dec 2026 NZ: YES to all except scanner (No: "already covered with the games suggestions"), station (No), armadaboss (No). 30 Yes.

Alien invasion late-game expansion (James 17 Dec: plan it, must be unlocked late game): 33-idea vote page https://claude.ai/artifact/Spq5cnkmSUkRvPUXVgx81H (slug d1220dc5-bf93-4d14-b25a-e59062fdcc94, db `votes`, source /mnt/project-files/trader-aliens/). Proposed unlock: beat Rust-Beard + high Captain rank + big ship, then Decode quest. Not built. James's votes 17 Dec: YES to all except truce, front, sectors (No: no pirate truce, no whole-school/class parts). 30 Yes. Prompts card `trader-aliens-build`.

Prompts board card `trader-ideas-build` (ready) to build the Yes picks. Related: [[trader-quests-4]], [[trader-flight-ideas]], [[star-trader-forge]].

BUILDING (James "start this work" 17 Dec NZ: all Yes picks of both sets, with achievements/trophies, art via RC): plan docs/plans/trader-frontier/PLAN.md (PR #1305), stages A.1-A.9 then B.1-B.6, one PR each, Status line in the plan. A.1-A.9 ALL LIVE 17 Dec NZ (PRs #1307, #1309-#1315, #1317 gifts via trader_gifts + trigger). B.1-B.6 ALL LIVE 17 Dec NZ (#1318, #1319, #1320, #1323, #1325, #1328, #1331): aliens, occupied planets, the Rift, alien tech + Glim Skimmer ship + codex, Alien Forge pack + raids, Hive Queen + Peace/Victory. Each stage's details are in the PLAN Status line. Feats base: Game.feats -> measures trader_feat_<key>, trophies via trader_feat_rules. Each stage bumps the achievement count in supabase/tests/database/progress_access.test.sql (519 after B.6). trophy_types.id max 24 chars (check constraint).
ART PAINTED + LIVE 17 Dec NZ (PR #1356): 187 pictures, 25 repainted; ship PAINTED points, hold decks, TROPHY_ART wired. Weak ones fixed by hand LIVE (PR #1359): 3 bronze trophies hue-shifted, party-hat ring made as soft bands, hive-2 bottom mirrored. Sirens ('siren' sound) + invasion track game-trader-invasion.mp3 LIVE 17 Dec (PR #1358). Whole frontier/invasion build FINISHED. Bella reading invasion news LIVE 17 Dec (PR #1338): 29 clips public/voice/trader-news, src/games/trader/newsVoice.ts maps news lines (names dropped) to clips; a new news kind needs a line there (voice test counts addNews/invasionNews calls).
