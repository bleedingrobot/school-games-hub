# Skateboard Halfpipe (id `halfpipe`)

**Status (20 Dec 2026 NZ):** built and switched on for pupils with its paintings (home card, trophy, quest pictures),
PR #1517.

James, 20 Dec 2026 NZ: "Yes build them" (list 6 of `docs/handover/open-source-games.md`, game 4), maths only from the ladder
on top. Name kept: **Skateboard Halfpipe**.

## Where it comes from (licence)

Skateboard Halfpipe by Matthias Max, https://github.com/locorida/skateboard-halfpipe, **MIT licence** (kept in
`public/halfpipe/LICENSE.txt`, credited in How to play and the page's head). Only `halfpipe.js` was taken (its `index.html`,
German texts, docs and `sim/` were left out). Everything is drawn in code; the original has no sound or other assets.

## How it fits together

- **Park:** the original's `halfpipe.js` (one classic script, 3D on a 2D canvas, no library) in `public/halfpipe/`, served
  as `public/halfpipe/index.html` in a full-window iframe like CatDuck Pinball. `HalfpipeGame.tsx` owns the bar (⌂ Hub, Goals,
  How to play, sound, full screen, maths dots), the question pop-up, the guide and saving.
- **Changed in `halfpipe.js` (marked "Games Hub"):** best scores go through `window.HalfpipeStore` (the hub's save);
  `window.HalfpipeHooks` (`timeUp`, `over`, `sfx`, `menu`); new API `begin(lucky)`, `addTime(s)`, `stop()`, `bonus(pct)`,
  `reloadBest()`, `best`. When the clock runs out the ride pauses once a session for the extra-time question; a lucky start
  doubles points for its seconds; the canvas's own ready/over boxes and tap-to-start are off while the page's menu shows.
- **Added:** `menu.js` (park, ride and mode picks; Drop in; Lucky start; end card with the session bonus; Time's up panel;
  touch buttons ⟲ ▼ Jump ▲ ⟳ on touch screens; canvas scaled to the window), `sound.js` (small WebAudio effects that obey
  the hub's switch), `hub.js` (CatDuck's bridge, message key `hp`). English texts are passed in `data-texts`.
- **Unlocks** (best score in any park): Street park 1,500, Stunt scooter 3,000, BMX 5,000, BMX park 8,000 (BMX only). The
  first go on each new one is a maths moment.
- **Save:** `halfpipe-best`, `halfpipe-best-street`, `halfpipe-best-bmx`, `halfpipe-tried`, `halfpipe-choice`,
  `halfpipe-sessions` in `HUB.data`, sent by the hub at start (`init`); each change goes back (`save`), and the hub sends it
  to the server as `stash = { text }` at most every 20 s, at once for a new best.

## How the maths gets in (way A, from the pupil's ladder)

| Moment | Server name | When | Right answer | Wrong / No thanks |
|---|---|---|---|---|
| **Extra time** | `rescue` | a 60-second session's clock runs out, once a session (the ride waits) | +`EXTRA_SECONDS` (20) | session over |
| **Lucky start** | `lucky` | menu button before a session | double points for `LUCKY_SECONDS` (30) | try another question |
| **Session bonus** | `bonus` | end card, once a session | +`BONUS_PERCENT` (20%) score (counts for best and unlocks) | no bonus |
| **New ride or park** | `wear` | the first go on one unlocked by best score | it's yours | not this time |

A maths set = `VISIT_QUESTIONS` (5) moments: 2 points + 1 per right answer (inside the 40 a day). Numbers in
`shared/halfpipe/config.ts`; the server is CatDuck Pinball's, copied (`shared/halfpipe/server.ts`), moment names kept.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** beat your best in each park, unlock every ride and park; the hub's achievements and the Golden Skateboard
Trophy. 2. **Season game?** No. 3. **Play a day:** no limit (short sessions; maths is optional). 4. **Progress:** best score
and the next unlock on the menu, maths dots on the bar. 5. **Achievements:** Drop In, One More Run, Lucky Wheels (5), Crowd
Pleaser (10), Park Explorer (3), Never Stop Rolling (10), Park Legend (25 sets), Skate Days (10 days). Trophy **Golden
Skateboard Trophy** (`halfpipe-trophy`), sets on 20 days. 6. **Home card:** a sunny skate park with a skater flying over
the halfpipe (`docs/halfpipe-art/config.json`). 7. **Guide:** 5-card welcome (Bella), Skip, "Replay the guide" in How to
play; the original's on-screen pump hint. 8. **Learning design:** maths sits at stops (menu, end card, a paused clock), never
mid-trick; Help me and Hear it come from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Progress tab "maths sets" column. **Class quests:** Skate Day (1 set on 5 of 7
days), Skate Week (5 sets). Migration `20261220212549_halfpipe.sql` (copied from CatDuck's), function
`supabase/functions/halfpipe/`.

Preview: `PREVIEW=halfpipe npx vite --config vite.game-preview.config.ts`.

**Sessions a day** (James, 21 Dec 2026): a pupil can start `SESSIONS_A_DAY` (10) sessions each NZ day, so the game lasts weeks; Drop in! (free ride too) uses one; the park counts them in its save (`halfpipe-day {date, n}`). The server's `load` sends `turns` (10, 20 on a Double Turns Day, null on Unlimited today, from `settings_of` via `turnDay`) and `today`. `halfpipe` is in `UNLIMITED_GAMES`, `teacher_set_unlimited_today()` and `century_turns_games()` (migration `20261221…` from the shared Daily turns commit). When none are left the game shows "🌙 That's 10 sessions today! Come back tomorrow" (public/halfpipe/menu.js).
