---
name: code-hunt
description: Code Hunt (real-life QR clue-poster treasure trail) write-up with 10 modes; Grid Map mode built 16 Dec 2026 (PR #1282), waiting on James's 10 spots
metadata:
  type: project
  modified: 2026-11-27T19:11:33.720Z
---

28 Nov 2026 NZ (27 Nov UTC): James asked for a write-up of Code Hunt (#9 on his real-life Yes list, see [[real-life-games-ideas]]) with game modes incl. school grid map, angles, compass, riddles, and mock-up images. Page: https://claude.ai/artifact/XuMXeJVwDscFMSVd8g5bMF (source /mnt/project-files/code-hunt/index.html). Nothing built.

Design: posters carry only QR + letter + compass rose printed for that spot + big shape; puzzles live on the iPad (one reusable print set). Teacher pins each place on an uploaded school map and sets poster facing, so the site auto-writes grid/compass/turn-and-walk clues. Fair routes = Latin square (no two teams to the same poster on one leg), random starts. Chest Code: one digit per stop.
Modes: 1 Riddle Trail (build first), 2 Grid Map, 3 Compass Points (te reo Raki/Tonga/Rāwhiti/Uru), 4 Turn and Walk, 5 Chest Code, 6 Mixed Adventure, 7 Class Quest (co-op), 8 Rainy Day (one room), 9 Measure Trail, 10 Map Makers.
Stages CH1 places/print, CH2 Riddle Trail + chest + big screen, CH3 grid, CH4 compass + turns, CH5 extras. Board prompt `code-hunt-ch1`.
James 28 Nov 2026 NZ: "dont build anything yet", proposal page only.
16 Dec 2026 NZ: map source answered. James sent the school's printed map (photo was sideways). Redrawn as /mnt/project-files/code-hunt/map/school-map.svg + .png (generator make-map.py, frame = photo rotated 90° clockwise). Grid (James 16 Dec, after two rounds): 21 columns A-U x 17 rows, letter then number ("K9"); no entrance dots. Generator constants COLS/ROWS/MY in make-map.py; game copy in src/games/classlive/art/hunt-map.svg + MAP_BOX in HuntPad.tsx must match. North = straight up, checked vs OSM street bearings. James 16 Dec: the pupils' map shows ONLY street names, room numbers (1-15, Tūī), grid and north arrow, no other place names (kids find places by grid); school-map-labelled.* is the teacher copy. School = Douglas Park School, 136 Cole Street, Masterton.
16 Dec: James picked GRID MAP mode first (not Riddle Trail), 10 QR locations, and he will choose the 10 spots himself from the map (don't pick them). Coordinator relayed his "Build it now": build Grid Map Code Hunt to live with places fillable later.
16 Dec 2026 NZ: Grid Map Code Hunt BUILT as Class Live `hunt` (PR #1282; shared/classlive/hunt.ts + huntServer.ts, src/games/classlive/Hunt*.tsx, docs/HUNT-PLAN.md), in development. 10 places are stand-ins (HUNT_STAND_IN=true) until James sends his 10 spots: then fill HUNT_POSTERS (place, square, x/y) and set false. Board prompt `code-hunt-places`. Test cap 650 kept by folding the two Mystery Mural tests into one.
James 16 Dec: iPad shows ONLY coordinates, never lights the square (PR #1283). Compass Points mode (te reo first, every poster spot dotted on the map, James asked) + Chest Code option LIVE (PR #1284). Spots coming from James 17 Dec. Measure Trail = find-and-measure with Apple Measure app + photo proof (not walking distances); written on the page, not built.
17 Dec NZ: te reo compass words switch (PR #1286) + "Start with my class" (class list, tap away, Make teams, each team's starter types team code at /#/station; huntStationStep) LIVE (PR #1287).
