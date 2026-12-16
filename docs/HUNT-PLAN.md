# Code Hunt, Grid Map (Class Live `hunt`)

**Status:** built 16 Dec 2026 NZ (thread "Redraw school map for Code Hunt"). Live once its PR merges. The ten poster spots are **stand-ins** (`HUNT_STAND_IN = true`) until James sends his list.

James's #9 from the real-life games list; write-up page with all 10 modes: https://claude.ai/artifact/XuMXeJVwDscFMSVd8g5bMF (source `/mnt/project-files/code-hunt/index.html`). On 16 Dec 2026 he picked **Grid Map** to build first, **10 QR code locations**, and said he will pick the places himself from the map.

## The map

Redrawn from the school's printed map (a phone photo, printed sideways), north straight up (checked against OpenStreetMap street bearings, within about 5°). James's choices on 16 Dec 2026:
- Pupils' map shows **only street names, room numbers (1-15, Tūī), the grid and the north arrow**. No other place names, no entrance dots: pupils find places by the grid.
- **Grid of 21 columns (A-U) by 17 rows**, letter first ("K9"). He asked for finer twice (8×6 → 16×12 → 21×17).
- Files: `src/games/classlive/art/hunt-map.svg` (pupils) and `hunt-map-labelled.svg` (teacher's sheet, every place named). Made by `make-map.py` in `/mnt/project-files/code-hunt/map/` (with PNGs). If the grid or header changes there, update `HUNT_COLS`/`HUNT_ROWS` in `shared/classlive/hunt.ts` and `MAP_BOX` in `HuntPad.tsx` (the grid's box inside the picture) and the `aspect-ratio` in `hunt.css`.

## Agreed design

| Question | Answer |
|---|---|
| Devices | Every pupil joins on their own device. The teacher taps Make teams (teams of about 4, at most 8 teams); each team's first pupil keeps their device and only it plays for the team. Late joiners go on the smallest team. |
| A stop | Solve → find → scan. The solver (turns go round the team, one stop each) answers their own ladder question (way A, `nextQuestion`). Right: the device shows the next poster's grid square, big, over the map. After 2 wrong answers the square shows anyway (no point). |
| Find | The device shows only the coordinates (like F8) and the plain map, never the square (James, 16 Dec 2026). Help lights the column, then the row. |
| Compass Points (mode `compass`) | First leg: coordinates. After that: the 8-point direction from the poster the team is at (te reo first: Raki, Tonga, Rāwhiti, Uru, Raki-mā-Rāwhiti …), with a 📍 pin there and every poster spot marked with a yellow dot (James, 16 Dec 2026); a "Compass words" switch (`reo`, default on) shows English only when off (James, 17 Dec 2026); Help shows the squares to walk each way. Never the square. |
| Chest Code (`chest`) | Each poster gives the team a random digit (shown on the solve screen: write it down). After the last poster the team types all digits in order to open the chest and finish; after 3 wrong codes the digits show again. |
| Scan | The camera reads the poster's QR (`CODEHUNT:<4 letters>`, jsQR), or the team types the 4 letters under it. The wrong poster: "Not this one! This poster is in D11. Yours is in H7." The right one: next stop, next solver. |
| Routes | `makeRoutes`: each team its own random route of `stops` different posters, and on every leg no two teams head for the same poster (Latin rectangle), so following never works. |
| Teacher | Posters each team finds 4, 6 (default), 8 or 10; timer 10, 15, 20 (default) or 30 min. Card prints the 10 A4 posters, the teacher's "where they go" sheet and the pupils' map. "Not here?" skips a solver. |
| Big screen | The map with a pin per team at its last poster; a panel per team: posters found (dots), who is solving or "Hunting", finished places. Never a team's next square. |
| End | Every team has found all its posters, the timer, or End. |
| Points | Same as other Class Live games: joined 1; 3 for a right answer as the solver or being on a team that found a poster; +2 for the team that finished first. Trophies "Map Reader" (10 posters found as the solver) and "Code Hunt Champs" (first team 3 times). |

## Files

- Rules `shared/classlive/hunt.ts` (posters, grid, routes, answer, scan, skip); server `shared/classlive/huntServer.ts` (`huntStep`, `huntPublic`, `huntKid`), wired in `server.ts` (Make teams through `huteams`, time up in `mutate`, all-found ends it in `huntStep`), rewards in `rewards.ts`, `CODE_ONLY`, `EDGE_LIVE`.
- Big screen `src/games/classlive/HuntScene.tsx`, team device `HuntPad.tsx` (also `HuntMap`), card, lobby and posters print `HuntCard.tsx`, styles `hunt.css` (prefix `ch-`, borrows Heads Up's `hu-` pad pieces).
- Migration `20261216195422_classlive_hunt.sql`: activity row, 2 trophies.
- Bella: `LINES.huntFound/huntDone/huntEnd`, `HOWTO.hunt` (clips recorded 16 Dec 2026).
- Test `shared/classlive/hunt.test.ts`; pretend teams in `pretendClass.ts` (`huntBot`).
- Picker tile `pick/hunt.webp` made from the map. Music falls back to the island track until `hunt[-hot].mp3` are made.
- Preview: `PREVIEW=classlive npx vite --config vite.game-preview.config.ts`, `?pretend=11&pick=hunt`.

## Next

1. **James's ten places**: replace `place`, `x`, `y` (and `square`, which a test checks) in `HUNT_POSTERS`, set `HUNT_STAND_IN = false`. Codes stay with the poster numbers, so printed posters keep working.
2. Later modes on the same posters (write-up): Riddle Trail + Chest Code, senior (x, y) coordinates, Compass and Turn and Walk.

## Start with my class (James, 17 Dec 2026)

Like Real-life Four Corners (PR #1281): the card's "Team iPads" choice "Start with my class (no sign-ins)" sends `stations: true`. The class list loads (`roster`), the teacher taps away pupils off (`jailaway` → `setHuntAway`), Make teams deals each team a pin and key (`stations.teams`) and puts every team member in the room. The big screen shows each team's starter (the device pupil, pulsing) with the team's code (room + pin) and QR. The starter types it on any iPad at `/#/station`; `classLiveStationStep` sends Code Hunt rooms to `huntStationStep` (huntServer.ts), which marks the team ✅ ready and then plays every step as the team's device. Joining on a pupil's own device is refused; the class gets no "Join now?" pop-up (`stations: true` in the view).
