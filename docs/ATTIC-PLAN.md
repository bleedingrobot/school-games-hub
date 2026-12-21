# Magic Attic (id `attic`)

**Status (20 Dec 2026 NZ):** built and switched on for pupils with drawn stand-in art (see the git log for the PR). Paintings
owed (docs/ATTIC-ART-PLAN.md).

James, 20 Dec 2026 NZ: "build them" (list 5 of `docs/handover/open-source-games.md`, game 2), maths only from the ladder on
top. Name kept: **Magic Attic**.

## Where it comes from (licence)

Magic Attic: Hidden Objects by LumioLab (BeastX889), https://github.com/BeastX889/magic-attic, **MIT licence** (kept in
`public/attic/LICENSE.txt`, credited in How to play and the page's own head). Only `index.html` and `src/` were taken; `tools/`
(screenshot pages, zip builder, smoke test) and `docs/` screenshots were left out. Every room and object is drawn in code and
the music and sounds are synthesised, so there are no other assets.

## How it fits together

- **Rooms:** the original's ES modules in `public/attic/src/` (no build step), served as `public/attic/index.html` in a
  full-window iframe like CatDuck Pinball. `AtticGame.tsx` owns the bar (⌂ Hub, Goals, How to play, sound, full screen,
  maths dots), the question pop-up, the guide and saving.
- **Changed from the original (marked `HUB` in the code):** `portal.js` (the ad-portal SDK adapter) is replaced by a small
  hub adapter: no SDKs, no ads; the save and the mute come from the hub. `main.js`: the "Free / Watch ad" buttons become
  maths moments, a room bonus button on the win card, tap the clock for Relaxed mode, no "more games" link. `game.js`: save
  key `attic-save-v1`, the clock is 7 s for each thing on the list (James, 20 Dec 2026), a wrong tap costs 2 s (was 3),
  Relaxed mode (no clock, no penalty, stars from few misses) that costs one maths question at the start of each room,
  `?reset` removed.
- **Save:** `attic-save-v1` in `HUB.data`, sent by the hub at start (`init`); each change goes back (`save`), and the hub sends
  it to the server as `stash = { text }` at most every 20 s. Messages (same origin only, key `ma`): frame to hub `hello`,
  `save {data, now}`, `ask {id, what}`; hub to frame `init {data, mute, config}`, `answer {id, ok}`, `mute {on}`.

**10 new rooms a day** (James, 21 Dec 2026): rooms never run out, so a pupil can clear at most `NEW_ROOMS_A_DAY` (10) rooms they haven't cleared before each NZ day; replays of cleared rooms (Retry, or the "Play room N again" card) are free. The game counts them in its save (`attic-save-v1` gets `day {date, n}`); the server's `load` sends `newRooms` (10, 20 on a Double Turns Day, null on Unlimited today, from `settings_of` via `turnDay`) and `today`, which `AtticGame.tsx` passes in the `init` message. Attic is in `UNLIMITED_GAMES`. The next room past the limit shows "Rooms done!" instead of starting.

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong / Not now |
|---|---|---|---|
| **More boosters** (`boost`) | a booster (hint, freeze, time) at 0 is tapped | +`BOOST_GIFT` (2) of it | none (coins still buy one) |
| **More time** (`rescue`) | the clock runs out, once a room | +`RESCUE_SECONDS` (30) and carry on | retry, or buy time with coins |
| **Room bonus** (`bonus`) | the win card, once a room | the room's coins doubled | no bonus |
| **Halfway** (`half`, no tally) | half the list found, every room (clock waits) | +`HALF_SECONDS` (10), or `HALF_COINS` (10) in Relaxed mode | carry on |
| **Relaxed mode** (`relax`, no tally) | the start of each room while Relaxed is chosen, or tapping the clock | no clock in this room | the clock stays on this room |

A maths set = `VISIT_QUESTIONS` (5) moments: 2 points + 1 per right answer (inside the 40 a day). Numbers in
`shared/attic/config.ts`; the server is CatDuck Pinball's, copied (`shared/attic/server.ts`).

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** endless rooms (six themes come back harder), three stars a room, collect golden mice; the hub's achievements
and the Golden Mouse Trophy. 2. **Season game?** No. 3. **Play a day:** no limit (maths is optional). 4. **Progress:** level,
coins and stars in the game, maths dots on the bar. 5. **Achievements:** First Find, Bright Idea, Just in Time, Coin Collector
(5), Booster Box (10), Treasure Chest (20), Attic Explorer (25 sets), Attic Days (10 days). Trophy **Golden Mouse Trophy**
(`attic-trophy`), sets on 20 days. 6. **Home card:** the cosy witch's attic (`docs/attic-art/config.json`). 7. **Guide:**
5-card welcome (Bella), Skip, "Replay the guide" in How to play. 8. **Learning design:** maths sits at stops (an empty booster,
time up, the win card), never mid-search; Help me and Hear it come from the shared pop-up; nothing ranks by maths. Younger
pupils (Years 1 to 3): Relaxed mode (one question a room); word lists start at level 4 (pictures before that).

**Teacher:** on/off switch (starts on), Progress tab "maths sets" column. **Class quests:** Attic Day (1 set on 5 of 7 days),
Attic Week (5 sets). Migrations `20261220191951_attic.sql` (copied from CatDuck Pinball's) and `20261220210416_attic_relax.sql` (relax, half), function `supabase/functions/attic/`.

Preview: `PREVIEW=attic npx vite --config vite.game-preview.config.ts`; the rooms alone: `public/attic/index.html` (plays as
the original, on this browser's storage; `window.__ha` is the original's test handle).
