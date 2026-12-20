---
name: diamond-fossils
description: Diamond Drop Fossil Dig (beds 21-30, Fossil Museum, Fit the bone) LIVE 4 Dec 2026 NZ (PR #1169); Rare Bone Book (8 finds, rarest Lily White Bone) LIVE 4 Dec 2026 NZ (PR #1177); Sunken Treasure NOT to be built
metadata:
  type: project
  modified: 2026-12-03T15:56:44.136Z
---

James, 4 Dec 2026 NZ: asked for Diamond Drop expansion ideas (10 offered: Sunken Treasure, Fossil Dig, Jeweller's Bench, Gem Market, Burrow Boss, Class Dig, Daily Seed, Asteroid Mine, Dig Pet, Map Pieces) and picked **Fossil Dig**.

Plan: docs/DIAMOND-FOSSILS-PLAN.md (PR #1160, merged 4 Dec 2026 NZ). 12 skeletons (Moa halves ... Megalodon twelfths, NZ ones included), bones are unit fractions, Museum labels show the simplest form, a "Fit the bone" fraction question once per new bone by year, Golden Ammonite as the shiny, Bone Box swap, 6 stages.
Unlock DECIDED (James 4 Dec): pass cavern 20. Fit-the-bone questions KEPT (James 4 Dec). Bone Box swap kept.

Other ideas from the list are still unbuilt; Sunken Treasure was the runner-up recommendation.

Related: [[diamond-monsters]], [[diamond-menu]], [[diamond-fullscreen]].

**Sunken Treasure (levels 31-40, after Fossil Dig)**: James asked 4 Dec 2026 NZ. His rule: ALL its maths comes from the pupil's ladder (like Maths Monsters), and he liked the treasure map + grid coordinates (A-H x 1-6, aim the claw at the clue square). Plan docs/DIAMOND-TREASURE-PLAN.md (PR #1161). Diamond Drop levels 1-30 ALREADY ask ladder questions (makeRunQuestions -> makeFocusPack uses the ladder when the class has it on and no teacher focus); I wrongly said otherwise on 4 Dec, fixed in the plan.

James, 4 Dec 2026 5:03am NZ: "Don't build sunken treasure". Plan stays in docs as an idea only; do not build or offer it unless he asks.

**BUILT + LIVE 4 Dec 2026 NZ** (PR #1169, migration 20261204055608_diamond_fossils, painted art in src/games/diamond/art/paint/fossils + levels/21-30, trophies). Art notes: rerun docs/diamond-fossils-art/open_holes.py after any `tidy --force` of the skeletons; museum picture has a child in it; megalodon skeleton a bit shark-like.

**Rare Bone Book plan** (James 4 Dec): docs/DIAMOND-RARE-BONES-PLAN.md (PR #1170): 8 rare finds in beds; James named the legendary 0.5% find the **Lily White Bone** (PR #1171). BUILT + LIVE 4 Dec 2026 NZ (PR #1177, migration 20261204062824_diamond_rare_bones, art configs docs/diamond-rare-bones-art). Finds are fossils with find:true (STREAM.rareFind), lifetime.finds + lifetime.bedGoes. Art notes: footprint pick is cartoony/glowing, trilobite has dot eyes, Lily White picture glow is gold. (A second 24-find draft, DIAMOND-BONE-BOOK-PLAN.md, was made on his PC but not merged.)
