---
name: mine-flight
description: Mine Runner rescue plan 13 Nov 2026 (kids: hard controls, claustrophobic): M1-M5 all live, rock textures painted (PR #490)
metadata:
  type: project
---

13 Nov 2026: Mine Runner was live but unpopular; kids told James the controls were hard and it felt claustrophobic. Plan in `docs/plans/mine-flight/PLAN.md` (thread "Make Mine Runner fun to fly"). M1 chase camera + see further + lights, M2 "Easy" flying, M3 bigger caves, M4 glow/bloom, M5 art plan.

**Why:** the game has no rules version, so any change to shared/mine changes replays; flight mode 'easy' became the rules version.
**How to apply:** James picked "all stages, in order" 13 Nov. All LIVE 13 Nov: M1 (PR #485), M2 (#486; default Easy, Classic in Settings; old best times stay on the same boards), M3 (#488; saved runs are never re-replayed so layout changes are safe), M4+M5 (#489). Six rock textures painted and merged 13 Nov (PR #490), with game_art.py's new `blend` texture mode (mirror tiling looked like a kaleidoscope) and `paint --force` (paint skips existing tries otherwise). Coal rock-4 is the weakest. Prompts need "no bricks, no tiles, no grid" or the model paints walls of blocks. Later ideas: smooth rock, robot/ship skins, daylight shafts, level cards.
