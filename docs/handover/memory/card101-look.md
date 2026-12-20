---
name: card101-look
description: 101 card game graphics upgrade "card night at the bach" + unlockable card backs + animations (PR #981) + all 17 paintings and bird bots (PR #982), 28 Nov 2026 NZ; finished
metadata:
  type: project
  modified: 2026-11-27T21:29:54.441Z
---

28 Nov 2026 NZ: James asked for a 101 graphics upgrade: plan + art list (don't paint), build everything else incl. unlockable card backs, reuse Bond Match.

- Plan: docs/101-ART-PLAN.md; art list (17 pictures) docs/101-art/config.json. Stages U.1 look + backs, U.2 animations (both in PR #981), U.3 bird portraits for bots (waits on paintings).
- Card backs: 10, each unlocked by an existing server-earned achievement read via my_progress (no migration); Rock Pool back = Bond Match `bond-first`. Choice in localStorage `sgh-101-back`. Code: src/games/card101/backs.ts, CardBack.tsx, Window.tsx, motion.ts.
- Borrows Bond Match painted sea glass, Pip and sparkle (read only).
- card101 test budget is 8 (full): no room for new tests.
- Painted 28 Nov via RC on JamesGaming (James's gaming PC), one try each (James: "just do one version of each, and repaint what is needed"). PR #982. game_art.py's default Tailscale ComfyUI address refuses on the PC itself: use a config copy with 127.0.0.1:8188. Card backs: say "filling the whole tall picture right out to every edge like a phone wallpaper" or the house style paints a framed card on white. Felt came out pale lime (CSS green wash). Kea back is a whole kea, not a pattern.
- Tidy in the container: rembg venv + config copy pointing inbox/picks at local files.

Related: [[marble-art-plan]], [[art-fetching]].
