# Hivebound (for the hub game Hivebound)

The game in Hivebound (`src/games/hivebound`, docs/HIVEBOUND-PLAN.md) is [Hivebound](https://github.com/zernonia/hivebound)
by zernonia, MIT licence (public/hivebound/LICENSE.txt beside the built game). Nuxt, TresJS, three.js and Pinia are MIT;
everything you see and hear is made in code. Fonts Fredoka and Patrick Hand (SIL Open Font Licence,
public/hivebound/FONT-LICENSE.txt), bundled from @fontsource. Pinned to commit `be10166e44f3d89db922ebb90671c10b89cd3e62`.

It is a Nuxt app with its own build, so it is built on its own:

- `hub.patch`: the hub's changes to its source (package.json and the lock stay as they are; build.sh adds the fonts).
- `build.sh`: clones the pinned commit, applies the patch, typechecks, builds, makes the paths relative and writes the game
  to `public/hivebound/` (committed, about 1.6 MB). Run it after changing the patch. To change the patch: clone, `git
  checkout` the commit, `git apply hub.patch`, edit, then `git add -A -N . && git diff HEAD -- . ':!package-lock.json'
  ':!package.json' > hub.patch`.

## The hub's changes (hub.patch)

- `app/utils/hub.ts` + `app/plugins/0.hub.client.ts`: the bridge to the hub page (messages key `hb`, same origin only). In
  the frame the page waits for the pupil's save from the hub and writes it into the original's localStorage keys before any
  store loads; every later write of those keys goes back to the hub, gzipped as `{ z }`. Opened on its own it behaves like
  the original, and every maths moment just says yes.
- Maths moments: the **Busy Buzz** button on the HUD (`hive.startBuzz()`: wings 1.6x, gathering in half the time, 90 s),
  **coax a shy bee** after the befriending dance's last miss (`colony` result `coax`), and **golden pollen** (2 more after a
  right answer, `hive.pickGolden`).
- `hive.deposit()` notes `pouch_home`, which the hub counts on its server.
- Removed: PostHog (`plugins/posthog.client.ts`, `utils/analytics.ts` now only feeds the hub), the service worker
  (`plugins/sw.client.ts`), the manifest, share tags and Google Fonts (`nuxt.config.ts`). The Thanks card's icon is bundled.
- `audio/engine.ts`: `setHubMuted()` follows the hub's sound switch.
