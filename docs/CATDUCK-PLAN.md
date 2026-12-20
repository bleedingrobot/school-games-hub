# CatDuck Pinball (id `catduck`)

**Status (21 Dec 2026 NZ):** live with painted art; six tables with ten levels each and Endless mode (see below).

James, 20 Dec 2026 NZ: "build them all" (list 4 of `docs/handover/open-source-games.md`, game 5), maths only from the ladder on
top. Name kept: **CatDuck Pinball**.

## Six tables, levels and Endless mode (21 Dec 2026 NZ)

James: "add 5 more, ... 10 levels of points to achieve, ... 2 levels per day, with an endless play mode with maths checks".
- **Tables** (`public/catduck/src/tables.js`): Lily Pond (the original), Candy Castle, Snowy Peak, Jungle Temple, Star Station,
  Pirate Cove. All share the fair frame in `table.js`; each has its own bumpers, targets, rollover word, ramp word (one or two
  ramps), bonus name, colours and paintings (`public/catduck/art/<table>/`, configs `docs/catduck-tables-art`,
  `docs/catduck-table-trophies-art`). The menu's ◀ ▶ picks one (kept in the save as `catduck-table`).
- **Levels:** ten score targets per table in `shared/catduck/config.ts` `LEVEL_TARGETS` (copied in tables.js for playing on its
  own; the test checks they match). Set from a bot sim (`/tmp` only): level 7 is about the middle score of a bot that misses 3
  flips in 10, level 10 nearly twice it. Reaching the target ends the game, cleared (the bonus after a game can clear it too).
  The server's `level` action keeps it only if it is the next level, the score reaches the target and fewer than
  `LEVELS_PER_DAY` (2) were cleared on that table today (table `catduck_levels`, migration 20261221054835_catduck_tables.sql).
  After two, the table is free play until tomorrow.
- **Endless:** once all ten are cleared. Every lost ball asks a ladder question (`endless` moment); right brings it back, wrong
  or "Finish" ends the game. Best endless score per table in the save (`catduck-endless`).
- **Achievements:** level 5 and all 10 on each table, Endless 10 and 50 right answers; a trophy for all ten levels of each new
  table (Candy Crown, Snowflake, Golden Banana, Rocket, Treasure Chest). The fairness test runs on every table and also fails a
  ball juggled up top for 15 s (a bumper too near a wall did that once).

## Where it comes from (licence)

CatDuck Pinball by bindy, https://github.com/bindy/makefun-pinball-20261209, **MIT licence** (kept in
`public/catduck/LICENSE.txt`, credited in How to play and the page's own head). Only `game/` was taken: the make.fun entry
files (`main.ts`, `serve.ts`, `vendor/`, `out/`, `shots.json`, the screenshot scenes) were left out. Everything is drawn in
code and every sound is synthesised, so there are no other assets.

## How it fits together

- **Table:** the original's ES modules in `public/catduck/src/` (no build step), served as `public/catduck/index.html` in a
  full-window iframe like Squirm. `CatDuckGame.tsx` owns the bar (⌂ Hub, Goals, How to play, sound, full screen, maths dots),
  the question pop-up, the guide and saving.
- **Changed from the original:** `input.js` uses pointer events (several fingers: left half = left flipper, right half = right
  flipper; while the ball waits on the plunger any press charges it and letting go launches), keys kept. The title and game-over
  screens are page buttons (`index.html` menu: Play, Lucky start, the pond bonus, ball colours) instead of "press Space/Enter".
  `skins.js` adds seven ball colours unlocked by best score (0, 3k, 8k, 15k, 25k, 40k, 60k).
- **Fair table (20 Dec 2026, James: "it seems like I can't win"):** a simulation showed skill made no difference in the
  original: about 9 balls in 10 fell down the left outlane in 4 seconds without reaching a flipper, every strong launch took the
  same path (speed cap), the inlanes were pockets that trapped the ball, and balls off the ramp fell back down the launch lane.
  Now: banks over both outlanes, higher slingshots, inlane guides level with the flippers, a one-way gate on the launch lane,
  launches that differ, 240 steps a second, and a trapped ball is served again free. The only way to lose a ball is between the
  flippers; `shared/catduck/catduck.test.ts` checks that.
  `hub.js` is the bridge; `audio.js` obeys the hub's sound switch.
- **Save:** `catduck-best`, `catduck-games`, `catduck-tried`, `catduck-ball` in `HUB.data`, sent by the hub at start (`init`);
  each change goes back (`save`), and the hub sends it to the server as `stash = { text }` at most every 20 s, at once for a new
  best. Messages (same origin only): frame to hub `hello`, `save {data, now}`, `ask {id, what, name}`; hub to frame
  `init {data, mute, config}`, `answer {id, ok}`, `mute {on}`.

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong / Not now |
|---|---|---|---|
| **Rescue ball** (`rescue`) | the last ball drains, once a game (the table waits) | one more ball | game over |
| **Lucky start** (`lucky`) | menu button before a game | double score for `LUCKY_SECONDS` (30) | try another question |
| **Pond bonus** (`bonus`) | game-over menu, once a game | +`BONUS_PERCENT` (20%) score (best score, new balls) | no bonus this time |
| **New ball** (`wear`) | the first go with a ball unlocked by best score | the ball is yours | not chosen |

A maths set = `VISIT_QUESTIONS` (5) moments: 2 points + 1 per right answer (inside the 40 a day). Numbers in
`shared/catduck/config.ts`; the server is Squirm's, copied (`shared/catduck/server.ts`).

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** beat your best score, unlock all seven balls; the hub's achievements and the Golden Lily Pad Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (short arcade games; maths is optional). 4. **Progress:** best score and
balls on the menu, maths dots on the bar. 5. **Achievements:** First Flip, Saved by the Duck, Lucky Cat (5), Pond Bonus (10),
Ball Collector (5), Never Give Up (10), Pond Champion (25 sets), Pond Days (10 days). Trophy **Golden Lily Pad Trophy**
(`catduck-trophy`), sets on 20 days. 6. **Home card:** the pond table with the cat and the duck (`docs/catduck-art/config.json`).
7. **Guide:** 5-card welcome (Bella), Skip, "Replay the guide" in How to play; a "Hold to launch" tip on the table for the first
launches. 8. **Learning design:** maths sits at stops (menu, a drained last ball), never mid-flip; Help me and Hear it come
from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Progress tab "maths sets" column. **Class quests:** Pinball Day (1 set on 5 of 7
days), Pinball Week (5 sets). Migration `20261220180725_catduck.sql` (copied from Squirm's), function
`supabase/functions/catduck/`.

Preview: `PREVIEW=catduck npx vite --config vite.game-preview.config.ts`.
