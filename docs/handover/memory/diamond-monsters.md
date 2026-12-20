---
name: diamond-monsters
description: Diamond Drop "Monster Dig" expansion (caverns 11-20, catch Maths Monsters, Monster Book) LIVE 25 Nov 2026 (PR #822), art painted + live (PR #829); finished
metadata:
  type: project
---

James, 25 Nov 2026: Diamond Drop expansion where kids catch Maths Monsters, unlocked by finding the Heart Diamond (ever, kept for good). Name: Monster Dig. Merged 25 Nov 2026 (PR #822, migration 20261125000400_diamond_monsters.sql).

What's in it: 10 caverns (levels 11-20, one new a day, reset at New Season), all 75 forms in tiers common/uncommon/rare/giant/ultra (ultras caverns 18+), shiny 1 in 64, wriggle = Hold on! question, Monster Book kept for good (own book, no link to Maths Monsters), Monster Lure + Net boosts, 7 achievements, Monster Book Trophy 15/40/75 + Full Book picture, 3 claw looks at 10/30/50 kinds. Plan: docs/DIAMOND-MONSTERS-PLAN.md.

Art painted 25 Nov 2026 via Remote Control on the PC (<James's PC folder>\Games Hub is served for RC, ComfyUI local) and merged PR #829. Configs docs/diamond-monsters-art/.

Prompt lesson (z-image model): naming what to leave out ("no monsters", "no octopus", "no silhouettes") draws it. Say what IS there instead ("a quiet, empty place ... nobody there"; "arcade claw machine grabber"). Trophy/heroic style puts a person on an open book; a closed book worked.

Gotcha: diamond_levels had checks for level 1-10 and the 4 old boosts; caverns failed with "mine couldn't be reached" until 20261125000900 (PR #833). Fake-service TS tests miss DB checks. Also new achievement_types rows need `how` and `tier`, and progress_access.test.sql counts all rows (283 after this).

Related: [[work-board]], [[home-art-plan]].
