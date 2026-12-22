# Toot Together's rules

Two hippos on one raft, played live (docs/TOOT-PLAN.md). Pure TypeScript: the live match room, the page and the tests all run it.

- `duo.ts`: the match (levels, question breaks, bubbles, Wild River's clock, what is sent). `save.ts`: a pupil's own save. `hub.ts`: the hub file.
- `raft.ts`: the raft, the hippos and what they hit, one small step at a time. `pilot.ts`: the computer partner.
- `levels.ts`: the 24 levels and Wild River, put together from stretches of river. `rivers.ts`: the original rivers, cut at their checkpoints.
- `math.ts`, `track.ts`, `obstacles.ts`, `rivers.ts` and most of the feel come from [Toot Together](https://github.com/pratikpakhale/toottogether) by Pratik Pakhale (MIT, `LICENSE.txt`).

After changing a river, a hazard or the partner: `node scripts/toot-sim.mjs` (and `pupil`, `idle`, `wild`, `map`, `ducks`).
