---
name: diamond-four-expansions
description: Diamond Drop Asteroid Mine, Burrow Boss, Jeweller's Bench, Dig Pet (17 Dec 2026): PRs, migrations, merge order, art
---

James, 17 Dec 2026 6:59am NZ, on the expansion card: "Do all these options" = build ALL FOUR through to live. Then: "plan achievements and trophies for all" (done: Asteroid 7 + Star Chart trophy, Jeweller 5 + Jewel Case, Pet 5 + Pet trophy, Boss 7 + Boss trophy). All maths from the pupil's ladder. Sunken Treasure still NOT to be built.

- Plans (PR #1291): docs/DIAMOND-ASTEROID-PLAN.md, -BOSS-, -JEWELLER-, -PET-PLAN.md.
- Asteroid Mine levels 31-40: LIVE (PR #1293, migration 20261217071618). lifetime.space, rocks section, starChartKinds.
- Jeweller's Bench + Dig Pet: LIVE (PR #1296; migrations 20261217073317_diamond_jeweller, 20261217073845_diamond_pets). Both gem coin perks go through engine gemBonusCoins (GemPerks {pet, jewel}), fixed at levelStart in goPerks.
- Burrow Boss: LIVE 17 Dec 2026 NZ, Test and publish green (PR #1298, migration 20261217080706_diamond_boss, levels 101-104, diamond_start allows 12 questions). Also fixes a #1296 bug: applyResult dropped bestLevel/bestStars/freeBoost for pupils with a pet.
- Each new diamond migration re-creates diamond_counts: always start from the newest body.
- Boss sim: weak-maths bots win Grumble ~13% a fight; watch real data, maybe ease.
- Art: ALL 89 pictures painted + LIVE (PR #1300, 17 Dec 2026 NZ). Jewel Case bronze/gold trophies are recoloured copies of the silver one (paintings kept a person in the glow). "kiwi" in a prompt gives kiwi-fruit faces: describe the bird. Mole-paw + worm-hook claws have a small lantern (kept). Painted via Remote Control on JamesGaming (James's gaming PC) (C:\Users\Giant\Games Hub), configs docs/diamond-{asteroid,jeweller,pet,boss}-art/.
Related: [[diamond-fossils]], [[diamond-monsters]].
