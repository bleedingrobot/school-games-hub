---
name: boostball
description: Boost Ball (id boostball) rocket-car football maths game from patch.gg KICKOFF (MIT): licence, design, build state, PRs
---

James, 17 Dec 2026 ~11:50pm NZ: "Final one" with https://patch.gg/games/blendi/kickoff/source (thread "Build a game from Kickoff"). He picked the name **Boost Ball** on a card.

Licence checked 17 Dec: repo https://git.patch.gg/blendi/kickoff.git (commit c1c0bc7), code MIT ("Copyright (c) 2026 Patch"), own art CC0, cars CC BY 4.0 (credits in public/boostball/CREDITS.md + home screen line), music/sky/grass CC0, Barlow font OFL. Panda + Sonniss sounds NOT usable (left out).

Build: id `boostball`, CSS `.bb-`, easy-maths, order 430. Engine vendored in src/games/boostball/engine (three.js, online/panda/menus stripped, CSS scoped `.kui`), assets in public/boostball (some textures shrunk to <400 KB). Maths: kickoff question (right = full boost), 4 maths pads a match (Turbo 8 s), Garage one question per buy. 4 cups x 3 rounds, 8 matches/day. Server can't replay (6-car 3 min = ~1.7 s CPU) so it checks time, goal cap, goals <= answered kickoffs. Migration 20261218042102_boostball.sql (renumbered twice as other games merged; incl. Pulse edit, century_turns_games written whole, class quests Daily Kickoff 2/day 5 of 7, Boost Week 8). Preview: PREVIEW=boostball npx vite --config vite.game-preview.config.ts. Garage car pictures rendered from the .glb models.
Painted via RC (one try): home card, 2 trophies x 3 metals, 2 quest banners. Lesson: "cartoon racing car" paints faces; say "toy rally buggy seen from behind, vehicle only, not a character".
Build PR #1377 MERGED 18 Dec 2026 NZ; switch-on PR #1383 (BOOSTBALL_ON true + What's new).
Gotchas: vitest cache in node_modules/.vitest-cache can keep a stale import.meta.glob after a merge adds a game dir: rm -rf it. In registry.test, a game whose code switch is off sorts LAST in the group/teacher lists.
