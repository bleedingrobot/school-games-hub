# Musical Match Saga (id `match`)

**Status (21 Dec 2026 NZ):** built, painted and switched on for pupils (PR #1525).

James, 21 Dec 2026 NZ: "Build all five" (list 7 of `docs/handover/open-source-games.md`, game 4), maths only from the ladder
on top. Name kept: **Musical Match Saga**. The hub's first match-3.

## Where it comes from (licence)

Musical Match Saga by Hannah Olbrich, https://github.com/hannahro15/Musical-Match-Saga (commit 575e795), **MIT licence**
(kept in `public/match/LICENSE.txt`, credited in How to play and on the game's own footer). Pacifico font: SIL OFL
(`public/match/styles/fonts/OFL.txt`). No analytics; the page makes no network calls. Left out: tests, privacy and
accessibility pages, web manifest, share images and the footer links.

## How it fits together

- **Board:** the original's plain ES modules, unchanged except where marked "Games Hub", served as
  `public/match/index.html` in a full-window iframe like Cranky Coop. `MatchGame.tsx` owns the bar (⌂ Hub, Goals, How to
  play, sound, full screen, maths dots), the question pop-up, the guide and saving.
- **Changed from the original:** every stored value goes through `hub.js` (the pupil's save on the school's server, so a
  shared iPad never mixes two pupils); the clock starts on **Extra time** (x2) so Years 1-3 aren't rushed (Normal and No timer
  stay on the menu); the four maths moments (`src/hubMoments.js`); painted instrument tiles and stage (`styles/hub.css`,
  `art/`); footer links removed.
- **Save:** the original's `musicalMatchSaga*` keys (level game, best score, highest level, badges, its own top 10, timer
  setting, tutorial done) in `HUB.data`, sent by the hub at start (`init`); each change goes back (`save`), and the hub sends
  it to the server as `stash = { text }` at most every 20 s and when leaving. Messages (same origin only, key `mm`): frame to
  hub `hello`, `save {data, now}`, `ask {id, what}`; hub to frame `init {data, mute, config}`, `answer {id, ok}`, `mute {on}`.

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong / Not now |
|---|---|---|---|
| **Keep going** (`rescue`) | out of moves, once a level (the original's Keep Going offer) | +`KEEP_GOING_MOVES` (5) moves | level ends |
| **More time** (`clock`) | the clock runs out with moves left, once a level attempt | +`MORE_TIME_SECONDS` (30, x2 on Extra time) | level ends |
| **Power note** (`lucky`) | ✨ button under the scores, once a level attempt | one tile becomes a "clear all" note | nothing this level |
| **Combo bonus** (`combo`) | a combo pops (after the swap settles, not on a winning move), up to `COMBO_ASKS` (3) a level attempt, 3 moves apart | the combo's points again + 1 move | nothing |
| **Encore bonus** (`bonus`) | 👏 button on the level-complete card (and the final card) | +`BONUS_PERCENT` (20%) of the level's score | no bonus |

The clock pauses while a question is open. **40 levels** in four acts of 10 (21-40 added 23 Dec 2026; each act starts gentle and ramps). With no saved game, a pupil who has won level 20 or later gets Continue from the next level (Play still starts at level 1). **3 new levels a NZ day** (James, 21 Dec 2026; `NEW_LEVELS_A_DAY`): replays of levels already won are free, the count is in the game's own save (`musicalMatchSaga.day`, `src/hubDay.js`), the server sends the allowance (doubled on a Bonus Turns Day, none on Unlimited today). **Sounds** (`src/sounds.js`, made in the browser, the original had none): swap, pop, combo, special, win, lose; they follow the hub's 🔊 switch. Migration `20261221081840_match_more.sql` adds the combo tally, Combo Crescendo and the turn lists. A maths set = `VISIT_QUESTIONS` (5) moments: 2 points + 1 per right answer
(inside the 40 a day). Numbers in `shared/match/config.ts`; the server is Cranky Coop's, copied (`shared/match/server.ts`).

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** all 40 levels, best score, the game's own badges; the hub's achievements and the Golden Treble Clef.
2. **Season game?** No. 3. **Play a day:** no limit (maths is optional; 5 lives a run). 4. **Progress:** highest level and
best score on the menu, a continue button, maths dots on the bar. 5. **Achievements:** First Note, Keep Playing, Power Chord
(5), Encore! (10), Beat the Clock (5), Never Miss a Beat (10), Maestro (25 sets), On Tour (10 days). Trophy **Golden Treble
Clef** (`match-trophy`), sets on 20 days. 6. **Home card:** instruments on a stage (`docs/match-art/config.json`).
7. **Guide:** 5-card welcome (Bella), Skip, "Replay the guide" in How to play; the original's own step-by-step tutorial on
the first game. 8. **Learning design:** maths sits at stops (out of moves or time, the level card) or when the pupil taps
Power note, never mid-swap; Help me and Hear it come from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Progress tab "maths sets" column. **Class quests:** Music Day (1 set on 5 of 7 days),
Music Week (5 sets). Migration `20261221062245_match.sql` (copied from Cranky Coop's), function `supabase/functions/match/`.

Preview: `PREVIEW=match npx vite --config vite.game-preview.config.ts`.
