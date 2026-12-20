---
name: ghost-tag
description: Ghost Tag Class Live game (id ghost): LIVE 25 Nov 2026 NZ (PR #836), art PR #842; wide 1.6 map + wide paintings 26 Nov (PRs #895, #896)
metadata:
  type: project
  modified: 2026-11-25T07:29:04.752Z
---

Ghost Tag (Class Live activity `ghost`, idea 5 of the Class Live map games) merged 25 Nov 2026 (PR #836, migration 20261125001300).
Plan: docs/GHOST-PLAN.md. Rules shared/classlive/ghost.ts, server steps ghostServer.ts, pretend pupils ghostBot.ts.
Screens: src/games/classlive/GhostScene.tsx (projector), GhostPad.tsx (iPad), GhostCard.tsx (setup card, guide), ghost.css.

- Tagging is server-decided from saved spots: pads save via `classlive_ghost_move` (0.4 s, 0.25 s when near), projector ticks `view` every 0.5 s.
- 3 trophies: classlive-ghost-hunter, classlive-last-light, classlive-vanishing-act (extra keys ghost_tags/crowns/vanishes).
- New Class Live DB games must bump counts in supabase/tests/database/progress_access.test.sql and add functions to security.test.sql.
- Art (36 pictures, docs/ghost-art/config.json) and 8 music tracks ghost-<map>[-hot] LIVE 25 Nov (PR #842). Optional repaints: mansion/ship centrepiece at top edge, pumpkin scarecrow, crow/seagull flocks on a blob, faint power-freeze snowflake.

- WIDE MAP LIVE 26 Nov 2026 NZ (PR #895, migration 20261126172600 adds classlive_activities.width, ghost 1.6): new games GHOST_W=1.6 wide, `w` on game/round, old square games still work. Wide paintings map-<map>-wide (PR #896; mansion = fire pit, not wall fireplace). James asked "map take up more of the screen".

- POWER-UP TIME LIVE 16 Dec 2026 NZ (PR #1279): James "no time to answer maths during the game". Questions only in a power-up time before each round (teacher 20/30/45 s); right answer = 1 power-up, max 3; tap buttons in the chase (runners Vanish/Frost bomb, ghosts Dash/Lantern). Same pattern then done for Thrones, Lava (rounds 1,4,7) and Clash (every round) in PR #1280; see [[classlive-powerup-time]].

Related: [[classlive-edge]], [[four-corners]], [[musical-thrones]], [[live-deploy-pipeline]]
