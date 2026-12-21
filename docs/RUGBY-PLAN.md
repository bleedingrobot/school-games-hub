# Rugby Goal Kick (id `rugby`): plan

**Status (21 Dec 2026 NZ):** LIVE with paintings (game PR #1527), switched on for pupils in the switch-on PR.

James, 21 Dec 2026 NZ: "Build all five" (list 7 in `docs/handover/open-source-games.md`, game 3), reskinned as a Kiwi park. Maths is ladder questions on top, never designed into the kicking (James: "stop trying to build the maths into the games, it's just going to use the ladder").

## Where it comes from (licence)

Rugby Goal Kick by Neo Malesa, https://github.com/n30dyn4m1c/rugbygoalkick, **MIT licence** (copy in `src/games/rugby/kick/LICENSE`). All geometry, textures, sound and music are made in code. Barlow Condensed font (SIL OFL, `kick/fonts/OFL.txt`) is bundled; three.js (MIT) comes from the hub's own `node_modules`. Credited on the title screen and in How to play.

- **Build:** `src/games/rugby/kick/` is the original JavaScript (tests, scripts, docs, icons, PWA and the debug hook left out), built by `node scripts/rugby-kick.mjs` into `public/rugby/` (`index.html` + `build/`), checked by `scripts/rugby-kick.test.ts`. It runs in a full-window iframe; `src/games/rugby/RugbyGame.tsx` talks to it by postMessage (`kick/src/hub.js`).
- **Changed (Kiwi park):** a new sunny look preset `K` (`kick/src/world/lookdev.js`, the original night look stays as `?look=B`), cabbage trees instead of palms (`world/scenery.js`), teams Tūī Town v Kea Coast, union posts (5.6 m); 7 ball designs (`world/ball.js`, Classic free); title-screen Hub, Balls, Goals buttons; Coach's tip and Second chance buttons (`main.js`, `game/game.js` `giveTip`, `retake`).

## The short version

- Your team scored a try: place the tee on the line, read the wind, pull back like a slingshot to kick between the posts. Match (10 kicks), Pressure (until you miss), Daily (same 10 for everyone), Practice (pick the wind), plus the original's tutorial on the first go.
- Difficulty Easy / Normal / Hard and assists (slower meter, longer aim line) from the original's Settings, so Years 1-3 can play.
- A **maths set** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Coach's tip!** (`tip`) | button while placing the tee or aiming, once a kick, in Match, Daily and Pressure while the aim line is short | the whole aim line this kick | the normal aim line |
| **Second chance!** (`retry`) | button on a missed kick's card, once a game (the card waits 9 s instead of 2.8) | the miss is forgotten (streak kept) and the same kick is taken again | the game carries on |
| **Goal bonus!** (`bonus`, added 21 Dec 2026 after James asked for more maths) | after every goal in Match and Daily (`main.js` `goalBonus`) | +1 point on the match score (`game.addBonus`) | the game carries on |
| **New ball!** (`ball`) | first pick of each of 6 ball designs (Classic is free) | ball unlocked and used | stays locked |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** best scores in each mode, every ball; achievements and the Golden Boot Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (points stop at 40). 4. **Progress:** the original's bests and summary, and five dots for the maths set.
5. **Achievements:** First Set (1 set), Coach's Pet (5 tips), Second Chance (1 retry), Ball Bag (3 balls), Coach's Star (25 tips), Park Days (10 days), Full Kit Bag (6 balls), Kicking Captain (25 sets), Bonus Boot (10 goal bonuses, migration `20261221080643_rugby_goal_bonus.sql`). Trophy: **Golden Boot Trophy**, a set on 20 different days.
6. **Home card:** a sunny Kiwi park with white posts, a ball flying between them and cabbage trees (docs/rugby-art/config.json).
7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), plus the original's own interactive first kick.
8. **Learning design:** maths at stops (before a kick, after a miss, in the ball picker); Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "sets" column. **Class quests:** Kicking Day (1 set on 5 of 7 days), Goal Kick Week (5 sets).

## Server, data and cost

Migration `20261221053429_rugby.sql` (copied from Moon Touchdown's): `rugby_saves` (`stash` = `{ text }`: the game's `rgk.*` keys; + tallies tip/retry/ball/visits/days), `rugby_visits` (closed over 60 days deleted), `rugby_enabled`, `teacher_set_rugby`, hub hooks, 8 achievements, the trophy, Progress tab block, class quests. Function `supabase/functions/rugby/` (rules `shared/rugby/server.ts`). The stash saves at most every 20 s while it changes and on leaving: under 60 requests a pupil a lesson.

## Stages

1. Port the game, Kiwi park reskin, hub screen, maths moments, server, migration, tests (code switch off)
2. Paintings (docs/RUGBY-ART-PLAN.md) on JamesGaming
3. Check live, switch on

Preview: `PREVIEW=rugby npx vite --config vite.game-preview.config.ts`.

**Matches a day** (James, 21 Dec 2026): a pupil can start `MATCHES_A_DAY` (10) matches each NZ day, so the game lasts weeks; title screen: Play match, Practice, Pressure and Daily (and Restart/Play again) each use one; the game counts them in its save (`rgk.day {date, n}`, kept by the hub). The server's `load` sends `turns` (10, 20 on a Double Turns Day, null on Unlimited today, from `settings_of` via `turnDay`) and `today`. `rugby` is in `UNLIMITED_GAMES`, `teacher_set_unlimited_today()` and `century_turns_games()` (migration `20261221…` from the shared Daily turns commit). When none are left the game shows "🌙 That's 10 matches today! Come back tomorrow" (kick/src/hub.js).
