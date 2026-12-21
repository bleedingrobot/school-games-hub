# Menagerie (the `menagerie` game's 3D stack)

This folder is an adapted copy of **Menagerie** by Fidget Robot, https://github.com/fidgetbot/menagerie, used under the MIT
licence ([LICENSE-menagerie.txt](LICENSE-menagerie.txt), "Copyright (c) 2026 Fidget Robot"). Physics is Rapier
(`@dimforge/rapier3d-compat` 0.20.0, Apache-2.0), drawing is three.js (MIT).

| File | From the original |
|---|---|
| `engine.ts` | `src/main.ts`, moved inside `startMenagerie(container, hooks)` |
| `rounded-arcball.ts`, `camera-exploration.ts`, `contact-audio-detector.ts`, `audio-dynamics.ts`, `expansion-colliders.json` | the same files in `src/` |
| `models/*.glb` | `public/models/` (the six animals in play; the unused dragonfly is left out) |
| `stack.css` | the bubble and score parts of `src/style.css` |
| `sounds.ts` | new: replaces `src/ceramic-audio.ts` and its Stable Audio clips |

Left out: `assets/` (Blender sources and big previews), `spikes/`, `studies/`, the PWA files, the flight recorder
(`src/trace.ts`), the test scripts and the audio generator.

## What changed

- **One game per call, no globals.** The page elements (canvas, score) are made inside a `.mn-root` element in the
  container; `destroy()` stops the loop, removes the window and document listeners, clears the timers, frees the Rapier
  world and the renderer and removes the elements. Rapier's WebAssembly is set up once per page.
- **Sounds** are made in the browser with the hub's shared sound player (`src/lib/audio.ts`): bell-like ceramic clinks,
  a low thud for the ground and a quick rising bubble pop. The original's recorded clips were made with Stable Audio, so
  they are not used.
- **The page's own buttons** replace the original's sound, bubble-loops, replay and share-trace buttons. Diagnostics and
  the dev-only URL settings are switched off.
- **Styles** are `stack.css`: every rule is under `.mn-root` and every class and animation starts with `mn-`.
- **Hub additions** (marked "Hub" in `engine.ts`): `setPaused` (the tower stands still while a pop-up is open), a rescue
  when the tower falls (the hooks' `ask('rescue')`; a right answer puts the tower back as it stood after the last animal
  was counted, up to `RESCUES_PER_RUN` a run), `glue()` (the animals stacked so far become fixed bodies, after every
  `GLUE_EVERY`), `swap()` (the waiting animal is swapped for the next one), and `state` / `runEnded` callbacks.
