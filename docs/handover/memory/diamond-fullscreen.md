---
name: diamond-fullscreen
description: Diamond Drop play picture fills the whole screen (canvas covers window, painting mirrored past field), PR #1158, 4 Dec 2026 NZ
metadata:
  type: project
  modified: 2026-12-03T13:10:24.310Z
---

James, 4 Dec 2026 NZ: "make diamond drop graphics now full screen". Merged PR #1158.

- PlayLevel.tsx: the canvas (`.dd-play__canvas`) is fixed over the whole window; the field is drawn where the `.dd-field` box sits (that box is pointer-events none and only places the field + tips).
- art/draw.ts `drawWideBackground`: the level painting's own spare width, then mirrored copies (sideways, sky up, earth down); earth darkens below the field on upright screens. `backgroundSpan` gives the painting's width in field units.
- Upright screens (iPad too) centre the field. Gems/monsters still only inside the 1000x700 field; no rule changes.
- Screenshots: project files diamond-fullscreen/.

Related: [[diamond-menu]], [[diamond-monsters]].
