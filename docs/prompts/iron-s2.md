# Iron Thunder, Stage 2: the car engine

Build Stage 2 of Iron Thunder (game id `iron`) from docs/IRON-PLAN.md, following docs/game-guide/README.md.

- New worktree from origin/main; merge main at the start; `node scripts/migration-numbers.mjs` (none needed yet unless you add the function).
- Write the engine in `shared/iron/` (config.ts with every number from the plan sections 1-2, track.ts, physics.ts, inputs.ts, replay.ts): 3 weight classes, heavy handling (body roll, suspension bounce, mass-shared bumps), powerslide boosts, launch start, slipstream, nitro, tow crane. Our own code; credit SuperTuxKart (GPL, ideas only) in the physics header and `src/games/iron/art/CREDITS.md`. Don't touch or build on `shared/circuit/`.
- One test track ("Test Yard") as a simple shape: centre line with widths, banking, heights, a jump ramp, boost pads and a few box/circle obstacles.
- three.js renderer in `src/games/iron/` (lazy-loaded, full window `.ir-window`, HubButtons copied from lord, `.ir-` CSS, keys + iPad buttons), drawn low-poly cars (~2,000 triangles), one shared material set, particle pool, auto quality (under 45 fps for 3 s: glow off, half particles, 0.75 resolution) and a Smooth / Pretty switch.
- Tests (2 of the 8): physics feel; replay a 3-minute 8-car race under 300 ms (put the measured time in the PR).
- Code switch OFF (`src/games/iron/switch.ts`); preview at preview/iron/ with a fake pupil, published as a private Artifact for James's phone.
- Check the 1366x640 4x-slowed-CPU frame rate and the 5 screen sizes. Then PR, merge when green, Status line, delete branch, memory, and the Stage 3 prompt (docs/prompts/iron-s3.md).
