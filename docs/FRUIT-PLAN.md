# Fruit Slice Party (id `fruit`)

**Status (20 Dec 2026 NZ):** built with the code switch on and the original's drawn fruit; paintings for the home card,
trophy and quests owed (docs/FRUIT-ART-PLAN.md).

James, 20 Dec 2026 NZ: "Yes build them" (list 6 of `docs/handover/open-source-games.md`, game 3), and "Don't take out
bombs": the bombs stay exactly as the original has them. Maths only from the ladder, on top.

## Where it comes from (licence)

Fruit Slice Party by Kevin Alliswell, https://github.com/kevinalliswell/fruit-slice-party, **MIT licence** (kept in
`public/fruit/LICENSE.txt`, credited in How to play and the page's head). Taken: `src/audio.js`, `fruit-art.js`,
`game-canvas.js`, `game-rules.js`, `geometry.js`, `styles.css`, `main.js` and `index.html`. Left out: the Vite build, the
original's tests, docs and screenshots. Every fruit and bomb is drawn in code and every sound is made in code.

## How it fits together

- **Game:** the original's ES modules in `public/fruit/src/`, no build step, in a full-window iframe like Atelier Air
  Hockey. `FruitGame.tsx` owns the bar (⌂ Hub, Goals, How to play, sound, full screen, maths dots), the question pop-up,
  the guide and saving.
- **Changed from the original** (each marked "Games Hub"): all words in English (it was Chinese), fruit symbols as emoji;
  `main.js` is loaded by `hub.js` once the hub has sent the save; the hub's sound switch mutes it (its own Sound button is
  hidden in the hub); `game-canvas.js` takes a blade colour, a points multiplier and `revive()`; `game-rules.js` takes a
  slice's points and has `reviveRound()`; best score per level shows on the level buttons.
- **Save:** `fsp-best` (best score at each level), `fsp-levels` (levels won) and `fsp-blades` (blades tried, blade picked) in `HUB.data`, sent by the
  hub at start (`init`). Messages (same origin only, key `fs`): frame to hub `hello`, `save {data, now}`,
  `ask {id, what, name}`; hub to frame `init {data, mute}`, `answer {id, ok}`, `mute {on}`.

## Levels (James, 21 Dec 2026)

"Splitting it up over levels … starting off nice and easy, aiming for about 3 minutes a level"; Expert was "ridiculously
challenging". 10 levels at each speed (Easy, Busy, Expert), made in `public/fruit/src/game-rules.js` (`SPEEDS`,
`makeLevel`): fruit speed, gap between throws, fruit per throw and bomb chance ramp gently from level 1 to 10, and the
target is a share of what 3 minutes of fruit is worth (32% at Easy 1 up to 55% at Expert 10), on a 3½-minute clock.
Easy 1 is open; winning a level opens the next; Easy 5 opens Busy, Busy 5 opens Expert. Expert 10 is still gentler than
the original's Expert (fruit 1.1× not 1.28×, bombs 8.5% not 12%, at most 3 fruit a throw not 4). Levels won are kept in
the game's save only: they decide nothing that counts.

**3 new levels a day** (James, 21 Dec 2026): a pupil can win at most `NEW_LEVELS_A_DAY` (3) levels they haven't won
before each NZ day; replays are free. The game counts them in its save (`fsp-day {date, won}`); the server's `load`
sends `newLevels` (3, 6 on a Double Turns Day, null on Unlimited today, from `settings_of` via `turnDay`) and `today`.
Fruit is in `UNLIMITED_GAMES`, `teacher_set_unlimited_today()` and `century_turns_games()` (migration
`20261221075432_fruit_levels_a_day.sql`). A locked-for-today level shows a moon.

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong / Not now |
|---|---|---|---|
| **Oops, a bomb!** (`bomb`) | the first bomb sliced in a round | score kept, the round carries on (the sky clears) | the round ends, score 0 (the original's rule) |
| **Time's up!** (`extra`) | the clock runs out before the target, once a round | 20 more seconds | the round ends |
| **Juice boost** (`boost`) | menu button | every fruit scores double for the first 20 s of the next round | try again |
| **New blade** (`blade`) | picking a blade unlocked by best score the first time | the blade is yours | not chosen |

Blades unlock at 0/2/5/9/14/20/28 levels won (`BLADE_LEVELS` in `shared/fruit/config.ts`, the same list in
`public/fruit/src/main.js`). A second bomb in the same round ends it, as in the original. A maths set =
`VISIT_QUESTIONS` (5) moments: 2 points + 1 per right answer (inside the 40 a day). The server is Atelier Air Hockey's,
copied (`shared/fruit/server.ts`).

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** win all 30 levels, collect all seven blades; the hub's achievements and the
Golden Melon Trophy. 2. **Season game?** No. 3. **Play a day:** no limit (maths is optional). 4. **Progress:** best score
per speed, blade line, maths dots on the bar. 5. **Achievements:** First Slice, Phew! (1 bomb save), Juice Boost (5),
Beat the Clock (3 extra times), Blade Collector (5), Bomb Dodger (10 bomb saves), Fruit Master (25 sets), Fruit Days (10
days). Trophy **Golden Melon Trophy** (`fruit-trophy`), sets on 20 days. 6. **Home card:** fruit flying over an orchard
(`docs/fruit-art/config.json`). 7. **Guide:** 4-card welcome (Bella), Skip, "Replay the guide" in How to play. 8.
**Learning design:** maths sits at stops (menu, after a bomb, when time is up), never mid-swipe; Help me and Hear it come
from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Progress tab "maths sets" column. **Class quests:** Fruit Day (1 set on 5 of 7
days), Fruit Week (5 sets). Migration `20261220215254_fruit.sql` (copied from Atelier Air Hockey's), function
`supabase/functions/fruit/`.

Preview: `PREVIEW=fruit npx vite --config vite.game-preview.config.ts`. The game alone: `public/fruit/index.html` (plays
as the original, on this browser's storage, every maths moment answered "right").
