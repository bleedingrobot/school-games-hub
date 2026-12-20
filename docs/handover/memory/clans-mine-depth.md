---
name: clans-mine-depth
description: Clan Quest Mines keep the pupil's last chosen depth (localStorage cq-mine-depth:<clan>), Recommended is a hint only; LIVE 27 Nov 2026 NZ (PR #924)
metadata:
  type: project
  modified: 2026-11-26T17:17:08.389Z
---

James, 27 Nov 2026 NZ: the Mines depth must stay at the last depth the pupil entered, not reset to Recommended after battles. LIVE via PR #924: src/games/clans/Mines.tsx saves the depth per clan name in localStorage (this device only); with nothing saved it opens at Recommended as before. ★ Recommended button is just a hint.
