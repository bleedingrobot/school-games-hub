# Pulse Grid (id `pulsegrid`)

**Status (20 Dec 2026 NZ):** built, painted and switched on for pupils in one PR (see the git log for the number).
Paintings owed (home card, trophy x3, 2 quest pictures): James asked to save all painting for the evening.

James, 20 Dec 2026 NZ: "build them all" (list 4 in `docs/handover/open-source-games.md`, game 4). Make it brighter and add an
Easy mode; maths only from the pupil's ladder, added on top. Name: **Pulse Grid**.

## Where it comes from (licence)

PULSEGRID by CTBot000, https://github.com/ctbot000/rhythm-game (commit 1a42d2e), **MIT licence** (`public/pulsegrid/LICENSE.txt`).
No assets at all: every song and sound is synthesised with Web Audio and the note charts are worked out from the same music.
Credited in How to play (hub) and the game's own How to play.

## How it fits together

- **Engine:** the original's ES modules, edited in place in `public/pulsegrid/` (no build step): `js/audio.js`, `songs.js`,
  `chart.js`, `game.js`, `main.js`, `storage.js`, plus `js/hub.js` (the bridge). Runs in a full-window iframe like Squirm;
  `src/games/pulsegrid/PulseGridGame.tsx` owns the bar (⌂ Hub, Goals, How to play, sound, full screen, the maths dots), the
  question pop-up, the guide and saving.
- **Changes from the original:** bright sky look (6 skies, drawn in code), dark text, no neon flicker; a new **Easy** (two big
  lanes, quarter notes about 0.7 a second, no holds, timing windows x1.7, a miss costs half the life); the original Easy, Normal
  and Hard renamed Medium, Hard and Expert; kid words (no ms, BPM or "calibrate"); slower default note speed; songs renamed
  (Neon Drive → Sunny Drive, Midnight Protocol → Rocket Run). Taken out: Autoplay (would earn stars), Erase local scores.
- **Save:** settings (speed, timing, volumes) stay on the device. Progress `{ scores, stars, owned, theme, skin, played, diff }`
  goes to the hub (`save {data, now}`), which sends it to the server as `stash = { text }` at most every 20 s, straight away
  after a song or a reward, and when the page is left.
- Messages (same origin only): frame to hub `hello`, `save`, `ask {id, what, name}`; hub to frame `init {data, mute, config}`,
  `answer {id, ok}`, `mute {on}`. Key `pg`.

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong answer / Not now |
|---|---|---|---|
| **Keep going** (`revive`) | the life bar runs out (once a song; not with No Fail) | life back to 60%, the song rewinds 2 beats and carries on | the song ends |
| **Bonus stars** (`bonus`) | a button on the results card after a finished song | that song's stars again (doubled) | "no bonus this time" |
| **Star Shop** (`shop`) | every buy (6 skies, 5 note shapes, 8 to 50 stars) | it's bought and worn | nothing spent |

Stars: a finished song gives 1 to 5 by grade, +1 for a full combo (kept in the game's save; they decide nothing that counts).
A maths set = `VISIT_QUESTIONS` (5) moments: 2 points + 1 per right answer (inside the 40 a day). Numbers in
`shared/pulsegrid/config.ts`.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** every song on every level, best grades, all 11 Star Shop items; the hub's achievements and the Golden Beat
   Trophy. 2. **Season game?** No. 3. **Play a day:** no limit (songs are 1 to 2 minutes; points stop at 40 a day). 4.
   **Progress:** best score and grade per song and level, stars; maths dots on the bar. 5. **Achievements:** First Beat, Second
   Wind, Window Shopper (3), Star Catcher (10), Never Give Up (10), Star Shower (25), Beat Scholar (25 sets), Daily Groove (10
   days). Trophy **Golden Beat Trophy** (`pulsegrid-trophy`), 20 days. 6. **Home card:** a sunny music stage with four glowing
   lanes (`docs/pulsegrid-art/config.json`). 7. **Guide:** 5-card welcome (Bella), Skip, "Replay the guide" in How to play.
   8. **Learning design:** maths sits at stops (paused song, results, shop), never while notes fall; Help me and Hear it come
   from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Progress tab "maths sets" column. **Class quests:** Daily Beat (1 set on 5 of 7 days),
Groove Week (5 sets). Migration `20261220201523_pulsegrid.sql` (copied from Squirm's), function `supabase/functions/pulsegrid/`
(rules `shared/pulsegrid/server.ts`).

Preview: `PREVIEW=pulsegrid npx vite --config vite.game-preview.config.ts`.

**10 songs a day** (James, 21 Dec 2026): a pupil can start at most `SONGS_A_DAY` (10) songs each NZ day (a Restart counts).
The game counts them in its save (`day {date, n}`); the server's `load` sends `turns` (10, 20 on a Double Turns Day, null on
Unlimited today, from `settings_of` via `turnDay`) and `today`. Used up: PLAY is locked with a moon note. Pulse Grid is in
`UNLIMITED_GAMES` (label "songs").
