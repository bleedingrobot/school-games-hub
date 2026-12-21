# Kaiju Dokan (for the hub game Kaiju Dokan)

The game in Kaiju Dokan (`src/games/kaiju`, docs/KAIJU-PLAN.md) is [Kaiju Dokan](https://github.com/tanuu5/kaiju-dokan)
by たぬ (tanuu5), MIT (LICENSE here, and beside the built game in `public/kaiju/`). Copied from commit
`90815e4fb737f9d26c02b8e9db4ac41ebca316d7` (2 Nov 2026). TypeScript and three.js; every picture, sound and the music
are made in code. The hub builds it with its own vite and three: `node scripts/kaiju-city.mjs` writes `public/kaiju/`
(commit it); `scripts/kaiju-city.test.ts` fails while the build is older than this folder.

Left out: the original's tests, headless bot (`src/sim/`), docs and pictures. Changed for the hub (look for `Games Hub`):

- All text in English (menus, results, comic sound words like POW! and KABOOM!, wave messages); no Japanese fonts.
- `src/hub.ts`: the bridge to the hub page (save keys `kaiju.*`, maths moments, pause, sound).
- `src/kaijuColours.ts` and the title's colour row; `Kaiju.setColours`.
- `src/game/game.ts`: Hub and Goals buttons, Power up! (key 1) and Second wind! (key 2) gold buttons once a rampage,
  a Rampage bonus question before the results, the hub hold (nothing moves while a question is up), the save key.
- `src/core/audio.ts`: `setMuted` for the hub's sound switch.
