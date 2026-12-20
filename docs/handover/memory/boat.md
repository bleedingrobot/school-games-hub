---
name: boat
description: Paper Boat (id boat) rainy-street boat maths game from heybono's MIT paper-boat: build, PR, art
---
James, 19 Dec 2026 NZ: "Let build 18 Paper Boat" (second reuse shortlist), same treatment as Citty/Snack Hole/KleptoKitty.
- Source github.com/heybono/paper-boat (MIT, one HTML file). Ported almost line for line as ts-nocheck src/games/boat/river/river.ts (water shader verbatim); licence river/LICENSE-paper-boat.txt. Page prefix `.pb-`. Dev-only `window.__pb` = river state.
- Maths way A (KleptoKitty pattern, shared/boat): Bail out (sunk after 3 bumps), Lock gate (every 45 s, right = +5 lanterns + calm water, opens either way), Lantern bonus (x2), Boat Shed buys (10 looks). Voyage = 5 questions, 2 pts + 1/right.
- Migration 20261219063814_boat.sql: 8 achievements, Golden Boat Trophy (boat-trophy, 20 days), quests boat-daily/total (sort 362/363). Plan docs/BOAT-PLAN.md, art docs/BOAT-ART-PLAN.md.
- Built, painted (RC on JamesGaming (James's gaming PC), worktree C:\Users\Giant\Games Hub\boat-art-wt) and switched on in ONE PR #1441. 3 paintings repainted for made-up letters on signs; say "no letters, no signs".
- Redesign (James 19 Dec NZ: "15 levels that unlock daily ... endless made it too easy to buy boats, different currency, different rewards"), PR #1446: 15 voyages (river/levels.ts, seeded, harbour at the end, one new a NZ day), stars = harbour / half lanterns / ≤1 bump; lanterns ONLY from voyages (past best + 10 a new star), boat prices x1.6; endless = "Storm run" earning pearls for 6 flags + 6 wakes (code-drawn). No migration. Dev: window.__pbRiver + __pb.autoplay for autopilot test-sails (/tmp only).
- Gotcha: after new home-card art lands, vitest can keep a stale import.meta.glob; `rm -rf node_modules/.vite node_modules/.vitest-cache` fixes art.test.
