# Mini Golf (id `golf`)

**Status (20 Dec 2026 NZ):** built and switched on for pupils in one PR, with stand-in art (the drawn icon); paintings owed
(docs/GOLF-ART-PLAN.md).

James, 20 Dec 2026 NZ: "build them all, pocket links can just be called mini golf" (list 4, game 2 in
`docs/handover/open-source-games.md`). Maths comes only from the pupil's ladder, added on top.

## Where it comes from (licence)

Pocket Links by CTBot000, https://github.com/ctbot000/pocket-links (commit d94ed71), **MIT licence**; three.js (MIT), vendored
by the original. Both notices travel in `public/golf/LICENSE.txt`; credited in How to play. No network, no fonts, no assets:
every hole, the ball and the sounds are made in code. Left out: `docs/` screenshots, `tools/` (dev server, solver, validator).

## How it fits together

- **Course:** the original's files, as browser modules, in `public/golf/` (no build step), changed where marked "Games Hub":
  `js/hub.js` (the bridge, new), `js/storage.js` (the record lives in the hub's save), `js/game.js` (mulligan, back to tee
  keeps strokes, round finished), `js/scene.js` (putt line dots, ball colour), `js/main.js` (starts after the hub's save, the
  three maths buttons, the ball picker, the hub's mute), `index.html` and `css/style.css` (buttons). Like Squirm it runs in a
  full-window iframe; `src/games/golf/GolfGame.tsx` owns the bar (⌂ Hub, Goals, How to play, sound, full screen, maths dots),
  the question pop-up, the guide and saving.
- **Save:** `HUB.data.record` (JSON: best, rounds, balls won, ball in use), sent by the hub at start; each change is posted
  back (`save`), and the hub sends it to the server as `stash = { text }` at most every 20 s, straight away after a round or a
  reward, and when the page is left.
- Messages (same origin only, key `mg`): frame to hub `hello`, `save {data, now}`, `ask {id, what, name}`, `round`; hub to
  frame `init {data, mute}`, `answer {id, ok}`, `mute {on}`.

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong answer / Not now |
|---|---|---|---|
| **Putt line** (`line`) | the Putt line button while lining up | dots show where this putt will roll (the same physics run ahead) | toast, try again |
| **Mulligan** (`mulligan`) | the Mulligan button after a stroke, once a hole | the last stroke (and any water penalty) is taken back | toast |
| **New ball** (`ball`) | first go with one of 7 coloured golf balls (white is free) | it's yours for good | not used |

A maths set = `VISIT_QUESTIONS` (5) moments: 2 points + 1 per right answer (inside the 40 a day). "Back to tee" keeps the
strokes (the original reset them), so a mulligan is worth having. Numbers in `shared/golf/config.ts`.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** beat par 30 on the nine holes, the coloured balls, the hub's achievements and the Golden Putter Trophy.
2. **Season game?** No. 3. **Play a day:** 10 rounds a NZ day (James, 21 Dec 2026, "a few weeks out of each game"; points also stop at 40 a day). 4. **Progress:** best round
on the scorecard, rounds on the Goals list. 5. **Achievements:** First Round, Read the Green, Second Chance (3), Ball
Collector (4), Club Regular (10 rounds), Eagle Eye (25), Golf Scholar (25 sets), Golf Days (rounds on 10 days). Trophy
**Golden Putter Trophy** (`golf-trophy`), rounds on 20 days. 6. **Home card:** a sunny cartoon mini golf lane
(`docs/golf-art/config.json`). 7. **Guide:** 4-card welcome (Bella), Skip, "Replay the guide" in How to play; the original's
opening flyover of each hole. 8. **Learning design:** maths sits at stops (before a putt, after a stroke), never mid-roll;
Help me and Hear it come from the shared pop-up; nothing ranks by maths.

**Rounds:** the frame tells the server when all nine holes are played (`round`); `golf_round` counts it if the last counted
one was at least 90 s ago. The score isn't sent (nothing that counts depends on it).

**Teacher:** on/off switch (starts on), Progress tab "rounds" column. **Class quests:** Tee Time (1 round on 5 of 7 days),
Golf Week (5 rounds). Migration `20261220183439_golf.sql` (copied from Squirm's), function `supabase/functions/golf/`
(rules `shared/golf/server.ts`).

Preview: `PREVIEW=golf npx vite --config vite.game-preview.config.ts`.

## 10 rounds a day (21 Dec 2026 NZ)

`ROUNDS_A_DAY` (10): a round (nine holes) uses one when its first putt is taken, so opening the game or reloading costs nothing. The game keeps the count in the pupil's save (`day {date, rounds}`, `public/golf/js/hub.js`); the server's `load` sends `rounds` (10, 20 on a Double Turns Day, null on Unlimited today, via `turnDay`) and `today`, which the page passes in its `init` message. The header shows "Rounds today: n of 10"; with none left a new round shows "That's 10 rounds today! Come back tomorrow" and no putting. Mini Golf is in `UNLIMITED_GAMES`.

## Fun fixes (21 Dec 2026 NZ)

James found it hard to see and the power hard to manage. Changed in public/golf: the whole-hole view is near top-down and stays on (Follow ball is a button); on a tall screen the board turns so its long side runs up the screen; the board fills the space (no 16:10 box); the pull starts anywhere and its power is the finger's distance on the screen (42% of the board's short side is full power), so the same pull is always the same putt; a tiny pull lets go without putting; a short free aim line shows the start of the roll (to the first wall, at most a third), and the maths Putt line still shows the whole roll.
