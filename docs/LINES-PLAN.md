# Little Lines (id `lines`)

**Status (20 Dec 2026 NZ):** built and switched on for pupils in one PR (see the git log for the number); art painted after.

James, 20 Dec 2026 NZ: "build them" (list 5 in `docs/handover/open-source-games.md`, game 3). Name kept: **Little Lines**.
Maths only from the pupil's ladder, added on top (no maths designed into the play).

## Where it comes from (licence)

Little Lines by Daniel Raphael, https://github.com/draphael123/little-lines (commit 622cb78), **MIT licence**. All its sound is
made in code (AUDIO_CREDITS.md, same licence); no other assets, no fonts or files downloaded. Built with React 19, three.js,
React Three Fiber and Drei (all MIT). Both licence files travel in `public/lines/`; credited in How to play.

## How it fits together

- **Engine:** not copied into `src/` (it needs React Three Fiber, Drei and zustand, which the hub doesn't use). `vendor/little-lines/`
  holds the pinned commit, `hub.patch` (the hub's changes, listed in its README) and `build.sh`, which builds the game into
  `public/lines/` (committed, about 1.2 MB). Like Squirm it runs in a full-window iframe; `LinesGame.tsx` owns the bar (⌂ Hub,
  Goals, How to play, sound, the maths dots), the question pop-up, the guide and saving.
- **Save:** every `little-lines:` storage key lives in `HUB.data` (src/hub.ts in the patch), sent by the hub at start (`init`), so
  a shared iPad never mixes two pupils' railways. The rail lines are saved too (the original saved only buildings), packed small
  (whole-number steps), because the server function reads at most 64 KB a request (`MAX_STASH_BYTES` 60,000). A railway too big
  to save gets a toast. Each change is posted back (`save`); the hub sends it to the server as `stash = { text }` at most every
  20 s, straight away after a maths reward, and when the page is left.
- Messages (same origin only, key `ll`): frame to hub `hello`, `save {data, now}`, `ask {id, what, name}`; hub to frame
  `init {data, mute, config}`, `answer {id, ok}`, `mute {on}`.
- **iPads:** two fingers pinch to zoom and twist to turn (lifting them never lays track); touch screens draw at up to 1.25x with
  2048 px shadows (desktop 1.75x, 4096 px).

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong answer / Not now |
|---|---|---|---|
| **Railway grant** (`grant`) | the Grant button on the game's top bar, `GRANTS_A_DAY` (8) a NZ day, held in the game's save (a new country keeps the count) | +$1,500 | nothing |
| **Double the grant** (`bonus`) | a button on each milestone card (6 milestones) | that milestone's grant again | nothing |
| **Cut the ribbon** (`ribbon`) | placing the first of each new kind of building (shed, depot, market, school, clinic, terminus; again after "Start a new country") | the building's cost back | built and paid as normal |

The trains hold while a question is open. A maths set = `VISIT_QUESTIONS` (5) moments: 2 points + 1 per right answer (inside
the 40 a day). Numbers in `shared/lines/config.ts`.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** climb the original's 7 milestones (people carried by the railway), up to the Grand terminus; the hub's
   achievements and the Golden Locomotive Trophy. 2. **Season game?** No. 3. **Play a day:** no limit; 8 grants a day.
4. **Progress:** the original's milestone bar and "what next" card; the maths dots on the bar. 5. **Achievements:** First Train,
   Grant Getter, Ribbon Cutter (2), Double Up (2), Well Funded (10), Grand Opening (5), Railway Scholar (25 sets), Timetable
   Days (10 days). Trophy **Golden Locomotive Trophy** (`lines-trophy`), sets on 20 days. 6. **Home card:** a little red steam
   train on a curving line through hills (`docs/lines-art/config.json`). 7. **Guide:** 5-card welcome (Bella), Skip, "Replay the
   guide" in How to play; the original's own pages (reworded for children) stay in its menu. 8. **Learning design:** maths sits
   at stops, never mid-build; Help me and Hear it come from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Progress tab "maths sets" column. **Class quests:** Railway Day (1 set on 5 of 7 days),
Railway Week (5 sets). Migration `20261220203830_lines.sql` (copied from Squirm's), function `supabase/functions/lines/`
(rules `shared/lines/server.ts`).

Preview: `PREVIEW=lines npx vite --config vite.game-preview.config.ts`; the game alone: `public/lines/index.html` (no maths
moments, saves on the device).
