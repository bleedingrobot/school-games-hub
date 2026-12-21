# Demolition Derby (for the hub game Demolition Derby)

The game in Demolition Derby (`src/games/derby`, docs/DERBY-PLAN.md) is [Demolition Derby](https://github.com/kjregan120/demolition-derby)
by kjregan120, based on Patrick Hable's drcollect/demolition-derby, MIT (LICENSE here, and beside the built game in
`public/derby/`). Copied from commit `db7e864ec3f162f9aca28a1b06e25545a70de40d` (14 Dec 2026). TypeScript, three.js and
Rapier; the five car models (`public/models/cars/`) are MIT too (ASSETS.md), every sound is made in code. The hub builds it with its own
vite, three and Rapier: `node scripts/derby-build.mjs` writes `public/derby/` (commit it); `scripts/derby-build.test.ts`
fails while the build is older than this folder.

Left out: the original's dev pages and testkit (`dev/`, `src/dev/`), the Blender car scripts, BRIEF.md, the link-preview
picture and tags, Google Fonts (Grandstander, OFL, is in `src/ui/fonts/`), and the Zero Sparse sponsor skin (a real
company's name and logo: `SKINS` is empty, so its decals in the endurance model never show). Changed for the hub (look for `Games Hub`):

- Kinder words: "wrecked" is "knocked out" / "out", Total Destruction is "All vs you", the Wrecks column is K.O.
- `src/hub.ts`: the bridge to the hub page (save keys `derby.*`, maths moments, pause, sound).
- `src/hubGame.ts`: locked cars and paints, the Derby points career and ranks, the gold Pit crew button, the big gold offers.
- `src/ui/screens.ts`: Hub and Goals buttons, rank line, credit line, locks in the garage (the Wedge is the first car), results return their panel.
- `src/main.ts`: the hub hold (nothing moves while a question or offer is up), Pit crew, Second chance, Derby points and Double points after a match.
- `src/game/match.ts` `repairPlayer` / `revivePlayer`, `src/car/car.ts` `repair`.
