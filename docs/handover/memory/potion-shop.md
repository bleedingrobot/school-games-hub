---
name: potion-shop
description: Potion Shop (id potion, was "Honey Hive"), maths idle game: LIVE and on for pupils 29 Nov 2026 NZ (#999, #1000), wizard's challenge PR #1001
metadata:
  type: project
---

James, 29 Nov 2026 NZ: Cookie-Clicker-genre incremental game, "Endless clicking won't be a big part of it". Chose: Potion shop theme, keep for good (no season reset), keeps selling while closed (1% speed, up to 8 h).

- Plan: docs/POTION-PLAN.md + scripts/potion-sim.mjs (PR #995 merged). Plan page https://claude.ai/artifact/LE84wim7p6Dy4sjksi5Jxh.
- Code: shared/potion/ (config, engine, server takeTurn, handle), supabase/functions/potion, migration 20261129094442_potion.sql, src/games/potion/ (switch POTION_ON=false), preview `npm run potion:preview`.
- Key balance: 15 s magic per right answer (cap 10 min), else accuracy stops mattering.
- LIVE 29 Nov 2026 NZ: game + art (12 paintings, docs/POTION-ART-PLAN.md) + Bella clips + music game-potion.mp3 (#999), switched on + What's new (#1000), wizard's challenge (#1001). Left: moonstone decorations (plan), Pulse row (no scores rows; would need potion in pulse_plays), the "In development" sticker.
- Research: no open-source game worth copying (license/fit); own engine from Pecorella "Math of Idle Games".
- Lesson 29 Nov 2026: went live with "couldn't be reached" because `potion` was missing from FUNCTIONS in scripts/build-functions.mjs (new server functions must be added there or deploy.yml never deploys them). Fixed in #1001.

- 29 Nov 2026 NZ (PR #1004, LIVE): questions come from popping bubbles over the cauldron (popup; `open: true` restarts the question clock); reward per right answer doubled (20 s coins, 30 s magic, points every 3 right) per James "half the questions for the same reward"; floating "+N" per owned kind grows with the shop + burst/coin shower on a right answer (src/games/potion/Floaters.tsx).
- Lesson: never `merge -s ours` with main in the same command as the old branch: it silently dropped main's newest PR (fixed by restoring those files).
- 29 Nov 2026 NZ, all LIVE: +N floats up from each maker's picture + best buy counts wait-to-afford (#1006); phone coins bar sticky at top, "made" not "sold", Game boards Potion = coins-a-second board (potion_board/potion_speed, migration 20261129114126) with Achievements chip (#1007); RIGHT_PER_DAY = 100 cap enforced in takeTurn (429 day-full), slower wizard bubble 24 s (#1009).
- Test budget: potion area is at its limit (8 tests); fold new checks into existing it() blocks.
- 29 Nov 2026 NZ, LIVE: Most moonstones board chip (#1017); whole screen is now one painting of the workshop, Room A (#1020): makers on spots (SPOTS in PotionGame.tsx, wide + upright maps), Buy button under each maker, grey ghost of next kind, big cauldron bubbles in the middle, coins panel top left, best buy + "All makers" panel at bottom. Room B (other mock-up) not used.
- 29 Nov 2026 NZ, LIVE (#1021): header/HUD/moonstones inside the 16:9 room; on wide screens (min-aspect 3/2, 900px+) the makers list is always open down the right of the room (covers the round window, James liked that), wide spots moved left of it; iPad landscape keeps bottom bar below the painting.

- 2 Dec 2026 NZ: maker "Recipes" plan (PR #1126, docs/plans/potion-upgrades/PLAN.md): coin-only per-maker upgrades at 10/25/50/100/200 owned, bigger for cheap kinds (8,6,5,4,3,2,2,2x), cost 10,000x maker price at the count. James: moonstones ONLY for decorations, no synergies. James picked the bigger Recipes; LIVE 3 Dec 2026 NZ (PR #1126). Scroll icon is an emoji (no painting yet). Lesson: 400 owned is unreachable (1.15 cost growth); x2/x3 Recipes don't move cheap kinds (tower makes 1.3M x a cauldron).

- 3 Dec 2026 NZ, PR #1154: rare bubbles + Bubble Book (docs/plans/potion-bubbles/PLAN.md). 17 tiers 1:10 to 1:1,000,000 (James added 1:200, 1:750). James: they float up BY CHANCE and drift off if not popped, like the wizard (not one per right answer): chance every 10 s of server time from a per-pupil secret seed (Saved.rareSeed), visible 14 s; book in shop.found/foundOn; 3 achievements (potion_book). 17 paintings via RC on JamesGaming (James's gaming PC) (2 tries, picks in docs/potion-art/picks.json). Kokoro + rembg both install fine in the cloud container.
- 3 Dec 2026 NZ (PR #1155, LIVE): coins/speed/magic HUD drawn on the big cauldron, no box (James); magic bottle is now a horizontal bar; overrides at end of potion.css (.ps-room .ps-hud, --pot).
- 5 Dec 2026 NZ: late-game speed-ups (#1213) + Bubble charms (#1214): see [[potion-late-game]].
- 3 Dec 2026 NZ (PR #1156, LIVE): crazy bubbles: rainbow x2 bubble 1 in 15 per 10 s chance (~every 2.5 min; was 30, doubled by James #1157), no question, x2 for 60 s, stacks to x16 (crazy bubbles don't speed up themselves); rare chances now on a 625 ms fine grid (rareOpen); Bella calls out new-to-book rares as they float up.
