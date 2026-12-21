# Little City (vendored for Tiny Town)

The town builder inside Tiny Town (`src/games/tinytown`) is [Little City](https://github.com/yaoderek/littlecity.io) by Derek Yao
and contributors, MIT licence (see LICENSE here). Copied from commit 80247a8ab86f on 17 Dec 2026, with the hub's changes:

- `src/` and `scenarios/` copied without tests, testing helpers or translations; `@/` imports made relative; every `.ts` file
  starts with `// @ts-nocheck` (its own project type-checks it, the hub doesn't).
- `app/analytics.ts` is no-op stubs (no PostHog, nothing leaves the school site).
- Sound uses the hub's one shared AudioContext (`src/lib/audio.ts`); dispose disconnects instead of closing it.
- Pictures and music are served from `public/tinytown/` (guide, whatsnew, music); the guide's video clips are left out.
- No town grows by itself (no welcome growth, no Grow a town in the menu).
- Menu: no Share link, Open a town file, tip jar or GitHub links. No "nuke" mischief tool.
- `ui/interface.ts`: Little City's keys pause while `<html data-lc-hold="1">` (a hub question is open).
- `ui/interface.ts`: `turnView(degrees)` turns the view for Tiny Town's turn buttons.
- `app/game.ts`: `GameStart.guard` lets the hub refuse an edit (Tiny Town's brick budget).

To update: copy the new upstream files the same way and redo the list above.
