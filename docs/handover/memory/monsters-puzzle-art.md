---
name: monsters-puzzle-art
description: Maths Monsters puzzle spots painted makeover, BUILT + painted and merged 28 Nov 2026 NZ (PR #983, plan PR #978)
metadata:
  type: project
---

28 Nov 2026 NZ: James asked to make the Maths Monsters mini games (9 puzzle spots) look MUCH better. Plan PR #978,
plan page https://claude.ai/artifact/VBPqyi7NVA2CSpDBD1b7zV. Then "paint all the things", "one version of each, repaint
what is needed" -> built and painted, PR #983 merged.

- Code: src/games/monsters/world/PuzzlePage.tsx, puzzleLook.ts (scene/person/theme/glow counts), puzzles.css, MapMenu
  `mm--puzzle`, render.ts "?" sign. Words in shared/monsters/quests/puzzles.ts untouched (text thread owns them).
- Art: scripts/monsters-puzzle-paint.py (stdlib only, runs on JamesGaming (James's gaming PC) ComfyUI 127.0.0.1:8188) + monsters-puzzle-pick.py
  (rembg cut-outs, runs in the cloud container fine). Raw PNGs on branch monsters-puzzle-art-inbox.
- Dropped after painting: smoke, cave-roof, tag, sign (CSS stand-ins). Seed pod pop on the map not built (seed-pod.webp waits).
- Monsters test budget is 10 and full: no new UI test was added.
- Hand-off lesson: C:\Users\Giant\Games Hub on JamesGaming (James's gaming PC) is NOT a git checkout; RC sessions use a scratchpad repo /
  worktree (Games Hub\monsters-puzzle-wt). device_stage_files wasn't usable, so raw art came via an inbox branch.

Related: [[marble-art-plan]], [[art-fetching]].
