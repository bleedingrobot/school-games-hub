# Atelier Air Hockey (id `hockey`)

**Status (20 Dec 2026 NZ):** built with the code switch on and drawn stand-in art (see the git log for the PR). Paintings
owed (docs/HOCKEY-ART-PLAN.md).

James, 20 Dec 2026 NZ: "build them" (list 5 of `docs/handover/open-source-games.md`, game 4), maths only from the ladder on
top, online play taken out, vs the computer and two players on one screen kept. Name kept: **Atelier Air Hockey**.

## Where it comes from (licence)

Atelier Air Hockey by Hans Sai, https://github.com/builtbysai/atelier-air-hockey, **MIT licence** (kept in
`public/hockey/LICENSE.txt`, credited in How to play, the page's head and the menu foot). Taken: `src/themes.js`,
`scoreboards.js`, `game.js`, `share.js`, `ui.js`, `styles.css` and `template.html` (as `public/hockey/index.html`). Left
out: online play (`src/net.js`, `src/net-server.js`, `src/vendor/` Trystero over Nostr relays and the QR code maker,
`infra/`), the service worker and app manifest, the Cloudflare analytics beacon, the GitHub/website links, and the
original's tests and docs. Everything is drawn in code and every sound and the music are made in code.

## How it fits together

- **Table:** the original's classic scripts in `public/hockey/src/`, no build step, in a full-window iframe like CatDuck
  Pinball. `HockeyGame.tsx` owns the bar (⌂ Hub, Goals, How to play, sound, full screen, maths dots), the question pop-up,
  the guide and saving.
- **Changed from the original** (each marked "Games Hub" in the code): `net-off.js` answers "not online" for the game's few
  `Net` calls and holds the three pure physics helpers the original kept in net.js; `localStorage` became `HubStore`
  (hub.js) in game.js and ui.js; `boot()` also runs when the page is already loaded; no service worker; the Online button,
  Share result and GIF export are gone or hidden (`hub.css`); the hub's sound switch mutes the game's own sound buses;
  `hub-glue.js` adds the four maths moments and the mallet colours.
- **Save:** every `atelier-ah-*` key the original keeps (records, best, feats, tour, mastery, challenges, workshop,
  settings, theme, hint) plus `atelier-ah-hub` (tables opened with maths, mallet colours tried, the colour picked) in
  `HUB.data`, sent by the hub at start (`init`); the scripts load only after that. Changes go back (`save`) and the hub
  sends them as `stash = { text }` at most every 20 s. Messages (same origin only, key `ah`): frame to hub `hello`,
  `save {data, now}`, `ask {id, what, name}`; hub to frame `init {data, mute}`, `answer {id, ok}`, `mute {on}`.

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong / Not now |
|---|---|---|---|
| **Block that goal** (`saved`) | every goal the computer scores (the table waits after the goal) | the goal doesn't count | the goal counts |
| **Confirm the goal** (`goal`) | every goal in Two Players (James, 20 Dec 2026: "for multi player just to confirm goal") | the goal counts | no goal (no tally kept) |
| **Head start** (`head`) | menu button | the next match vs the computer starts 1-0 | try again |
| **Open this table** (`room`) | the Start button on a locked table | the table stays open | still locked (the original's ways still work) |
| **New mallet** (`mallet`) | picking a colour unlocked by wins vs the computer the first time | the colour is yours | not chosen |

Mallet colours unlock at 0/2/4/7/10/15/20 wins against the computer (`MALLET_WINS` in `shared/hockey/config.ts`, the
same list in `hub-glue.js`). Exhibition has no maths moments; the head start and blocking count only against the computer. James asked
(20 Dec 2026) for every computer goal to be blockable and every two-player goal confirmed with a right answer
(migration `20261220200437_hockey_goals.sql` lets the server mark `goal` answers). A maths set = `VISIT_QUESTIONS` (5) moments: 2 points + 1 per right answer
(inside the 40 a day). The server is CatDuck Pinball's, copied (`shared/hockey/server.ts`).

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** beat Champion on all ten tables (the original's Table Tour, mastery and House Challenges), collect the
mallet colours; the hub's achievements and the Golden Puck Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (short matches; maths is optional). 4. **Progress:** the original's
menu (records, tour, mastery), maths dots on the bar. 5. **Achievements:** First Face-off, Second Chance, Quick Start (5),
Room Explorer (3), Mallet Collector (5), Never Give Up (10), Table Champion (25 sets), Hockey Days (10 days). Trophy
**Golden Puck Trophy** (`hockey-trophy`), sets on 20 days. 6. **Home card:** an air hockey table in a games room
(`docs/hockey-art/config.json`). 7. **Guide:** 5-card welcome (Bella), Skip, "Replay the guide" in How to play; the
original's "Drag behind your mallet" hint on the first match. 8. **Learning design:** maths sits at stops (menu, after
after a goal), never mid-rally; Help me and Hear it come from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Progress tab "maths sets" column. **Class quests:** Hockey Day (1 set on 5 of 7
days), Hockey Week (5 sets). Migration `20261220184040_hockey.sql` (copied from CatDuck Pinball's), function
`supabase/functions/hockey/`.

Preview: `PREVIEW=hockey npx vite --config vite.game-preview.config.ts`. The table alone: `public/hockey/index.html`
(plays as the original, on this browser's storage, every maths moment answered "right").

**1 new table a day** (James, 21 Dec 2026): of the six tables that start locked, a pupil can open at most `NEW_TABLES_A_DAY` (1 = max(1, ceil(10/15)))
each NZ day, by any route (play, drills or a right answer). A table counts the first time a match is started on it (or when a right answer opens it);
tables already opened or conquered are free to replay, and the first four are always free. `tableUnlocked` in `game.js` asks `HubGlue.mayEnter`;
the count is in the hub save (`atelier-ah-hub` -> `opened`, `day`). The server's `load` sends `newTables` (1, 2 on a Double Turns Day, null on Unlimited
today, via `turnDay`) and `today`; the wrapper passes them in the `init` message. A rested table shows a moon.
