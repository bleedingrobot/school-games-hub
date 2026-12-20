# Crayon Contraptions (id `crayon`)

**Status (21 Dec 2026 NZ):** built and switched on for pupils in one PR (see the git log for the number); art painted after.

James, 20 Dec 2026 NZ: "Build all five" (list 7 in `docs/handover/open-source-games.md`, game 1). Name kept: **Crayon
Contraptions**. Maths only from the pupil's ladder, added on top (no maths designed into the play).

## Where it comes from (licence)

Crayon Contraptions by winchxyz, https://github.com/winchxyz/crayon-contraptions (commit 4cc6e61), **MIT licence**. Physics
planck.js 1.4.2 (MIT, bundled as `public/crayon/js/planck.min.js` instead of jsdelivr), every sound made in code (WebAudio),
fonts Cabin Sketch and Patrick Hand (SIL Open Font Licence, from Fontsource, bundled in `public/crayon/fonts/` instead of
Google Fonts). Licence files travel in `public/crayon/`; credited in How to play. The page makes no network calls. Not
taken: `media/` (demo gif and screenshots), `docs/`, `tools/`, `dev/`, `test/`.

## How it fits together

- **Machines:** the original's plain scripts (no build step) copied into `public/crayon/js/` (`sim.js`, `levels.js`,
  `crayon.js`, `draw.js`, `audio.js`, `app.js`) and started from `public/crayon/index.html`, in a full-window iframe like
  Cranky Coop. `js/hub.js` (new) is the bridge. `CrayonGame.tsx` owns the bar (⌂ Hub, Goals, How to play, sound, full
  screen, maths dots), the question pop-up, the guide and saving.
- **Changed from the original** (each marked `Hub:` in `app.js`): levels open one at a time (solve one, or use a skip
  ticket, to open the next; the original opened all 100); the four maths moments below; a gold sticker on the level card and
  the level picker; the save goes through the hub; the sound chip and the original How to play are hidden inside the hub
  (the hub's own rule); a side-by-side layout for phones on their side (sheet left, crayon tray right, no scrolling);
  development hooks that posted screenshots to a dev server removed. `window.CCDBG` stays (solve, go, advance, openAll) for
  checks.
- **Save:** one JSON text `save` in `HUB.data` (stars per level, open levels, gold stickers, extra crayon won, the drawings
  per level, the level, worlds seen), sent by the hub at start (`init`). Points rounded to 2 places; if it passes 55 KB the
  drawings of solved levels go first. The hub sends it to the server as `stash = { text }` at most every 20 s, straight away
  after a reward or a solved level, and when the page is left.
- Messages (same origin only, key `cy`): frame to hub `hello`, `save {data, now}`, `ask {id, what, name}`, `finish`; hub to
  frame `init {data, mute}`, `answer {id, ok}`, `mute {on}`. Opened on its own, the page plays on this browser's storage and
  every maths moment says yes.

**3 new levels a day** (James, 21 Dec 2026): a pupil can open at most `NEW_LEVELS_A_DAY` (3) new levels each NZ day (a
level solved for the first time, or opened with a skip ticket); replays are free. The game counts them in its save
(`cc-day {date, won}`); the server's `load` sends `newLevels` (3, 6 on a Double Turns Day, null on Unlimited today, from
`settings_of` via `turnDay`) and `today`. Crayon is in `UNLIMITED_GAMES`, `teacher_set_unlimited_today()` and
`century_turns_games()` (migration `20261221082914_crayon_levels_a_day.sql`). A level shut for today shows a moon.

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong answer / Not now |
|---|---|---|---|
| **Hint** (`hint`) | the Hint button (or Show a hint on the "stopped" note) | the known answer drawn faintly; hints free on that level for the rest of the visit | no hint |
| **More crayon** (`ink`) | a level (not a live one) runs out of crayon, once a level | `INK_PERCENT` (50%) more crayon on that level, kept | nothing |
| **Skip ticket** (`skip`) | the "stopped" note after `SKIP_AFTER_FAILS` (3) tries, when the next level is still shut | the next level opens and loads | nothing |
| **Gold sticker** (`sticker`) | asked by itself on the level-complete card every time a level is solved (James, 21 Dec 2026: "ask a maths question when the ball lands in the basket") | one more gold sticker on the level (the count shows on the level picker) | none this time (solve it again for another question) |

Stars never depend on maths (extra crayon doesn't move the star lines). The machine is rewound before a hint question, so a
live level never runs on under the pop-up. A maths set = `VISIT_QUESTIONS` (5) moments: 2 points + 1 per right answer
(inside the 40 a day). Numbers in `shared/crayon/config.ts`. A solved level is counted by the server (`finish`, at most one
every 8 s); stars and crayon used are never sent, so nothing that counts depends on them.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** all 100 levels and three stars on each (the original's), gold stickers, the hub's achievements and the
Golden Gizmo Trophy. 2. **Season game?** No. 3. **Play a day:** no limit. 4. **Progress:** the original's level picker by
world with stars, plus locks and stickers; the maths dots on the bar. 5. **Achievements:** It Works! (1 solve), Peek-a-Boo
(1 hint), Sticker Starter (3), Crayon Collector (3 extra crayon), Chain Reaction (25 solves), Sticker Book (25), Contraption
Scholar (25 sets), Tinker Days (10 days). Trophy **Golden Gizmo Trophy** (`crayon-trophy`), solve a level on 20 days.
6. **Home card:** a crayon chain-reaction machine coming to life on paper taped to a desk (`docs/crayon-art/config.json`).
7. **Guide:** 4-card welcome (Bella), Skip, "Replay the guide" in How to play; the original's world intros, captions with
letters and "draw a ramp here" notes stay. 8. **Learning design:** maths sits at stops (hint, out of crayon, stuck, level
card), never mid-run; Help me and Hear it come from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Progress tab "levels solved" column. **Class quests:** Tinker Day (3 levels on 5 of
7 days), Tinker Week (10 levels). Migration `20261221053102_crayon.sql` (copied from Doodle Drive's), function
`supabase/functions/crayon/` (rules `shared/crayon/server.ts`). Like Doodle Drive it is not in `pulse_plays` (no
`scored_games` rows).

Preview: `PREVIEW=crayon npx vite --config vite.game-preview.config.ts`; the game alone: `public/crayon/index.html`.
