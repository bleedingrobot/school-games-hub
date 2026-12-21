# Rail Builder (for the hub game Rail Builder)

The railway in Rail Builder (`src/games/rails`, docs/RAILS-PLAN.md) is [Rail Builder](https://github.com/SimonSoliloquy/railbuilder)
by Simon Glenn, MIT or Apache 2.0 (both licence files here, and beside the built game in `public/rails/`). Copied from
commit `202a65bd4316e7e2c2c93c896b8bde18cf4f9549` (30 Nov 2026). Plain JavaScript and three.js, so the hub builds it with
its own vite and three: `npm run rails:frame` writes `public/rails/` (commit it).

- `engine/`: the original `src/engine/` (the Train of Thought engine). The hub's changes are marked `Games Hub:`:
  - `render/index.js`: `groundPick` (a tap on bare ground says where it landed, with names and prices still showing)
    and `touch` (pixel ratio at most 1.25, 1024 px shadows).
  - `sim/index.js`: `_restore()` and `goalsDone()`, to put a rebuilt railway back where it was.
  - `sim/goals.js`: with tickets off, the first delivery stays a goal (it was swapped for a ticket goal).
- `game/`: the hub's page in place of the original `index.html`, `main.js`, `free.js` and `places.js`:
  `tune.js` (prices: building costs gold, no upkeep or rising prices), `places.js` (town names, saved names come back),
  `hub.js` (the bridge to the hub page: save, maths moments, sounds), `main.js`, `index.html` (gold, goal card, Gold
  delivery button, the big gold Double it! offer).
