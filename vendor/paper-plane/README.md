# Paper Plane (for the hub game Paper Plane)

The game in Paper Plane (`src/games/plane`, docs/PLANE-PLAN.md) is [Paper Plane](https://github.com/pratyushshivam/paper-plane)
by Pratyush Shivam, MIT licence (public/plane/LICENSE.txt beside the built game). It has no runtime libraries: the glider
physics, the town and every sound are made in code. The font is Geist (SIL Open Font Licence, `FONT-LICENSE.txt` here, copied
to public/plane/). Pinned to commit `d825bd70f9cf86d653ab2f186195167940d2cfd6`.

It is TypeScript built with its own Vite, so it is built on its own:

- `hub.patch`: the hub's changes to its source.
- `build.sh`: clones the pinned commit, applies the patch, runs its own tests, builds, and writes the game to `public/plane/`
  (committed, about 0.15 MB). Run it after changing the patch. To change the patch: clone, `git checkout` the commit,
  `git apply hub.patch`, edit, then `git add -A -N . && git diff -- . ':!package-lock.json' > hub.patch`.

## The hub's changes (hub.patch)

- `src/hub.ts`: the bridge to the hub page (messages key `pp`, same origin only). In the frame the game waits for the pupil's
  save from the hub before it starts (`ready(boot)`), and `store.ts` keeps the save in `HUB.data.save` (sent back on each
  change) instead of the device's localStorage. Opened on its own it behaves like the original, and every maths moment just
  says yes.
- Maths moments (the game waits while a question is open):
  - **Log book** (`log`): the end card's button after the last throw of a round asks; a right answer stamps the round
    (`saved.logged`, and the hub's server counts it). Either way the next round starts.
  - **Tail wind** (`wind`): the button at the bottom left before a throw. A right answer gives the next throw `Throw.tail`
    (1.4 m/s, `TAIL_WIND` in main.ts): outside the room the air moves along by that much and up by a fifth of it
    (`LIFT_PER_TAIL` in engine/flight.ts). Over the test skies it carries a throw about 1.5 to 2 times as far on average.
  - **Bonus throw** (`extra`): the big gold glowing button on the last card of a round (once a round). A right answer adds a
    fourth throw (`bonusThisRound`).
  - **Papers** (`paper`): `src/papers.ts`, nine papers to fold the plane from (the renderer's `paper`); three are free, the
    six starred ones need a right answer the first time (`saved.papers`, `saved.paper`). Picked from the Paper button.
- In the hub: the frame's own mute button is hidden (the hub's bar has the sound switch); the share card, Share button and
  social/meta pictures and the icon link are gone everywhere.
