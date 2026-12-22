# OpenCoaster (for Thrill Park)

The theme park in Thrill Park (`src/games/thrill`, docs/THRILL-PLAN.md) is [OpenCoaster](https://github.com/tilework-tech/opencoaster)
by Tilework Tech and the OpenCoaster contributors, MIT licence (LICENSE here, and public/thrill/LICENSE.txt beside the built
game). Pinned to commit `83ab0049ba8786e3efb191d7f64c7367c2113b5c` (14 Dec 2026).

OpenCoaster is big (about 170,000 lines, and it renders its own sprites before building), so it is not copied here. Instead:

- `hub.patch`: the hub's changes to OpenCoaster's source.
- `build.sh`: clones the pinned commit, applies the patch, renders and packs the art, builds, and writes the game to
  `public/thrill/` (committed, like `public/cinderwatch/`). Run it after changing the patch or moving to a newer commit.
- `hub-phone.css`: the hub's extra phone styles; `build.sh` puts them at the end of the page's head.
- `tools/`: the hub's art steps (`half.mjs` 1x sprites, `pack1x.ts` packing, `towebp.mjs` WebP pages under 400 KB).

## The hub's changes (hub.patch)

Everything is behind `HUB` (`src/hub.ts` there), which is always true. It used to be on only with `?hub=1` in the address, so opening
`/thrill/index.html` by itself gave the original game with its multiplayer and outside links (review, 23 Dec 2026). Never bring that back.

- No analytics ever (`startAnalytics` returns straight away, and the build's PostHog key is blank), no offline worker, no
  app manifest or icons, no trailer page, no multiplayer (it used WebRTC with Google's STUN server), no sandbox, no scenario
  editor or custom scenarios, no Creative & Cheats window, no save slots, files or import, no GitHub, YouTube or Nori links.
- Title screen: Thrill Park's name, "Continue my park" and "New park" (the 27 scenarios). The ticks for won parks come from
  the pupil's progress on the school server, not the browser.
- Game menu: "Save my park" (the hub sends the park to the server), Back to title, Close.
- `window.__oc` lets the hub page save and load the park, add park money from a park grant (OpenCoaster's own `addCash`
  command), read the cash and rides, and hold the park still while a maths question is open. The game tells the hub page
  when a park starts, loads or goes back to the title (`window.parent.__thrillHost`, same site).
- Sound keeps OpenCoaster's own player inside the frame: a frame that closes would leave its sounds running on the hub's
  shared player, and taps inside the frame wake its own player on iPads.

## The hub's art steps (build.sh)

OpenCoaster draws every sprite at 2x (about 270 MB of atlas pages). The hub keeps them at 1x: each sprite is halved before
packing (pixelScale 1, anchors halved; height maps keep exact values), packed into 1024 px pages, and colour pages are WebP,
each under the site's 400 KB picture limit. About 70 MB in all, and pages load only when a park needs them.
