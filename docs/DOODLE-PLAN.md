# Doodle Drive (id `doodle`)

**Status (20 Dec 2026 NZ):** built and switched on for pupils in one PR (see the git log for the number); art painted after.

James, 20 Dec 2026 NZ: "Yes build them" (list 6 in `docs/handover/open-source-games.md`, game 1). Name kept: **Doodle Drive**.
Maths only from the pupil's ladder, added on top (no maths designed into the play).

## Where it comes from (licence)

Doodle Drive by Pratyush Shivam, https://github.com/pratyushshivam/doodle-drive (commit 9abd983), **MIT licence**. Physics
planck.js (MIT), shape cutting poly-decomp-es (MIT), every sound made in code (WebAudio), font Bricolage Grotesque (SIL Open
Font Licence). Licence files travel in `public/doodle/`; credited in How to play.

## How it fits together

- **Engine:** TypeScript with its own Vite and planck, so not copied into `src/`. `vendor/doodle-drive/` holds the pinned
  commit, `hub.patch` (the hub's changes, listed in its README) and `build.sh`, which builds the game into `public/doodle/`
  (committed, about 0.4 MB). Like Mini Golf it runs in a full-window iframe; `DoodleGame.tsx` owns the bar (⌂ Hub, Goals,
  How to play, sound, the maths dots), the question pop-up, the guide and saving.
- **Save:** the original's one save (best times and stars per course, the drawing on the paper, the course, magic paints won)
  lives in `HUB.data.save`, sent by the hub at start (`init`), so a shared iPad never mixes two pupils' doodles. A drawing too
  big for the server's 60 KB is left out. The hub sends it to the server as `stash = { text }` at most every 20 s, straight
  away after a reward or a finish, and when the page is left.
- Messages (same origin only, key `dd`): frame to hub `hello`, `save {data, now}`, `ask {id, what, name}`; hub to
  frame `init {data, mute}`, `answer {id, ok}`, `mute {on}`.
- Nothing is shared out: the original's share picture and buttons are gone.

**3 new courses a day** (James, 21 Dec 2026, same as Fruit Slice Party): a pupil can finish at most `NEW_COURSES_A_DAY`
(3) courses they haven't finished before each NZ day; replays are free. The game counts them in its save (`day {date,
won}`); the server's `load` sends `newCourses` (3, 6 on a Double Turns Day, null on Unlimited today, via `turnDay`) and
`today`. Doodle is in `UNLIMITED_GAMES`, `teacher_set_unlimited_today()` and `century_turns_games()` (migration
`20261221101849_doodle_courses_a_day.sql`). A course closed for today shows a moon.

## How the maths gets in (way A, from the pupil's ladder)

| Moment | When | Right answer | Wrong answer / Not now |
|---|---|---|---|
| **Turbo** (`turbo`) | the Turbo button beside Go, on the paper | motors 1.7x stronger, 1.35x faster until back to the paper | normal motors |
| **Tow truck** (`tow`) | the Stuck box (no progress for 4.5 s), once a go | the machine is lifted upright and set down 3 m on | nothing |
| **Magic paint** (`paint`) | tapping one of the 6 starred paints (5 are free) | the paint is yours for good | nothing |
| **Flag check** (`flag`, added 21 Dec 2026) | reaching the flag | the course is finished: best time, stars, next course opens, server counts it | not finished; Again or Redraw |

The world holds still while a question is open. A maths set = `VISIT_QUESTIONS` (5) moments: 2 points + 1 per right answer
(inside the 40 a day). Numbers in `shared/doodle/config.ts`. A right flag answer counts a finish on the server (in `doodle_claim`,
migration `20261221064429_doodle_flag.sql`, at most one every 15 s); times and stars are never sent, so nothing that counts depends on them.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** three stars on all twenty-five courses (the original's ten; five harder ones: Goat Track, Leap of Faith,
Crate Canyon, Slippery Slope, The Gauntlet, James 21 Dec 2026 found it too easy; then ten more from Seesaw City to The Grand
Final, at 3 new courses a day about nine days of new play),
the hub's achievements and the Golden Crayon Trophy.
2. **Season game?** No. 3. **Play a day:** no limit. 4. **Progress:** the original's course picker with stars and best times, courses open in order (finish one to open
the next); the ready-made starter cars were taken out so pupils draw their own;
the maths dots on the bar. 5. **Achievements:** It Works! (1 finish), Turbo Time, Tow Truck Friend (3), Paint Box (4), Flag
Chaser (25 finishes), Full Throttle (25 turbos), Doodle Scholar (25 sets), Doodle Days (10 days). Trophy **Golden Crayon
Trophy** (`doodle-trophy`), reach the flag on 20 days. 6. **Home card:** a doodled red car rolling over crayon hills to a
chequered flag (`docs/doodle-art/config.json`). 7. **Guide:** 4-card welcome (Bella), Skip, "Replay the guide" in How to
play; the original's own "Draw a car" prompt and example stay. 8. **Learning design:** maths sits at stops (paper, stuck,
paint box), never mid-drive; Help me and Hear it come from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Progress tab "courses finished" column. **Class quests:** Doodle Day (3 finishes on
5 of 7 days), Doodle Week (10 finishes). Migration `20261220224048_doodle.sql` (copied from Mini Golf's), function
`supabase/functions/doodle/` (rules `shared/doodle/server.ts`).

Preview: `PREVIEW=doodle npx vite --config vite.game-preview.config.ts`; the game alone: `public/doodle/index.html` (every
maths moment says yes, saves on the device).
