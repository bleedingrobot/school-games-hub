# Whisker Trap (id `whisker`)

**Status (20 Dec 2026 NZ):** built and switched on for pupils with drawn stand-in art (see the git log for the PR). Paintings
owed (docs/WHISKER-ART-PLAN.md).

James, 20 Dec 2026 NZ: "build them all" (list 5 of `docs/handover/open-source-games.md`, game 1), maths only from the ladder on
top. Name kept: **Whisker Trap**. Kept small: the original's five levels, then ten more Games Hub rooms (15 in all, 21 Dec 2026).

## Where it comes from (licence)

Based on Whisker Trap by jcackowski, https://github.com/jcackowski/whisker-trap, **MIT licence** (kept in
`public/whisker/LICENSE.txt`, credited in How to play and the page's own head). An original game inspired by the classic
Rodent's Revenge, with its own name, art, levels and sounds. All pixel art is drawn in code and every sound is synthesised,
so there are no other assets.

Taken out: Google Tag Manager / Analytics (`public/gtm-init.js`, `src/analytics.ts` and every `track` call), the service
worker and install (`src/pwa.ts`, the update banner), the share image and SEO pages, the art preview page.

## How it fits together

- **Game:** the original's TypeScript turned into plain ES modules once (`tsc`, types stripped, comments kept) in
  `public/whisker/src/` (no build step), served as `public/whisker/index.html` in a full-window iframe like CatDuck Pinball.
  `WhiskerGame.tsx` owns the bar (⌂ Hub, Goals, How to play, sound, full screen, maths dots), the question pop-up, the
  guide and saving.
- **Changed from the original** (all in `src/main.js` unless said): progress lives in the hub's save; `game/rules.js` gains
  `revive()`; `sprites.js` gains eight mouse colours (`FURS`, `setFur`), picked on the title card and unlocked by levels
  cleared (replays count: 0, 1, 2, 3, 5, 7, 10, 15); `style.css` adds `.btn-maths` and `.fur`. `hub.js` is the bridge (message
  key `wt`), copied from CatDuck's.
- **Save:** `whisker-progress` (JSON `{level, best, cleared, tried, fur}`) in `HUB.data`, sent by the hub at start (`init`);
  each change goes back (`save`), and the hub sends it to the server as `stash = { text }` at most every 20 s, at once when a
  level ends. Settings (cat speed, buttons, swipe, sound) stay on the device. Messages (same origin only): frame to hub
  `hello`, `save {data, now}`, `ask {id, what, name}`; hub to frame `init {data, mute, config}`, `answer {id, ok}`, `mute {on}`.

**1 new level a day** (James, 21 Dec 2026): a pupil can clear at most `NEW_LEVELS_A_DAY` (1) level they haven't cleared before each NZ day (5 levels); replays of cleared levels are free. The game counts them in its save (`whisker-progress` gets `day {date, n}` and `finished`); the server's `load` sends `newLevels` (1, 2 on a Double Turns Day, null on Unlimited today, from `settings_of` via `turnDay`) and `today`, which `WhiskerGame.tsx` passes in the `init` message. Whisker is in `UNLIMITED_GAMES`. Starting a level that is still new once the day is used up shows "Come back tomorrow" (replay level 1, or back to the title).

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong / Not now |
|---|---|---|---|
| **Extra life** (`life`) | the last life is lost, once a level (the board waits) | one more life, the mouse comes back | out of lives |
| **Sleepy start** (`nap`) | title, level-cleared and out-of-lives cards | cats move at half speed for `NAP_SECONDS` (20) | a normal start |
| **Cheese bonus** (`bonus`) | level-cleared card, once a level | +`BONUS_POINTS` (300) score | no bonus this time |
| **New colour** (`wear`) | the first pick of a mouse colour unlocked by levels cleared | the colour is yours | not chosen |

A maths set = `VISIT_QUESTIONS` (5) moments: 2 points + 1 per right answer (inside the 40 a day). Numbers in
`shared/whisker/config.ts`; the server is CatDuck's, copied (`shared/whisker/server.ts`).

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** clear all five levels, beat your best score, unlock all eight mouse colours; the hub's achievements and the
Golden Cheese Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (short puzzle levels; maths is optional). 4. **Progress:** level reached,
best score and levels cleared on the title card, maths dots on the bar. 5. **Achievements:** First Trap, Back for More, Sleepy
Cats (5), Cheese Feast (10), Fancy Fur (5), Never Give Up (10), Cheese Champion (25 sets), Mouse Days (10 days). Trophy
**Golden Cheese Trophy** (`whisker-trophy`), sets on 20 days. 6. **Home card:** a mouse pushing crates past sleeping cats
(`docs/whisker-art/config.json`). 7. **Guide:** 4-card welcome (Bella), Skip, "Replay the guide" in How to play. 8.
**Learning design:** maths sits at stops (cards, a lost last life), never mid-move; Help me and Hear it come from the shared
pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Progress tab "maths sets" column. **Class quests:** Cheese Day (1 set on 5 of 7
days), Cheese Week (5 sets). Migration `20261220190653_whisker.sql` (copied from CatDuck's), function
`supabase/functions/whisker/`.

Preview: `PREVIEW=whisker npx vite --config vite.game-preview.config.ts`; the game alone: `public/whisker/index.html`.

**3D board (James, 20 Dec 2026: "something cool like Cinderwatch ... and effects"):** `public/whisker/src/render3d.js`
draws the same game as a lit evening diorama in chunky pixels with three.js r170 (copied from Cinderwatch's vendor
folder, MIT, `public/whisker/vendor/`). The original floor/furniture pixel art is the ground and raised blocks; the
mouse and cats are toy figures; effects for every event (dust, sparkles, glowing rings, floating points, Zzz, camera
shake), a lantern on the mouse, glowing cheese, drifting motes and a vignette. Same interface as `render.js`; with no
WebGL, or `?flat=1`, the original 2D board is used.

**Phones (James, 20 Dec 2026: "Unplayable on Mobile"):** the 3D board fills its whole area and turns upright when
that is bigger; upright phones get a slim HUD row, a smaller d-pad and a round cheese button beside it. When cells
would be under 27 CSS px the camera zooms in and glides after the mouse, and cats out of sight show as badges at the
edge. Sideways phones get a d-pad that fits the short screen.

**Cheese spell, reworked (James, 20 Dec 2026: "turn trapped cats into cheese, not all of them"):** trapped cats fall
asleep and stay asleep; they no longer turn into cheese by themselves. The Cheese spell button shows (and pulses)
whenever a cat is trapped; a right answer turns every trapped cat into cheese (`cheeseCats` in rules.js). When a wave's
cats are all cheese the next wave comes, so each wave needs at least one spell. A wrong answer leaves them asleep to try
again.

**Cheese spell pop-up (James, 22 Dec 2026: "the cheese spell should pop up in the middle of the screen"):** each time
another cat is trapped, a small card with a big gold Cheese spell button opens mid-screen and the game waits
(`showSpellCard` in `public/whisker/src/main.js`). "Not yet" (or Escape) puts it away as the pulsing button beside the
board until another cat is trapped. After a wrong answer it comes back in 3 seconds.

**Music (James, 22 Dec 2026):** `src/games/classlive/music/game-whisker.mp3` (ACE-Step on JamesGaming, recipe in
`MAKING.json` beside it), played by the hub's `GameMusic`; the 🎵 switch is in `HubButtons.tsx`.
