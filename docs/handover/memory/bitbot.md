---
name: bitbot
description: Neon Jump neon robot maths platformer (id neonjump, hero Bit Bot): built R1-R6 and merged PR #1014 29 Nov 2026 NZ, on for pupils
metadata:
  type: project
  modified: 2026-11-28T23:55:10.218Z
---

29 Nov 2026 NZ: James asked for a side-scrolling robot platformer in a neon magenta/cyan circuit style (his two pictures), 10 levels getting harder, items to collect; plan only, show art. Also: follow full-window and flashy-animation rules.

- Plan: docs/NEONJUMP-PLAN.md (older route, way A maths: charging-station questions, answer doors from level 3, no game over (+3 s and beam back), medals by time, items: energy bits / 3 data chips / golden gear / power core, looks-only Workshop, bosses Glitch King L5 and Mega Core L10). Stages R1-R6.
- Concept art: 8 pictures painted via RC on JamesGaming (James's gaming PC) (local ComfyUI 127.0.0.1:8188, Z-Image Turbo graph), webp in docs/neonjump-art/concept/, full-size tries in project files bitbot-concept/. Boss came out blocky rather than floating cubes.
- Plan page: https://claude.ai/artifact/72nHJzbd3XwwSMFtDhsY6D. Prompts board doc `bitbot-r1` (ready).
- James picked the name Neon Jump 29 Nov (robot stays Bit Bot). James picked one new level a day (Toon Flap opensTomorrow; in UNLIMITED_GAMES). "circuit" id is taken (Circuit Racer), hence neonjump.

Related: [[art-fetching]], [[toon-flap]].

BUILD started 29 Nov 2026 1:08 pm NZ (James "Build it"): contract docs/plans/neonjump/CONTRACT.md; migration 20261129131136_neonjump.sql (level ids "1".."10"; 15 achievements; trophy neonjump-core "Neon Jump Trophy"; neonjump_board "Fastest robots"; quests neonjump-daily "Daily Jump" 2 finishes 5/7 days, neonjump-total "Neon Week" 10 finishes). James added (1:17 pm): more achievements, trophy, leaderboard, daily+weekly class quests. Art + music (game-neonjump.mp3, game-neonjump-boss.mp3) painted via RC on JamesGaming (James's gaming PC) into art-inbox/neonjump/.

MERGED 29 Nov 2026 ~2:55 pm NZ: PR #1014 (all R1-R6, on for every class, migration renamed 20261129144003_neonjump.sql). Pulse: counted from neonjump_runs finishes (excluded from scored_games). Leftovers: boss-pad QuestionModal overflows at 844x390 sideways phones (shared code); first fall in L1 still costs 3 s; levels tuned by bot, not yet by children.
29 Nov ~3:20 pm NZ, James's play-test fixes LIVE (PR #1018): crossing a station's column at ANY height docks (particle beam from station top to map top); 10 goes a day (RUNS_A_DAY, Unlimited today lifts it, map shows goes left; counts every started run incl. new level); finish sets guideDone + retries on save-version clash (guide save raced it).

3 Dec 2026 NZ: level 4 gear-room ledge was 7 tiles up (jump+double ~6.7, kids couldn't reach): lowered to 5 + 4 (PR #1148, LIVE). New shared/neonjump/reach.ts `kidReach` checks every item, `=` platform and portal with ordinary jumps (rise 3/5, gaps 5/7); neonjump test fails on anything out of reach. The bot alone isn't enough: it does frame-perfect jumps.

9 Dec 2026 NZ: "hero vanished at the boss" (L5): camera locks to the arena, but a bump before the first pad dock beamed back to the last station outside it. Fix LIVE (PR #1263): entering the arena makes the pad the beam-back point; camera locks only while Bit Bot is in the arena.
