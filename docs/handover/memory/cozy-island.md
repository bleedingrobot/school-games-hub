---
name: cozy-island
description: Cozy Island (id cozy) 3D island maths game from MIT code by juw12: licence, design, build state
---

James, 17 Dec 2026 ~11:55pm NZ: "Last one" (juw12's GitHub profile), then pointed at https://juw12.github.io/p/cozy-island/. James picked the name **Cozy Island** (kept original) on a card.

Source: github.com/juw12/portfolio, folder cozy-island/ (source/app/src/*.js, plain JS IIFEs on window.Cozy + window.THREE r15x). MIT "Copyright (c) 2026 Juwen Lie": keep credit. All 3D and sound made in code (no asset files). Drop: village server (online.js), desk mode, Unity/Blender parts.

Design (thread "Build Cozy Island maths game"): id `cozy`, CSS `.ci-`, easy-maths. Vendored island code under src/games/cozy/island/; maths (way A, server-marked, Potion Shop pattern) when you land a fish, harvest, cook, log a bird. Daily + weekly class quests.

Built 18 Dec 2026 NZ: game PR #1376 (migration 20261218012309_cozy.sql, plan docs/COZY-PLAN.md), switch-on PR #1378. A visit = 6 maths moments (2 pts + 1 per right). Home card + 2 quest banners painted via RC (one try, all kept). Part 2 LIVE 18 Dec (PR #1387): Cozy Island Cup trophy (20 different days, painted 3 metals), game-cozy.mp3 music, achievement/trophy pop-ups, upright-iPad toast fix. Achievements stay emoji in shared medallions (no per-badge paintings exist site-wide). Looks-better LIVE 18 Dec (PR #1400, James "paint cosy island so it looks better"): 50 painted collectables (fish/birds/dishes/plants, src/games/cozy/art/, config docs/cozy-collect-art) in journals + new-find toasts, painted loading cover. Painted island + labels LIVE 18 Dec (PR #1404): 10 tiles (docs/cozy-paint-art) on the low-poly island via island/paint.ts triplanar shader; floatTag click labels at every spot (James wants a click hint wherever kids must act); tea cup only shown while there is tea; 🏆 Goals panel (Goals.tsx, keep in step with migration achievements). Painted distance LIVE 18 Dec (PR #1417): island/sky.ts rings of painted mountains/hills/islands + 9 clouds (docs/cozy-sky-art); prompt lesson: say "no reflections, no beach, no shore" or it paints sea under the land. Gotcha: in plpgsql `on conflict (player)` is ambiguous with a `player` parameter; use `on conflict on constraint cozy_saves_pkey`.
