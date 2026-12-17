# Cozy Island (the `cozy` game's 3D world)

This folder is an adapted copy of **Cozy Island** by Juwen Lie,
https://github.com/juw12/portfolio/tree/main/cozy-island, used under the MIT licence
([LICENSE-cozy-island.txt](LICENSE-cozy-island.txt), "Copyright (c) 2026 Juwen Lie"). The island, its activities and its
sounds are all made in code; there are no picture or sound files.

| File | From the original |
|---|---|
| `core.ts` | `src/core.js`: noise, saving, seasons, clock, weather, input, on-screen helpers, made-in-code sounds |
| `world.ts` | `src/world.js`: the three.js island |
| `activities.ts` | `src/activities.js`: fishing, garden, tea, birds, sunset viewpoint, campfire cooking, Mochi the cat |
| `main.ts` | `src/main.js`: camera, island menu, journal, game loop |
| `markup.ts` | the on-screen parts of `index.html` |
| `../island.css` | the styles in `index.html` |
| `index.ts` | new: `startIsland(container, saved, hooks)` for the React page |

The `.ts` files other than `index.ts` keep the original's plain JavaScript under `// @ts-nocheck`.

## What changed

- **One island per call, no globals.** Each `startIsland` builds its own parts (the original used `window.Cozy` and
  `window.THREE`) and `destroy()` stops the loop, removes listeners, frees the renderer and removes its elements.
- **three r186** from the site's `three` package instead of the vendored r158: `PCFSoftShadowMap` (removed) is now
  `PCFShadowMap`; output stays sRGB; r158 already used physical light units, so light strengths are unchanged.
- **Mounts in a container**, sized by a ResizeObserver; every element is inside `.ci-root`; every id and class starts
  with `ci-`; no page-wide styles. Pixel ratio at most 2, smaller shadow map under 760 px wide.
- **Saving** goes to `hooks.save` (about 2 s after a change) instead of localStorage, with the same keys.
- **Sound** uses the site's shared sound player (`sharedAudio()`); the page's sound button mutes it (`setSound`).
- **Maths moments** (`hooks.ask`): landing a fish, picking a ripe plant, serving a dish and logging a bird photo wait
  for a question; a wrong answer gives no reward (the fish wriggles free, the plant stays ripe, the dish burns a little
  but no food is used up, the bird flies off). Tea, the sunset viewpoint and patting Mochi have no questions.
- **New Zealand seasons** (summer is December to February); time of day and rain follow the clock as before.
- **Taken out:** the village server, homesteads, invites, gifts, mailbox and Mochi's visits to friends; desk mode;
  the iPhone widget feed; the 25-minute focus timer and its Moonflower seed reward (Moonflowers are now free to plant);
  the start card and name box; the season / time / weather / sound tool buttons and their S, N, R, M keys; the
  service worker and app manifest; links to other sites. The homesteads' clearings are kept so the island looks the same.
- **Words** for ages 7 to 11 (New Zealand English); keys are ignored while the maths pop-up is open or when typing.
