# Little Lines (for the hub game Little Lines)

The railway in Little Lines (`src/games/lines`, docs/LINES-PLAN.md) is [Little Lines](https://github.com/draphael123/little-lines)
by Daniel Raphael, MIT licence (LICENSE here, and public/lines/LICENSE.txt beside the built game). All its sound is made in
code (AUDIO_CREDITS.md, same licence). Pinned to commit `622cb78fe2f169c6bab7815870507e28d20b88d8` (9 Aug 2026).

It is React 19 + React Three Fiber + Drei + zustand, which the hub doesn't use, so it is built on its own:

- `hub.patch`: the hub's changes to its source.
- `build.sh`: clones the pinned commit, applies the patch, builds, and writes the game to `public/lines/` (committed, like
  `public/thrill/`, about 1.2 MB). Run it after changing the patch. To change the patch: clone, `git apply hub.patch`, edit,
  then `git add -A -N . && git diff -- . ':!package-lock.json' > hub.patch`.

## The hub's changes (hub.patch)

- `src/hub.ts`: the bridge to the hub page (messages key `ll`, same origin only). In the frame, the game waits for the
  pupil's save from the hub before it starts, and `world/save.ts` keeps every save key in that (sent back on each change)
  instead of the device's localStorage. Opened on its own it behaves like the original with no maths moments.
- The rail lines are saved as well (the original saved only buildings and towns), as rounded points.
- Maths moments: a **Grant** button on the top bar (a right answer adds $1,500, a few a day), **Double the grant** on the
  milestone card, and **cutting the ribbon** on the first of each new kind of building (a right answer makes it free). The
  trains hold while a question is open.
- Touch: two fingers pinch to zoom and twist to turn (lifting them never lays a line); iPads draw at a lower resolution with
  smaller shadows.
- Kid-friendly words for the "what next" card and the How to play pages; dollars instead of pounds; the original's own
  tutorial is skipped on a first go (the hub's guide comes first) but stays in its menu.
- No app manifest, icons or social pictures; relative paths (`base: './'`).
