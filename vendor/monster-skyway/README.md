# Monster Skyway (Games Hub copy)

From https://github.com/yanivalfasykeelusa/james-monster-skyway (MIT licence, see LICENSE). Built into `public/skyway/` by
`node scripts/skyway-build.mjs` and opened in a full-window frame by `src/games/skyway/SkywayGame.tsx`.

Kept: `src/` and `index.html` (tests, docs, screenshots, scripts and the family story pages left out). Truck portraits
converted from PNG to WebP.

Games Hub changes:
- `src/hub.mjs` (new): talks to the hub page (maths moments, save, pause, sound, Hub and Goals buttons).
- `src/core.mjs`: truck star prices 300 to 4500 (were 12 to 100: one race opened nearly every truck; then 60 to 1200 for a few hours, still under a week); a won truck stays selectable.
- `src/main.mjs`: 6 star races a day (`monster-skyway.day.v1`; more races stay free, without stars or a Star bonus); Mega turbo gold button once a race (8 s in, key 1, right answer = 6 s turbo); Star bonus question before
  the results (right = +15 stars); every truck after the first needs its stars and then one right answer in the garage
  (kept in `monster-skyway.trucks.v1`); feedback form, garage move to a new site and reset removed; the race holds while
  a hub card is up instead of pausing on blur.
- `index.html`: "James' Garage" wording, the family story link, feedback and garage-move dialogs removed; Hub, Goals and
  Mega turbo buttons and a credit line added.
- `src/style.css`: Games Hub additions at the foot.
- Removed `src/feedback.mjs` and `src/garage-transfer.mjs`.
