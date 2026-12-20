---
name: cinderwatch
description: Cinderwatch (id cinderwatch) 3D tower defence maths game from MIT repo kevintngo/cinderwatch: picks, design, build state
---

James, 17 Dec 2026 ~11:50pm NZ: "Another one" with https://github.com/kevintngo/cinderwatch (MIT, keep credit; three.js r170 in it, site already has three 0.186). James picked the name **Cinderwatch** (kept the original name) on a card.

Design (thread "Build a game from cinderwatch"): id `cinderwatch`, CSS `.cw-`, easy-maths, Years 3-6. A battle = one land (5 waves, boss on wave 5); 5 lands (Ashen Pass, Frostfall, Mirefen, Emberscar, Duskmesa) unlock in order. Building or upgrading a tower needs one right answer (way A, server-marked; wrong = no build, gold kept). AI commander removed. Daily + weekly class quests with painted banners.

LIVE 18 Dec 2026 NZ: build + painted art PR #1369 (migration 20261217235154_cinderwatch.sql, plan docs/CINDERWATCH-PLAN.md), switch-on PR #1372. Engine is the original JS in src/games/cinderwatch/engine/ run in an iframe; after any engine edit run `node scripts/cinderwatch-engine.mjs` (test checks public/cinderwatch/ matches). Hosted: 20 s calm start, 1x/2x speed. Pulse dashboard artifact's six queries include cinderwatch_battles + games row. Art painted via RC (one try; map repainted once because it painted real Earth, config prompt now says "not planet Earth"). Local gotcha: node_modules/.vitest-cache keeps old import.meta.glob results; delete it if a new picture "isn't found".

15 MORE LANDS LIVE 18 Dec 2026 NZ (PR #1398, James "15 more levels"): lands 6-20 Mossvale..Embercrown, engine looks in engine/src/29z-lands.js (deriveBiome from an original biome + renamed/tinted boss via bossName()), difficulty LANDS[].level (max 12), migration 20261218093812 (lands 1-20, 5 achievements, trophy cinderwatch-twenty "Beacon of Twenty"). Painting lesson: "Ghostlight" in a prompt paints a ghost; config now avoids it.

Also LIVE 18 Dec NZ: crisper graphics (#1401, iPads full quality), game pauses while tower menu open (#1407). ONE NEW LAND A DAY LIVE (#1409, James "change cinderwatch to one level per day"): progress land `wonOn` (NZ day of first win), next land opens the next NZ day, server refuses early start; replays free; old saves without wonOn stay open. Cinderwatch in UNLIMITED_GAMES LIVE (#1414, migration 20261218114226): Unlimited today opens the next land straight away; Double Turns Day = two new lands.
