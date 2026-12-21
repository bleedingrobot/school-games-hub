# Cranky Coop (id `cranky`)

**Status (21 Dec 2026 NZ):** LIVE for pupils with paintings (PR #1516). Hen tip moved to the top and fades after 4 s (James: it covered the hens on phones).

James, 20 Dec 2026 NZ: "Yes build them" (list 6 of `docs/handover/open-source-games.md`, game 5), maths only from the ladder
on top. Name kept: **Cranky Coop**.

## Where it comes from (licence)

Cranky Coop by John Houser, https://github.com/john-c-houser-tech/cranky-coop, **MIT licence** (kept in
`public/cranky/LICENSE.txt`, credited in How to play and on the game's menu). Only `game.html` was taken. Matter.js 0.20.0
(MIT, Liam Brummitt) is bundled as `public/cranky/matter.min.js` instead of loading from cdnjs; Titan One and Nunito
(SIL OFL, from Fontsource) are bundled in `public/cranky/fonts/` instead of Google Fonts. The page makes no network calls.

## How it fits together

- **Farmyard:** the original's one script, as an ES module `public/cranky/game.js` started by `ready()` from `hub.js`,
  served as `public/cranky/index.html` in a full-window iframe like CatDuck Pinball. `CrankyGame.tsx` owns the bar (⌂ Hub,
  Goals, How to play, sound, full screen, maths dots), the question pop-up, the guide and saving.
- **Changed from the original:** 12 more levels (7 to 18, after the original 6); one more Clucky in every line and raccoons a
  little softer (hp 9/22/55, hens do double damage to raccoons) so younger players get a fair go; a few jokes softened
  (raccoons run away with "Back to the bins!" instead of last words); eight hats for the hens unlocked by stars (0, 4, 9, 15,
  21, 28, 36, 45 of 54), drawn in code in `drawHat`; the sound chip hides inside the hub (the hub's switch rules).
- **Save:** `cranky-save` (JSON: `unlocked`, `stars`, `best`, `hat`, `tried`) in `HUB.data`, sent by the hub at start
  (`init`); each change goes back (`save`), and the hub sends it to the server as `stash = { text }` at most every 20 s, at
  once after a level ends. Messages (same origin only, key `ck`): frame to hub `hello`, `save {data, now}`,
  `ask {id, what, name}`; hub to frame `init {data, mute, config}`, `answer {id, ok}`, `mute {on}`.
- **Levels check:** `window.crankyCoop.dev` (start, shoot, power, step, coons) lets a Playwright script replay shots
  deterministically. A greedy search (40 tries a shot) beats most levels with the normal line; the hardest (5, 6, 12, 16-18)
  are meant to need a power used well, a spare hen or a bonus hen.

**2 new levels a day** (James, 21 Dec 2026): a pupil can win at most `NEW_LEVELS_A_DAY` (2) levels they haven't won before each NZ day (18 levels); replays of won levels are free. The game counts them in its save (`day {date, n}` in the `cranky` save); the server's `load` sends `newLevels` (2, 4 on a Double Turns Day, null on Unlimited today, from `settings_of` via `turnDay`) and `today`, which `CrankyGame.tsx` passes in the `init` message. Cranky is in `UNLIMITED_GAMES`. A level locked for today shows "🌙 Tomorrow".

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong / No thanks |
|---|---|---|---|
| **Spare hen** (`rescue`) | out of hens with raccoons left, once a level (the farmyard waits) | one more Clucky | level lost |
| **Bonus hen** (`lucky`) | HUD button during a level, once a level | a random power hen joins the line | no bonus hen this level |
| **Egg bonus** (`bonus`) | level-cleared card, once a clear | +`BONUS_PERCENT` (20%) score (best score and stars) | no bonus this time |
| **New hat** (`wear`) | the first time the hens wear a hat unlocked by stars | the hat is yours | not chosen |

A maths set = `VISIT_QUESTIONS` (5) moments: 2 points + 1 per right answer (inside the 40 a day). Numbers in
`shared/cranky/config.ts`; the server is CatDuck Pinball's, copied (`shared/cranky/server.ts`).

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** three stars on all 18 levels, every hat; the hub's achievements and the Golden Egg Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (short levels; maths is optional). 4. **Progress:** stars and best score
per level on the menu, hats, maths dots on the bar. 5. **Achievements:** First Fling, Spare Hen, Bonus Flock (5), Egg Bonus
(10), Hat Collector (5), Never Give Up (10), Coop Champion (25 sets), Farm Days (10 days). Trophy **Golden Egg Trophy**
(`cranky-trophy`), sets on 20 days. 6. **Home card:** a cranky hen flying at a raccoon fort (`docs/cranky-art/config.json`).
7. **Guide:** 5-card welcome (Bella), Skip, "Replay the guide" in How to play; the original's "Drag the hen back" hint and
hen tips. 8. **Learning design:** maths sits at stops (out of hens, the level card, the hat picker), never mid-fling; Help me
and Hear it come from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Progress tab "maths sets" column. **Class quests:** Coop Day (1 set on 5 of 7 days),
Coop Week (5 sets). Migration `20261220212543_cranky.sql` (copied from CatDuck Pinball's), function
`supabase/functions/cranky/`.

Preview: `PREVIEW=cranky npx vite --config vite.game-preview.config.ts`.
