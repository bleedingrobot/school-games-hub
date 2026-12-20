# Rail Builder (id `rails`)

**Status (21 Dec 2026 NZ):** built and switched on for pupils in one PR (see the git log); art painted on the gaming PC
alongside. It replaces Little Lines, which James asked to take off (another thread removes it).

James, 21 Dec 2026 NZ: "remove and delete little lines, search for an alternate train building game", then picked Rail
Builder from a shortlist of three after seeing screenshots (Train Track Builder 3D and Switchyard were the others;
`docs/handover/open-source-games.md`, "Train list"). Maths only from the pupil's ladder, added on top.

## Where it comes from (licence)

Rail Builder by Simon Glenn (simonsoliloquy.com), https://github.com/SimonSoliloquy/railbuilder (commit 202a65b,
30 Nov 2026), **MIT or Apache 2.0** (both licence files travel in `vendor/rail-builder/` and `public/rails/`). It is a
light demo of the engine from his game Train of Thought. Plain JavaScript and three.js (MIT); no sound, fonts, pictures,
network calls or tracking. Credited in How to play.

## How it fits together

- **Engine:** `vendor/rail-builder/engine/` is the original `src/engine/` with three small changes, each marked
  `Games Hub:` (README there). `vendor/rail-builder/game/` is the hub's page: `tune.js` (prices), `places.js` (friendly
  town names), `hub.js` (the bridge), `main.js` (taps, gold, goals, maths moments, saving). `npm run rails:frame` builds it
  with the hub's own vite and three into `public/rails/` (committed, about 0.8 MB). Like Little Lines it runs in a
  full-window iframe; `RailsGame.tsx` owns the bar (⌂ Hub, Goals, How to play, sound, the maths dots), the question
  pop-up, the guide, the sounds and saving.
- **Play:** tap the ground: a station is built there and track is laid from the selected (or nearest) station, with a
  free Local train. Tap a station, then another, to join them. Upgrade tags over each track buy Express (150 gold),
  Freight or Bullet (300). Passengers appear, ride and pay fares. The original's goals run (build a station, carry a
  passenger, grow to 4 stations, upgrade to Express, then "carry N more" and "grow to N stations" for ever), each paying
  gold. No upkeep, no rising prices, no tickets, no bankruptcy. Starts with 600 gold.
- **Save:** the world is made from a seed, and the sim is deterministic, so the save is the seed plus the list of what was
  built in order (`['s', from, name, x, z]`, `['j', a, b]`, `['u', a, b, type]`), the gold, passengers carried, goals done,
  gold deliveries today and ribbons cut. Loading rebuilds the railway from the list (checked: the same stations and
  track come back). Key `rail-builder:save` in the stash `{ text }`, at most 60 KB.
- Messages (same origin only, key `rb`): frame to hub `hello`, `save {data, now}`, `ask {id, what, name}`, `sfx {name}`;
  hub to frame `init {data, mute, config}`, `answer {id, ok}`, `mute {on}`. Sounds are made in the hub (`sfx.ts`, shared
  audio).
- **iPads:** pixel ratio at most 1.25 and 1024 px shadows on touch screens.

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong answer / Not now |
|---|---|---|---|
| **Gold delivery** (`grant`) | the Gold delivery button, `GRANTS_A_DAY` (8) a NZ day, held in the save | +300 gold | nothing |
| **Double the reward** (`bonus`) | the big gold "Double it!" button when a goal is finished | that goal's gold again | nothing |
| **Cut the ribbon** (`ribbon`) | buying the first Express, Freight and Bullet train | the train's cost back | bought and paid as normal |

The trains hold while a question is open. A maths set = 5 moments: 2 points + 1 per right answer. Numbers in
`shared/rails/config.ts`. Server, migration and tests are copied from Little Lines (itself from Squirm).

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** an endless railway; the goal card; achievements and the Golden Whistle Trophy. 2. **Season game?** No.
3. **Play a day:** no limit; 8 gold deliveries a day. 4. **Progress:** gold, the goal card and bar, the maths dots.
5. **Achievements:** First Train, Gold Getter, Ribbon Cutter (2), Double Up (2), Gold Rush (10), Full Fleet (3), Railway
Scholar (25 sets), Timetable Days (10 days). Trophy **Golden Whistle Trophy** (`rails-trophy`), sets on 20 days.
6. **Home card:** a low-poly railway over hills and a river (`docs/rails-art/config.json`). 7. **Guide:** 5-card welcome
(Bella), Skip, "Replay the guide" in How to play; hints along the bottom of the railway. 8. **Learning design:** maths
sits beside the building, never in the way; Help me and Hear it come from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Progress tab "maths sets" column. **Class quests:** Station Day (1 set on 5 of
7 days), Station Week (5 sets). Migration `20261221123235_rails.sql`, function `supabase/functions/rails/` (rules
`shared/rails/server.ts`).

Preview: `PREVIEW=rails npx vite --config vite.game-preview.config.ts`; the railway alone: `public/rails/index.html`
(no maths moments, saves on the device).
