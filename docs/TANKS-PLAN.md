# Battle Tank Arena (id `tanks`): plan

**Status (21 Dec 2026 NZ):** LIVE with paintings, switched on for pupils (James, 21 Dec 2026: "Please just put all new game on by default"): game PR #1573, What's new line in the follow-up PR.

James, 21 Dec 2026 NZ: approved games list 10 (`docs/handover/open-source-games.md`, game 3). Maths is ladder questions on top, never designed into the play (James 20 Dec 2026: pick games for fun; maths always comes from the pupil's ladder).

## Where it comes from (licence)

Battle Tank Arena by Bot-Dot-Net, https://github.com/Bot-Dot-Net/battle-tank-arena (commit 6e5c505, 16 Dec 2026), **MIT licence** (copy in `public/tanks/LICENSE.txt`). Everything (tanks, arenas, effects, sound) is drawn or made in code; no fonts, no tracking, no network calls. Credited on the menu and in How to play.

- **Files:** the original `index.html`, `css/styles.css` and `js/game.js`, edited in place in `public/tanks/` (no build); every change is marked "Games Hub". It runs in a full-window iframe; `src/games/tanks/TanksGame.tsx` talks to it by postMessage (`public/tanks/js/hub.js`, message key `tanks`, save key `tanks.save.v1`).
- **Changed:** save key; Hub and Goals buttons on the menu; Reset progress and Fullscreen buttons taken out; Power crate button; Second chance and Double coins offers (big gold glowing button, small No thanks); Tank paint row in the Garage (7 paints, the first free); kinder words ("Kill All Once" is "Clear the Field", "Kills" is "Tanks beaten", "knocked out"); Maths moments and About cards in How to Play.

## The short version

- Drive (left stick / WASD), aim and fire (right stick / mouse). Finish the stage mission (beat tanks, collect gems, survive, open boxes, collect coins), then beat the boss. 10 worlds × 5 stages; stars, coins and Garage upgrades are kept.
- A **maths set** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Power crate!** (`crate`) | gold button after 40 s of a stage, once a stage | a free skill pick | nothing |
| **Second chance!** (`revive`) | the tank is knocked out, once a stage (offer) | back with half its HP, enemies pushed back | stage lost as normal |
| **Double coins!** (`double`) | after each boss, if coins were won (offer) | the stage's coins doubled | coins as won |
| **New paint!** (`paint`) | first pick of each of 6 locked tank paints in the Garage | paint unlocked and on | stays locked |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** all 50 stages and bosses, 150 stars, every paint; achievements and the Golden Tank Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (points stop at 40). 4. **Progress:** the original's levels screen, stars and Garage, and five dots for the maths set.
5. **Achievements:** First Set (1 set), Power Up (5 crates), Back in Action (1 second chance), Fresh Paint (3 paints), Coin Doubler (10 doubles), Tank Days (10 days), Full Colours (6 paints), Skill Master (25 crates), Tank Commander (25 sets). Trophy: **Golden Tank Trophy**, a set on 20 different days.
6. **Home card:** a chunky green toy tank in a sunny arena, a purple boss tank behind (docs/tanks-art/config.json).
7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), plus the original's How to Play.
8. **Learning design:** maths at stops (the stage waits while a question is up); Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "sets" column, Site Pulse "maths sets". **Class quests:** Tank Day (1 set on 5 of 7 days), Tank Week (5 sets).

## Server, data and cost

Migration `20261221205204_tanks.sql` (copied from Hot Air's): `tanks_saves` (`stash` = `{ text }`: the game's `tanks.*` key; + tallies crate/revive/paint/doubled/visits/days), `tanks_visits` (closed over 60 days deleted), `tanks_enabled`, `teacher_set_tanks`, hub hooks, 9 achievements, the trophy, Progress tab block, class quests. Function `supabase/functions/tanks/` (rules `shared/tanks/server.ts`). The stash saves at most every 20 s while it changes and on leaving: under 60 requests a pupil a lesson.

## Stages

1. Port the game, hub screen, maths moments, server, migration, tests (switched on)
2. Paintings (docs/TANKS-ART-PLAN.md) on JamesGaming
3. Check live, New tag

Preview: `PREVIEW=tanks npx vite --config vite.game-preview.config.ts`.

**4 new stages a day** (James, 21 Dec 2026): a pupil can clear at most `NEW_STAGES_A_DAY` (4 = ceil(50/15)) stages for the first time
each NZ day; replays are free. The game counts them in its own save (`tanks.save` -> `day {date, won}`); the server's `load` sends
`newStages` (4, 8 on a Double Turns Day, null on Unlimited today, via `turnDay`) and `today`, which the hub passes to the frame in an
`init` message. A locked-for-today stage shows a moon.
