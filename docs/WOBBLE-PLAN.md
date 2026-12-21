# Wobble Rush (id `wobble`): plan

**Status (21 Dec 2026 NZ):** built and switched on from the start (James, 21 Dec 2026: every new game goes live on); paintings follow.

James, 21 Dec 2026 NZ: approved games list 10 (`docs/handover/open-source-games.md`, game 2). Maths is ladder questions on top, never designed into the racing (James 20 Dec 2026: pick games for fun; maths always comes from the pupil's ladder).

## Where it comes from (licence)

Wobble Rush 3D by YeonGyu Kim, https://github.com/code-yeongyu/wobble-rush-3d, **MIT licence** (copy in `src/games/wobble/course/LICENSE`). Everything is original and made in code: the course, the wobblers, obstacles, sky and every sound (no Fall Guys assets or names). Baloo 2 font (SIL OFL, `course/fonts/OFL.txt`, from @fontsource) is bundled instead of Google Fonts; three.js (MIT) comes from the hub's own `node_modules`. Credited on the start screen and in How to play.

- **Build:** `src/games/wobble/course/` is the original TypeScript client and its shared simulation (`client/`, `shared/`), built by `node scripts/wobble-course.mjs` into `public/wobble/` (`index.html` + `build/`), checked by `scripts/wobble-course.test.ts`. It runs in a full-window iframe; `src/games/wobble/WobbleGame.tsx` talks to it by postMessage (`course/client/hub.ts`, message key `wobble`, save keys `wobble.*`: `best`, `colours`, `colour`).
- **Left out:** the online lobby and everything it needed (the Cloudflare Worker and Durable Object, `net.ts`, `party-link.ts`, remote runners, room codes, the wire protocol and zod), the usage analytics, the original's tests, docs and recordings. The player's name box is gone (you are "You").
- **Changed:** touch controls (`client/touch.ts`: a stick on the left, Jump, Dive and back-to-checkpoint buttons on the right; dragging elsewhere still turns the camera); a wider view on upright phones; Hub, Goals and sound buttons on the start screen; locked colours; medal times (gold 25 s, silver 32 s, bronze 45 s; the AI's best line runs it in about 21 s); the four maths moment buttons; the game waits while a question is up (`pause`).

## The short version

- Run, jump and dive over the Sunrise Scramble against four AI wobblers: sweeper bars, a hop chain with sliding platforms, a bumper field, a narrow bridge and a stepped climb to the finish gate. Five checkpoints; fall off and you're back at the last one. Beat your best time and earn medals.
- A **maths set** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Turbo start!** (`turbo`) | gold button during the countdown, once a race | runs 35% faster for 5 s after GO | a normal start |
| **Bounce shield!** (`shield`) | gold button in the race, once a race | 10 s in a bubble: sweeper bars can't knock you over | race on |
| **Time bonus!** (`bonus`) | big gold offer on the finish card (small "No thanks") | 3 seconds off the time (and the best time, places and medal) | the time as run |
| **New colour!** (`colour`) | tapping each of the 6 locked colours (2 free) | colour unlocked and picked | stays locked |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** best time and medals, every colour; achievements and the Golden Wobbler Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (points stop at 40). 4. **Progress:** best time and medal on the start screen, five dots for the maths set.
5. **Achievements:** First Set (1 set), Rocket Start (5 turbo starts), Bubble Up (1 shield), New Colours (3), Time Saver (10 time bonuses), Race Days (10 days), Rainbow Racers (6 colours), Turbo Champ (25 turbo starts), Wobble Champion (25 sets). Trophy: **Golden Wobbler Trophy**, a set on 20 different days.
6. **Home card:** five wobblers leaping across a toy course in the sky (docs/wobble-art/config.json).
7. **Guide:** a 4-card welcome read by Bella (Replay in Goals).
8. **Learning design:** maths at stops (the race is held while a question is up); Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "sets" column, Site Pulse "maths sets". **Class quests:** Wobble Day (1 set on 5 of 7 days), Wobble Week (5 sets).

## Server, data and cost

Migration `20261221205310_wobble.sql` (copied from Hot Air's): `wobble_saves` (`stash` = `{ text }`: the game's `wobble.*` keys; + tallies turbo/shield/colour/bonus/visits/days), `wobble_visits` (closed over 60 days deleted), `wobble_enabled`, `teacher_set_wobble`, hub hooks, 9 achievements, the trophy, Progress tab block, class quests. Function `supabase/functions/wobble/` (rules `shared/wobble/server.ts`). The stash saves at most every 20 s while it changes and on leaving: under 60 requests a pupil a lesson.

## Stages

1. Port the game, touch controls, hub screen, maths moments, server, migration, tests, switched on
2. Paintings (docs/WOBBLE-ART-PLAN.md) on JamesGaming
3. "New" tag and What's new

Preview: `PREVIEW=wobble npx vite --config vite.game-preview.config.ts`.

**Races a day** (James, 21 Dec 2026): a pupil can start `RACES_A_DAY` (10) races each NZ day, so the game lasts weeks; Race! and Race again each use one; the game counts them in its save (`wobble.day {date, n}`). The server's `load` sends `turns` (10, 20 on a Double Turns Day, null on Unlimited today, from `settings_of` via `turnDay`) and `today`. `wobble` is in `UNLIMITED_GAMES`, `teacher_set_unlimited_today()` and `century_turns_games()` (migration `20261221…` from the shared Daily turns commit). When none are left the game shows "🌙 That's 10 races today! Come back tomorrow" (course/client/hub.ts).
