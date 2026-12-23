# Magic Star Adventure (for the hub game Magic Star Adventure)

The game in Magic Star Adventure (`src/games/magicstar`, docs/MAGICSTAR-PLAN.md) is
[Magic Star Adventure](https://github.com/ambuj90/magic-star-adventure-threejs) by Ambuj Sharma, MIT (LICENSE here, and
beside the built game in `public/magicstar/`). Copied from the main branch on 22 Dec 2026 NZ. JavaScript and three.js;
the worlds, heroes and sounds are made in code. The hub builds it with its own vite and three:
`node scripts/magicstar-world.mjs` writes `public/magicstar/` (commit it); `scripts/magicstar-world.test.ts` fails while
the build is older than this folder, or if any jump can't be made (`scripts/validate-levels.mjs`, from the original).

Left out: docs and screenshots, the Python test, the deploy workflow, `package.json`. Changed for the hub (look for `Games Hub`):

- `src/fonts.css` + `src/fonts/`: Fredoka (SIL OFL, `src/fonts/OFL.txt`) bundled from @fontsource/fredoka 5.2.8.
- `src/hub.js`: the bridge to the hub page (save key `magicstar.save.v1`, maths moments, pause, sound).
- `src/game/characters.js`: Kiwi, Penguin, Cat and Dino heroes; `src/main.js` locks every hero after Explorer until a right answer.
- `src/game/levels.js`: worlds 6-10 (Kiwi Bush, Snowy Peaks, Coral Reef, Toffee Canyon, Moon Palace) and 11-20 (Jandal Beach to Rainbow Kingdom); `src/game/World.js` takes a theme's own leaf, flower and hill colours; `src/game/storage.js` opens the world after the last one finished; the world list scrolls.
- `src/game/Game.js`: Star power! (key 1) and Extra heart! (key 2) gold buttons once a world, the hub hold (nothing moves while a question is up), phase messages.
- `src/main.js`: Hub and Goals buttons, a Level bonus question before the results, one sound switch with the hub.
- `index.html`: the hub buttons, the gold buttons, the credit line; Reset Progress hidden in the hub.
- `src/game/storage.js`: the save key, unlocked heroes kept.
