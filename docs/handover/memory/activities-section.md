---
name: activities-section
description: New "Activities" part of the site (13 Nov 2026); Order Up (order of operations, James doc "bedmas"): levels 1-3 LIVE for pupils 14 Nov 2026 NZ (PR #500); stage 4 next
metadata:
  type: project
  modified: 2026-11-13T06:09:04.079Z
---

James, 13 Nov 2026: wants a new part of the site, "Activities" (not games as such). The first one is order of operations, from his Google Doc "bedmas" (id 1hDLgfY7ewHxfCooOiXqWvUYEX6RivhBYc9JQPzwCYtg). Pupils tap the next step on a take-away bag, type the answer and the expression collapses. It has an order card (colour per rule), a ticket of working, mistake hints, a worked example on the first go, and 7 levels (left to right, × ÷ first, brackets, exponents, all together, place the brackets, diner word problems).

Plan: docs/ORDERUP-PLAN.md (PR #491, id `orderup`, migration 20261113000700; copy in /mnt/project-files/activities/order-up-plan.md) (7 stages, each live on its own). It reuses the existing order-of-operations skill (shared/maths/skillPacks/bedmas.ts, which has no exponents).

Asked on cards (13 Nov): James chose a SEPARATE Activities page from the top menu (home page stays games only); rewards = ACHIEVEMENTS ONLY (badges for levels, no points, no leaderboard). Game layer (James picked all four 13 Nov): grow your diner + loyalty stamps, fix the cook's mistakes, chef's special boss bag, optional Busy night queue. James: "the game should follow the activity": doc's maths steps lead, game layer built AFTER levels 1-7 and never changes the steps. Direction agreed; building from stage 1. Thread: "Plan the order of operations activity". Board prompt doc: activities-order-up-plan.

James, 13 Nov: "plan help for kids who need it" (now in the plan: help ladder, arithmetic help, fading help, reading support, teacher override). He also said to consult the game guide (docs/game-guide/) when building.

13 Nov evening: James picked layout A (order card left, bag middle, ticket right; mock-ups in /mnt/project-files/activities/mock-*.png). Art: James wants SOPHISTICATED art that appeals to Years 6-8, not childish (flat storybook/clay rejected). James CHOSE his "quirky" style (13 Nov): loose oily brush-painted caricature, lumpy noses, goggly eyes, gritty earthy colour with red pops, painterly blue sky (his reference image). Use it for all Order Up art; tries go on branch `orderup-art-inbox`. Art config is docs/orderup-art/config.json.
Progress 13 Nov NZ evening: plan PR #491, Activities page (hidden, ACTIVITIES_ON=false, src/activities/) PR #492, step engine shared/orderup/ PR #494 all merged. Next: stage 3 (server, migration, screens layout A). First quirky tries came out too soft/cute vs James's gritty reference; repaint with grittier words under way (tries2/ on orderup-art-inbox). Cook chef-2 good.
13 Nov: round 2 (tries2/) picks: card-1, chef-1 (or tries/chef-2), back-diner-2-still, bag-3-still, ticket-2-still ("quirky-still" style = no character words, for props). James then chose "grittier, from his picture": reference at docs/orderup-art/reference/james-quirky-style.png on orderup-art-inbox; RC brief to add optional style_image (IPAdapter/Redux) to game_art.py and paint tries3/. Waiting on Mac/PC to wake.

13 Nov NZ late: stage 3a server function + DB (migration 20261114000200_orderup.sql, tables orderup_progress/sets/bags, one request per bag) merged PR #497. Next: stage 3b screens for levels 1-3 (layout A), then turn ACTIVITIES_ON on. Art: RC on Mac training a style LoRA from James's picture on the PC, painting tries3/.
13 Nov NZ late: stage 3b screens + teacher part PR #499 (code switch orderupOn() off; preview: npx vite --config vite.orderup-preview.config.ts). Turning on next needs: ORDERUP_ON + ACTIVITIES_ON true, registry.test lists (activity has no group: exempt it), art.test NOT_PAINTED_YET or a card picture.
14 Nov NZ (13 Nov UTC 17:07): PR #499 (screens, teacher part) and #500 (ACTIVITIES_ON + ORDERUP_ON true, home card = round-2 card-1) merged: Order Up levels 1-3 LIVE. Next stage 4 (exponents/all together, new bedmas keys PR first). Board doc updated. Note: a stale node_modules/.vitest-cache can make art.test miss new home pictures locally.
