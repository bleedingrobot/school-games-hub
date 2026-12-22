# Ember Rescue (id `ember`): plan

**Status:** live since 22 Dec 2026 NZ (PR 1665), switched on for every class with a 3-week New tag. Not yet tried on a real iPad or Chromebook, or by a signed-in pupil.

James approved it on 22 Dec 2026 NZ (games list 16, PR 1611, `docs/handover/open-source-games.md`). Maths is ladder questions on top, never designed into the play.

## Where it comes from (licence)

Ember Rescue by Fitri Wulandari (github.com/fitriwln197-ctrl/ember-rescue), **MIT licence** (copy in `src/games/ember/flight/LICENSE` and `public/ember/LICENSE.txt`). The original is a small flat-canvas game drawn and synthesised in code. We kept its idea and look (a round red helicopter in a low-poly canyon at sunset, winching people up, water on fires, fuel drums, wind) and rebuilt it in real 3D with three.js, so it runs smoothly and looks good full screen. We added the 20 missions, 5 lands, six kinds of job, stars, storms, helicopters, upgrades, the Long Shift, touch controls, pictures, music and voice. Credited in How to play and in the game's page. Fonts: Bungee and Nunito, both OFL (`flight/fonts/`).

| File | What |
|---|---|
| `src/games/ember/flight/js/config.js` | every tuning number, the 20 missions, helicopters, upgrades |
| `.../flight.js`, `world.js` | the rules, with no drawing (the pretend pupils run these) |
| `.../draw/` | the 3D world: land, models, camera, sparks |
| `.../main.js`, `audio.js`, `save.js`, `hub.js` | menus and controls, sound, the save (`ember.save`), postMessage to `EmberGame.tsx` (key `ember: 1`) |
| `scripts/ember-flight.mjs` | builds all that into `public/ember/`. Run it after any change |
| `scripts/ember-play.mjs [mission] [storm\|shift]` | three pretend pupils (steady, new, wild) play every mission with no maths help; fails if a steady or new one needs more than 6 goes. Run it after any change to missions or rules |

`?debug` (or sessionStorage `ember-test` = 1) exposes `window.__ember`.

## The short version

- The helicopter flies forward by itself up a winding valley. The pupil steers, and one big button does the job: winch people (and sheep, goats, cats) off ledges, drop water or crates on a target ring; or fly through hoops and land on a pad.
- 20 missions over 5 lands (Red Canyon, Pine Valley, Snowy Peaks, Stormy Sea, Ember Mountain), each land ending in a big one: Night Landing, The Big Blaze, Avalanche!, The Sinking Ferry, Cool the Volcano.
- 3 stars a mission (finish, hardly any bumps, a goal). All 3 lets it be flown again **in a storm**.
- Coins buy six kinds of upgrade that stay. 6 helicopters, each with its own perk.
- After mission 3, the **Long Shift**: endless jobs that get harder. This is the replay part and the main leaderboard.
- Nobody is ever hurt. Anyone missed comes round again, and each loss makes that mission a little gentler (`ease`), so nobody stays stuck.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Hero Time!** (`boost`) | gold button, once a flight | nothing hurts for 15 s, double points | nothing |
| **Full tank!** (`fuel`) | gold button when fuel is under 40, once a flight | full fuel and a heart back | nothing |
| **Back in the air!** (`revive`) | after a crash or an empty tank, once a flight | fixed, carry on from there | the flight ends, try again free |
| **New helicopter!** (`heli`) | in the Hangar after missions 2, 4, 8, 12 and 16 | yours for good | ask again |
| **Double coins!** (`bonus`) | the end of every flight | double coins | the coins as they were |

Five moments make a **maths set** (`VISIT_QUESTIONS`): 2 points + 1 per right answer, inside 40 a day.

## Days of new play

| School days | What is new |
|---|---|
| 1 | missions 1 to 3, Bumble, the first upgrades, the Long Shift opens |
| 2 to 6 | missions 4 to 8: Night Landing, hoops, smoke, crates, the Big Blaze, Kererū and Frosty |
| 7 to 10 | missions 9 to 12: snow and wind, soup, goats, the Avalanche, Big Shark |
| 11 to 14 | missions 13 to 16: rafts, burning boats, lightning, the ferry, Dragon |
| 15 to 18 | missions 17 to 20: ash, lava, everything at once, the volcano, the trophy |
| after | 60 stars, 20 storms, every upgrade, a longer Long Shift |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** all 20 missions (Golden Rotor Trophy), then every star, every storm and a longer Long Shift.
2. **Season game?** No.
3. **Play a day:** 3 missions on the first day, then 1 new one a day (2 on a Double Turns Day, no limit on Unlimited today); replays and the Long Shift are free.
4. **Progress:** the land maps, stars and storms, helicopters, upgrades, best Long Shift, the maths set on the Goals button.
5. **Achievements (10)** and the trophy are in the migration, the same list as `src/games/ember/Goals.tsx`.
6. **Leaderboard:** longest Long Shift, most rescued, mission stars, fastest Hoop School (mission 5).
7. **Home card:** the red helicopter over a fire (`docs/EMBER-ART-PLAN.md`).
8. **Guide:** a 4-card welcome read by Bella, then one line at the top always says what to do next.
9. **Learning design:** maths at natural stops; Help me and Hear it from the shared pop-up; a wrong answer shows the right one and never costs anything; nothing ranks by maths.

**Teacher:** on/off switch (starts on), maths column line, Progress tab "missions finished" column, Site Pulse. **Class quests:** Rescue Crew (`ember-daily`), Rescue Heroes (`ember-total`, 8 missions).

## Server, data and cost

Migration `20261222204906_ember.sql`: `ember_saves` (`stash` = `{ text }`, at most 20 KB; highest mission, new missions today, tallies), `ember_visits` (closed over 60 days deleted), `ember_enabled`, `teacher_set_ember`, hub hooks, achievements, trophy, 4 `game_measures`, Progress tab block, class quests. Function `supabase/functions/ember/` (rules `shared/ember/server.ts`): it marks the maths and counts missions in order, inside the day's new ones and 15 s apart; the browser's stars, coins and jobs are trusted, and nothing but its own boards reads them. Saves at most every 20 seconds.

## Stages

1. The whole game in one PR.

Ideas for later: a sixth land, paint jobs to collect, a weekly Long Shift that is the same for everyone.

Preview: `PREVIEW=ember npx vite --config vite.game-preview.config.ts`.
