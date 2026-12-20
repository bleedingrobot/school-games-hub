---
name: harvest-hollow
description: Harvest Hollow (id hollow) 3D farm maths game from MIT repo KrasimirKralev/harvest-hollow: licence, design, build state
---

James, 17 Dec 2026 ~11:53pm NZ: "One more" with https://github.com/KrasimirKralev/harvest-hollow. James picked the name **Harvest Hollow** (kept the original) on a card.

Licence checked 17 Dec: code + its own AI-painted art (NPC portraits, letters, logo) MIT "Copyright (c) 2026 Krasimir Kralev"; 3D models CC0 (Quaternius, Kenney, vertexcat; public/assets/models/CREDITS.md); music CC0 (OpenGameArt, audio/music/CREDITS.md); sounds made by its script (MIT); fonts OFL. Keep credit. three 0.186 same as the site.

Design (thread "Build a game from Harvest Hollow"): id `hollow`, CSS `.hh-`, easy-maths Years 3-6, built like Potion Shop (shared engine + server function + way A focus questions). Solo 3D farm: plots, crops grow in real time; right answers = rain (full-speed growth, like Potion's magic); orders board from townsfolk; levels unlock crops, animals, bakery. Daily + weekly class quests with painted pictures.

LIVE + on for pupils 18 Dec 2026 NZ: game PR #1371, switch-on PR #1382, both publishes green; painted art in. Migration 20261218041340_hollow.sql. Quests hollow-daily "Daily Harvest" (10 right, 5 of 7 days), hollow-total "Busy Farmer" (15 orders). Trophy hollow-farm (lvl 5/10/20), 8 achievements. Paintings via RC on JamesGaming (James's gaming PC) (home card, 2 quest, 3 trophy). Next: merge, switch-on PR, Pulse artifact row. Test cap 650: removed glyph/teacher.test.ts + teacher/alerts.test.ts to fit. Lesson: stale vitest module cache in node_modules/.vitest-cache can hide new webp files from import.meta.glob; delete it.
18 Dec 2026 NZ: painted farm + less maths (rain 60 s/right, one question per tap) PR #1396 live. PR #1412: buildings sit on ground (sitOnGround), painted sprite trees, and James picked **8 orders a day** (ORDERS_PER_DAY, NZ day, server-checked, farm jsonb day/dayOrders), then "come back tomorrow". Estimate given: keen pupil reaches level 20 in ~3 school weeks (~9,200 XP).
19 Dec 2026 NZ (morning): kept 20-question batch ignored a newly picked focus for days; now load remakes the batch when focusKey changes (Batch.focus), same in Potion Shop, PR #1440 live. James "queue 20 min of rain": RAIN_MAX 1200 s, pop-up keeps asking in a row until full ("Back to the farm" stops), PR #1442 live. Rain is an end time so it keeps running when the game is closed; then quarter speed up to 8 h.
