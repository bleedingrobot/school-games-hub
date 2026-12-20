---
name: reel-bay
description: Reel Bay (id reel) fishing maths game from Tidewater (MIT); LIVE 18 Dec 2026 NZ (PR #1367, #1381)
---

Reel Bay, id `reel`, 2D canvas fishing game round a NZ bay. Fishing rules ported from dgreenheck/tidewater (MIT, notice shared/reel/TIDEWATER-LICENSE.md) + 15 CC0 sounds. Plan docs/REEL-PLAN.md, contract docs/plans/reel/CONTRACT.md, art docs/REEL-ART-PLAN.md.

- Maths way A: server question per bite (strike) and per Tackle Shed buy. Teacher switches reel_enabled / reel_maths / reel_gentle.
- 22 catches (incl. gumboot), 5 spots, 4 times of day; no daily limit; points first 8 trips/day.
- Class quests reel-daily "Daily Catch" (1 trip, 5 of 7 days), reel-total "Big Haul" (8 trips), sort 270/271.
- Merged PR #1367 18 Dec 2026 NZ (migration 20261218035237_reel.sql); switch-on PR #1381. 34 paintings + Bella voice done. Pulse artifact has reel in all six queries.
- Music game-reel.mp3 (ACE-Step seed 42424, 88 s) LIVE 18 Dec 2026 NZ (PR #1386). Painted float, rod (upright, reel 0.24 up, axis 0.15->0.40 across), flying gulls, painted leaping fish; water overlay no longer covers painted backdrops (PR #1394, 18 Dec NZ).
- Fish log "?" cards say where/when each fish bites (PR #1421, 18 Dec).
- James 18 Dec NZ: "lacks replayability", wants way more catches (trash, mermaids, rares, albino, crabs in a Rock Pools area that must be unlocked). 43-idea vote page https://claude.ai/artifact/TF7UC7vytkaWXYR6U4TcJg (slug d4860126-79b5-4c27-8a50-5112382d394d, db `votes`, source /mnt/project-files/reel-ideas/). 3 unlock options (unlock-kinds/bottle/shed). James's votes 18 Dec 3:33pm NZ: YES to all 42 except "Class fishing contest" (No). All three unlocks Yes (any one opens the Rock Pools). Build all through to live.
- Expansion BUILT 18 Dec NZ: PR #1422 (branch claude/reel-expansion-1797562175; old project-thread branch can't be force-pushed). Plan docs/plans/reel-expansion/PLAN.md. 84 catches, migration 20261218154655_reel_expansion.sql (reel_clean_bay, 13 achievements, 4 trophies). 93 paintings + game-reel-pools.mp3 done. ALL LIVE 18 Dec ~8:15pm NZ (PR #1422 merged, Test and publish green). Trophy sorts 494-497. Shed buy question is a full-screen pop-up (reel.css `.rb-shed > *` rule must skip `.question-backdrop`).
- 19 Dec NZ: new spots gave "server is busy" (reel_start had its own 5-spot list); fixed LIVE PR #1444. A new spot needs both the table check AND reel_start's list.
- James, 18 Dec 2026 NZ: each new game adds 5 tests to the whole-suite cap (now 690, scripts/test-budget.test.ts + docs/TESTING.md).
