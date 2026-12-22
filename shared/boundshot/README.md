# Boundshot (`shared/boundshot/`)

The rules both screens and the match room run. Plan: [docs/BOUNDSHOT-PLAN.md](../../docs/BOUNDSHOT-PLAN.md). The two-player parts it plugs into: [12-two-player-live.md](../../docs/game-guide/12-two-player-live.md).

- `config.ts`: every number: tanks, shots, paints, places, the 24 Boom Road battles, Hill King.
- `field.ts`: the ground, balls, booms and wind; `Volley` flies both shots together, and the page replays the same one.
- `duo.ts`: the match (ask, aim, fly, over), both seats' moves, the computer player. No `Date.now`, no `Math.random`.
- `road.ts`: the pupil's save: stars, which battle is open today, unlocks, bests.
- `hub.ts`: its place in every hub list.

After changing a number run `node scripts/boundshot-sim.mjs 100` (add `tanks`, `road` or `hill` for one part): friend rounds near even for both seats, no tank far from half, battles 5 to 8 shots.
