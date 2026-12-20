---
name: diamond-menu
description: Diamond Drop menu (level map) redesign LIVE 25 Nov 2026 NZ (PR #839): slim bar, Levels/Monster Dig tabs, phone strip, settings pop-out
metadata:
  type: project
  modified: 2026-11-25T08:12:51.584Z
---

James, 25 Nov 2026: "plan and do a ui redesign of the diamond drop menu" (his phone showed the header chips taking most of the screen). Merged PR #839, plan docs/DIAMOND-MENU-PLAN.md.

What changed (src/games/diamond/LevelMap.tsx, diamond.css, HubButtons.tsx now exports HubLink + SoundButton):
- One-row top bar: Hub, title, coins, ⚙️ settings pop-out (with Done), sound. Deepest moved to the gauge header; free boost is a badge on the Shop tile.
- Depth gauge has Levels / Monster Dig tabs (10 rows at a time). Switching tab selects that tab's next level.
- At 720px or less, or 560px tall or less: the gauge is a sideways strip of stones above Play, Nugget is small, and the 4 tiles sit in one row.
- No new art. Screenshots before and after are in project files diamond-menu/.

Preview quirk: the "jump to cavern" preview tool leaves levels 2-10 locked, so Nugget says "Pass level 1". That only happens in the preview.

Second redesign (17 Dec 2026 NZ, James: "cleaner and clearer and modern, show me screenshot ideas"): 4 mock-ups A panels+dock, B big dig cards (recommended), C app tab bar, D tidy-up. Sheets + HTML mock-ups in project files diamond-menu-2/. James picked B; LIVE 17 Dec 2026 NZ (PR #1301, Test and publish green). Big "Keep digging" card + painted dig cards + Boss Hall strip; tap a dig for its 10 level tiles + lair. Details in docs/DIAMOND-MENU-PLAN.md "Redesign 2". A new dig = add it to DIGS in LevelMap.tsx.

Related: [[diamond-monsters]].
