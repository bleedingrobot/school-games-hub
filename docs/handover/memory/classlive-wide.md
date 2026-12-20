---
name: classlive-wide
description: Every joystick Class Live game is widescreen like Ghost Tag (1.6 wide board, wide paintings), LIVE 27 Nov 2026 NZ (PR #935)
metadata:
  type: project
  modified: 2026-11-27T04:33:53.508Z
---

James, 27 Nov 2026 NZ: "make the other class games similar [to Ghost Tag] so they take up more of the screen". PR #935 merged 27 Nov ~5:35pm NZ.

- Four Corners, Shark Bay, Colour Clash, Floor is Lava, Musical Thrones, Glitches: new games store `w` (1.6; Lava 13x8 tiles = 1.625) on game/round; games without `w` stay square. Each plan doc has a "Wide map (27 Nov 2026 NZ)" section.
- Shark Bay bay is an ellipse (quarter maths in squashed "bay coordinates"); Thrones dungeon moved to the slim side panel; Clash grid 38x24 (migration 20261127164215 widens classlive_clash_* in SQL); activity widths migration 20261127163618.
- CornersBoard exports `BoardW` context + `at()`; Token reads it.
- 21 wide paintings `<map>-wide` (2048x1280) painted on JamesGaming (James's gaming PC), 1 try each then repaints (James: "just do 1 try and then repaint the ones that need it"). Weaker: thrones jungle slight tilt, lava volcano/dragon swirly, factory leans a bit, clash maps are plain textures.
- Toon Flap Relay and Class Showdown already fill the screen; left alone.
- Class Live test budget is 20: fold new checks into existing tests.
- Gotcha: Agent worktrees start from a stale local main; brief helpers to reset onto the thread branch first. Folder tools to JamesGaming (James's gaming PC) were permission-denied; RC pushed the webps to the thread branch instead.

Related: [[ghost-tag]], [[classlive-edge]], [[four-corners]]
