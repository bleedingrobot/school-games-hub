# Hyper Ping Pong (id `pingpong`): plan

**Status (22 Dec 2026 NZ):** built with paintings, its own theme music and Bella's clips, and switched on for pupils in one PR (James, 21 Dec 2026: new games on by default, with a 3-week New tag).

James, 22 Dec 2026 NZ, approved games list 12 (`docs/handover/open-source-games.md`, "List 12"). Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

Hyper Ping Pong by Danji Tosaka, https://github.com/danjitosaka/hyper-ping-pong, **MIT licence** (copy in `src/games/pingpong/table/LICENSE` and `public/pingpong/LICENSE.txt`). One HTML file with three.js from a CDN; everything in it is made in code. Credited in How to play.

- **Kept:** the ball physics (spin, bounce, net cords, aimed shots), the swipe shots, table, net, bat model, sparks, trails and made-in-the-browser sounds.
- **Ours:** the World Tour, 20 robots and their faces, bosses' tricks, easier-after-losses, the 12 bats, Hyper Rally, five painted places, theme music (ACE-Step, `table/music/MAKING.json`), all screens and the maths moments.
- **Build:** `src/games/pingpong/table/` built by `node scripts/pingpong-table.mjs` into `public/pingpong/`, checked by `scripts/pingpong-table.test.ts` (nothing online in it). It runs in a full-window iframe; `PingPongGame.tsx` talks to it by postMessage (`table/js/hub.js`, message key `pingpong`, save key `pingpong.save`). `?debug` exposes `window.__pp`.

## The short version

- **World Tour:** 20 robots in 5 cups (Backyard, Beach, Neon City, Snow Peak, Space), a boss with a trick at the end of each. First to 5, then 7, then 11 for Emperor Pong. Three stars each: win, a skill goal, a maths gold star.
- **Quick match:** four levels and three ball speeds, any time. **Hyper Rally:** three balls, faster with every hit, beat your best.
- **Bats:** 11 to win, at 4 to 57 stars.
- A **maths set** (5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Power bat!** (`power`) | gold button (key 1), once a match, asked between points | bigger bat and harder shots for 3 points | nothing |
| **Save it!** (`rescue`) | the match (or the last rally ball) is lost, once a match | the point is played again, or one more ball | the match ends |
| **Gold star!** (`star`) | after a tour win without one | the third star | try again after another win |
| **New bat!** (`bat`) | first pick of a bat with enough stars | the bat, to keep | try again any time |

Everything waits while a question or card is up.

## Beatable

`node scripts/pingpong-play.mjs` plays every robot with four pretend pupils (slow and wobbly, regular, star, big swiper). 22 Dec 2026, 30 matches each:

- A regular pupil beats players 1 to 16 nearly every time, 17 to 19 about 3 times in 4, and Emperor Pong about 1 in 8 on the first tries. Their usual scores go from 5–0 to 7–2 (Zip), 7–4 (Skidoo) and 7–5 (Orbit on). A star pupil wins nearly always, 11–5 against Emperor Pong.
- **Trying harder:** once a pupil is two points ahead the robot speeds up and misses less (`heat` in `table/js/match.js`, from Dotty on, growing over the first cup), so strong players aren't winning 7–0 all the way.
- **Going easier:** a slow, wobbly pupil wins nearly every match up to Blinky (9), then few on the first try. From the second loss a robot goes easier each time and stops trying harder (`eased` in `table/js/foes.js`); after five losses that pupil wins 95% or more everywhere and 75% against Emperor Pong, so nobody is stuck.
- Every skill goal is met by at least one kind of pupil. Matches last 25 to 75 seconds of play.
- The whole tour was also played through in the browser on the real screens, with questions, daily waits and bats.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** beat Emperor Pong, then all 60 stars and 12 bats; the Golden Paddle Trophy.
2. **Season game?** No. 3. **Play a day:** one new robot a day (below); replays, Quick match and Hyper Rally never stop. 4. **Progress:** the tour map, stars, bat rack, Goals.
5. **Achievements:** First Rally, Gold Serve (3 gold stars), Powered Paddle (5 Power bats), Saved It!, Paddle Rack (3 bats), Table Regular (25 matches), Champion Days (10 days), Star Player (20 gold stars), Full Paddle Bag (11 bats). Trophy: **Golden Paddle Trophy**, a match on 20 different days.
6. **Home card:** a red bat, a ball and a robot at a blue table (docs/pingpong-art/config.json).
7. **Guide:** a 4-card welcome read by Bella (Replay in Goals); the first three serves say what to do; each robot's hello is read out.
8. **Learning design:** maths at stops; Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

### Days of new play

`NEW_FOES_A_DAY` in `shared/pingpong/config.ts` (1; 2 on a Double Turns Day; no limit with Unlimited today). The first three robots are free.

| Day played | What's new |
|---|---|
| 1 | robots 1 to 4 (the first boss), the first bats |
| 2 to 17 | one new robot a day; a new cup on days 2, 6, 10 and 14; a new bat about every day and a half |
| 10 | Champion Days |
| 17 | Emperor Pong |
| 20 | Golden Paddle Trophy |

About 3½ weeks of school days, then the leftover stars.

**Leaderboard:** best Hyper Rally (hits), fastest shot (km/h) and matches won, read from the save's `bestRally`, `fastest` and `won` (`game_measures`), besides achievements.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "matches" column, Site Pulse "maths sets", Unlimited today ("new players"). **Class quests:** Ping Pong Day (2 matches on 5 of 7 days), Ping Pong Week (12 matches).

## Server, data and cost

Migration `20261222113452_pingpong.sql` (copied from Crayon Contraptions'): `pingpong_saves` (`stash` = `{ text }`, at most 20 KB; tallies power/rescue/star/bat/visits/days/finishes/finish_days), `pingpong_visits` (closed over 60 days deleted), `pingpong_enabled`, `teacher_set_pingpong`, hub hooks, 9 achievements, the trophy (sort 670), Progress tab block, class quests (sort 524/525), the Unlimited today and Bonus Turns Day lists. Function `supabase/functions/pingpong/` (rules `shared/pingpong/server.ts`). A finish counts at most once every 20 seconds. The stash saves at most every 20 s while it changes, after each match and on leaving.

## Stages

1. The whole game: table, tour, maths, server, tests, paintings, music, switched on with a New tag (one PR).

Preview: `PREVIEW=pingpong npx vite --config vite.game-preview.config.ts`.
