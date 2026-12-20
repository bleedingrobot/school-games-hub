---
name: game-guide-review
description: The game development guide now lives in docs/game-guide/ (README + 8 parts + templates); review and plan G1-G7 all merged 11 Nov 2026
metadata:
  type: project
  modified: 2026-11-11T14:02:08.439Z
---

The guide for building a game is now **docs/game-guide/README.md** (rules, two routes junior/older, 23-step start-to-live checklist) plus 1-design … 8-going-live and templates/ (plan, migration, Foundational entry, art config, go-live PR). docs/GAME_DEVELOPMENT_GUIDE.md is only a pointer with an old-section map. CLAUDE.md points at the README. scripts/game-guide.test.ts checks its links.

History: review PR #400 (docs/plans/game-guide-review/REVIEW.md), G1+G2 PR #403, G3-G7 PR #405, all merged 11 Nov 2026. Plan page with prompts and status: https://claude.ai/artifact/USV4sBk6rFm1FpcCcGK8uy (all 7 Live).

James, 11 Nov 2026: only Claude reads the guide, so keep it optimised for Claude (short rules, each once, file/command beside it, no history). Every review should also publish a plan page with step-by-step copy-ready prompts, like the Teacher Progress Plan page (XVpd7cVC83aZGST9kfjQKA).
James's choices 11 Nov 2026: tests = 8 for an older game; a junior game may add the voice-lines test and up to 4 screen tests (in docs/TESTING.md). Shape = folder of short parts.

**How to apply:** new games start from docs/prompts/new-game-template.md and the README checklist. If a build finds the guide wrong, fix it in the same PR.
