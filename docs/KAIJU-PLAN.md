# Kaiju Dokan (id `kaiju`): plan

**Status (21 Dec 2026 NZ):** built with paintings and switched on for pupils in one PR (James, 21 Dec 2026: "put all new games on by default").

James, 21 Dec 2026 NZ, approved games list 10 (`docs/handover/open-source-games.md`, "List 10", game 1). Maths is ladder questions on top, never designed into the stomping (James 20 Dec 2026: pick games for fun; maths always comes from the pupil's ladder).

## Where it comes from (licence)

Kaiju Dokan by たぬ (tanuu5), https://github.com/tanuu5/kaiju-dokan, **MIT licence** (copy in `vendor/kaiju-dokan/LICENSE` and `public/kaiju/LICENSE.txt`). TypeScript and three.js (MIT, from the hub's own `node_modules`); the city, kaiju, vehicles, sounds and music are all made in code, with no pictures, fonts, network calls or tracking. Credited on the title screen and in How to play.

- **Build:** `vendor/kaiju-dokan/` is the original `src/` and `index.html` (tests, bot, docs left out; README lists every change, each marked `Games Hub`), built by `node scripts/kaiju-city.mjs` into `public/kaiju/`, checked by `scripts/kaiju-city.test.ts`. It runs in a full-window iframe; `src/games/kaiju/KaijuGame.tsx` talks to it by postMessage (`vendor/kaiju-dokan/src/hub.ts`, message key `kaiju`, save key `kaiju.save.v1`). Copied from Hot Air.
- **Changed:** all text in English (comic sound words POW!, KABOOM!), no people anywhere (there were none: buildings, cars, cartoon tanks and helicopters), 7 kaiju colours (the first free), Hub and Goals buttons, Power up! and Second wind! gold buttons, a Rampage bonus before the results, "GAME OVER" is "KNOCKED OUT".

## The short version

- You are Dokagon, a giant kaiju. Smash 40% of Bay City in 4 minutes to clear the stage, then keep rampaging for score. Buildings break floor by floor and topple; combos up to ×5; destruction fills energy for magma breath; tanks and helicopters arrive in waves; HP regenerates when not hit. Ranks and a best score.
- A **maths set** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Power up!** (`power`) | gold button 12 s into a rampage (key 1), once a rampage | magma breath energy full | nothing |
| **Second wind!** (`heal`) | gold button once HP is under 35% (key 2), once a rampage | +50% HP | nothing |
| **Rampage bonus!** (`bonus`) | when a rampage ends with a score, before the results | +20% on the total (and the best score) | the score as it was |
| **New colour!** (`colour`) | first pick of each of 6 locked kaiju colours | colour unlocked and worn | stays locked |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** best score and rank, every kaiju colour; achievements and the Golden Kaiju Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (points stop at 40). 4. **Progress:** the original's results card and best score, five dots for the maths set.
5. **Achievements:** First Set (1 set), Powered Up (5 power ups), Second Wind (1), New Scales (3 colours), Bonus Smasher (10 rampage bonuses), Stomp Days (10 days), Rainbow Kaiju (6 colours), Magma Master (25 power ups), King of the City (25 sets). Trophy: **Golden Kaiju Trophy**, a set on 20 different days.
6. **Home card:** a friendly green kaiju stomping a block city at sunset (docs/kaiju-art/config.json).
7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), plus the original's control hints.
8. **Learning design:** maths at stops (everything is held while a question is up); Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "sets" column, Site Pulse "maths sets". **Class quests:** Stomp Day (1 set on 5 of 7 days), Stomp Week (5 sets).

## Server, data and cost

Migration `20261221214519_kaiju.sql` (copied from Hot Air's): `kaiju_saves` (`stash` = `{ text }`: the game's `kaiju.*` key; + tallies power/heal/colour/bonus/visits/days), `kaiju_visits` (closed over 60 days deleted), `kaiju_enabled`, `teacher_set_kaiju`, hub hooks, 9 achievements, the trophy, Progress tab block, class quests. Function `supabase/functions/kaiju/` (rules `shared/kaiju/server.ts`). The stash saves at most every 20 s while it changes and on leaving.

## Stages

1. Port the game, hub screen, maths moments, server, migration, tests, paintings, switched on (one PR)

Preview: `PREVIEW=kaiju npx vite --config vite.game-preview.config.ts`.

## Daily limit

Rampages a day: 10 (James, 21 Dec 2026, "a few weeks out of each game"), counted when one starts; twice on a Double Turns Day, none on Unlimited today. The game says each new one starts (`run` message from the frame); the game page keeps today's count in the pupil's own save (`<prefix>runs` = `YYYY-MM-DD:count`, src/games/runsToday.ts) and, once used up, replaces the game with a come-back-tomorrow note. The server sends the allowance (`runs`) and today's NZ date in the load reply.
