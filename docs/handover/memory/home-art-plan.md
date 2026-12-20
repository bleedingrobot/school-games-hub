---
name: home-art-plan
description: Home page game cards in the Marble Rush course-card look, painted scenes for all 14 games, LIVE 29 Oct 2026 (PR #103)
metadata:
  type: project
---

29 Oct 2026: James asked for a graphics upgrade of the pupils' home page (src/pages/Dashboard.tsx, GameCard). He turned down shelf/village banner/island map ideas and chose the **Marble Rush course-card look** (painted scene on top, white panel over it, Play button carrying the picture, blurred copy behind). Plan `docs/HOME-ART-PLAN.md` on main (PR #101, #102); mock-ups `home-art/mk-*.png` in project files.

LIVE 29 Oct (PR #103): src/components/GameCard.tsx + gameCardArt.ts, art in src/assets/home/<game-id>(-small).webp; a new game needs one painted scene (falls back to its colours). All tries on branch `home-art-inbox`. Space and mine scenes repainted with space sky / crystal cave (PR #104). Mock-up method: build `vite.home-preview.config.ts`, serve, inject DOM/CSS with Playwright. Related: [[marble-art-plan]], [[work-board]].

Starting ComfyUI (James's PC, Tailscale 100.97.96.115:8188): in `D:\ComfyUI\ComfyUI_windows_portable` run `.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --listen 0.0.0.0` (or add `--listen 0.0.0.0` to run_nvidia_gpu.bat). Check: `curl http://100.97.96.115:8188/system_stats`. Full method: docs/prompts/ and docs/MONSTER-PLAN.md.
