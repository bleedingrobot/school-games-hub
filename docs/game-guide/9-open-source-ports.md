# 9. Turning an open source game into a hub game (a port)

Most new games since 19 Dec 2026 are MIT/CC0 browser games with ladder maths added on top (about 35 built 19 to 21 Dec). This part is what those threads learned. The rest of the guide still applies (server marks everything, migration, achievements, quests, tests, going live).

## Picking

- **Pick for fun, not for a maths idea** (James, 20 Dec 2026). Rank by how excited a 9-year-old would be and how often they'd replay it: action, chaos, bosses, stunts. A list of tidy, calm puzzle games was sent back ("find me some really fun ones").
- Must-pass rules, the score out of 20 and how to search are in [docs/handover/open-source-games.md](../handover/open-source-games.md). The licence must cover **code, art and music**; art marked "all rights reserved" rules a game out (SledRun). When models or art have no clear source, draw your own in code (Claw's `toyModels.ts`, Snap Safari).
- Keep the original's gameplay unless James says otherwise (Fruit Slice Party's and Quimbleshaw's bombs stayed).
- Keep its licence file next to the engine (`public/<id>/LICENSE.txt`) and a "Based on <game> by <author>" line in How to play.

## Strip before anything else

Every port had some of these: analytics (GTM/GA, PostHog, Cloudflare beacon), a service worker or web manifest (they would claim the hub's address), Google Fonts (bundle the font files instead), share cards, online or multiplayer play, chat, typed names, URL test flags, brand names (Roadster's car was a Tesla), and non-English text (translate it: Fruit, Kaiju). Grep the clone for `fetch(`, `gtag`, `posthog`, `serviceWorker`, `fonts.googleapis`, `WebSocket` before planning.

## Where the engine lives (copy the nearest example)

| The original is… | Put it | Examples |
|---|---|---|
| Plain JS / ES modules, no build | `public/<id>/`, edited in place, each edit marked `Games Hub` | `public/catduck`, `public/hockey`, `public/fruit`, `public/golf`, `public/tanks` |
| TS or Vite source the hub can build | source in `src/games/<id>/<dir>/`, built by `node scripts/<id>-<dir>.mjs` into `public/<id>/`; a `scripts/<id>-<dir>.test.ts` fails if the build is stale | `scripts/merry-engine.mjs`, `squirm-engine.mjs`, `blocky-engine.mjs`, `rugby-kick.mjs` |
| Its own framework/toolchain (Nuxt, planck…) | `vendor/<id>/` with the pinned commit, `hub.patch` and `build.sh`; output committed to `public/<id>/` | `vendor/doodle-drive`, `vendor/paper-plane`, `vendor/rail-builder` |
| Small React/TS game | straight into `src/games/<id>/`, no iframe | Menagerie, Paper Boat, KleptoKitty, Claw |

- **Iframe games:** the hub screen `src/games/<id>/<Id>Game.tsx` is a thin wrapper copied from a sibling (rename the CSS prefix), with the `<iframe>` and `TurnPhoneCard` if it's wide. The frame talks to the hub by `postMessage` with a per-game key through a `hub.js` in the frame; questions still use the shared pop-up and your server function.
- **Editing a `vendor/` patch:** clone, check out the pinned commit, `git apply hub.patch`, change, then `git add -A -N . && git diff -- . ':!package-lock.json' > hub.patch`, and rerun `build.sh`.
- **Start the engine only after the hub is ready** (inside `HUB.ready` / after the bridge's init). Crayon Contraptions started early and lost saves and answers on live (PR #1543).
- **Saves:** move the original's `localStorage` keys into the server save as JSON, under a per-game prefix; device settings (sound, quality) stay local. The save body is capped near 64 KB: gzip big saves (Hivebound's `{z}`) or save a seed plus the list of moves and replay it (Rail Builder).
- **Sound:** replace the original's sound library with `sharedAudio()`; never call a Babylon/three audio engine's `dispose` (it closes the hub's audio: Deep Salvage). Replace GSAP (own licence) with a small tween (Salvage's `juice.ts`).
- **Touch:** many originals are mouse or keyboard only. Add a stick and big buttons (Wobble Rush, Snowdrift), multi-finger pointer events (CatDuck), and show key letters on computers only (Pulse Grid). Don't use an engine's `autoFullscreen` (hid the hub buttons on phones: Merry).
- **A test hook:** expose `window.__<id>` behind `?debug` (autopilot, skip to level, read state) so Playwright can drive it (`window.__whisker`, `window.wobble.autopilot(true)`).
- **`npm install` of a clone** is often blocked here. Build with the hub's own vite and no install (Rail Builder's `npm run rails:frame`), or `npm i --no-save` with the patch leaving out `package*.json` (Hivebound).

## Renaming a copied game

Grep the old id everywhere after copying a sibling: Rail Builder went live saying "your teacher has turned it off" because `entry.ts` and `src/data/rails.ts` still read `lines_enabled` / `teacher_set_lines` (PR #1557).

## Keep its best scores

Most originals already keep a best score or time in `localStorage`. Carry it into the save and put it on the leaderboard with one or two more ([11-leaderboards.md](11-leaderboards.md)).

## Make it last

Originals are often made to be finished in one sitting. If the game has levels or unlocks, count their levels and unlocks and open them over 3 to 4 weeks of school days ([1-design.md](1-design.md) question 3), so no pupil empties a game in its first week.

## Things James sent back after playing

Plan a follow-up PR: he or the pupils play every game the day it goes live.
- **Too easy without a maths check at the end:** Doodle's flag question, Hockey's goal check, Crayon's basket question, Rugby's goal bonus ([1-design.md](1-design.md) "Maths moments in a port").
- **Too hard or unwinnable:** CatDuck ("I can't win"), KleptoKitty (gems you couldn't reach), Fruit's old Expert. Check the original's levels with a bot or a pure check before going live ([7-testing.md](7-testing.md) "Unwinnable levels").
- **Controls and view:** Mini Golf moved to top-down with a short aim line; Whisker Trap on phones was "unplayable" until the board filled the screen with big cells; Paper Boat's keys steered too hard. Little Lines was **removed** (awkward keys, hard start, track you couldn't see): the first minute must point at exactly what to tap.
