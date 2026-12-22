# Blocky Survivors (id `blocky`)

**Status (20 Dec 2026 NZ):** LIVE. Game, server and migration `20261220202447_blocky.sql` merged in PR #1484; switched on with all paintings (home card, 3 trophies, 2 quest pictures) in the switch-on PR.

James, 20 Dec 2026 NZ: "build them all" (list 4 in docs/handover/open-source-games.md, genres the hub is missing). Picked for fun; maths only from the pupil's ladder, added on top.

**Save points (James, 20 Dec 2026, picked "One run with save points"):** a solo run saves every 3 minutes of play (once no boss is left), in engine/src/hub/bridge.ts. The save holds the robot, its build and the clock with a clear field and full health, kept as the localStorage key `blocky-survivors.hub-level` so it rides in the pupil's server save (under 1 KB). A fall the Second wind doesn't save shows "Your robot fell" with Try again (back to the last save point) or Stop here (the results screen, which keeps the best time; the save point stays); the next visit offers "Carry on from N minutes?" or New run.

## Where it comes from (licence)

Blocky Survivors by Eduardo Sotero, https://github.com/dudusotero/blocky-survivors (commit 9d71c8b, v0.29.1), **MIT licence**, copy in `src/games/blocky/engine/LICENSE` and `public/blocky/LICENSE.txt`, credited in How to play. Sprites and icons are PixelLab art and the title theme is ACE-Step music, both made for that game and released with it (its `CREDITS.md`, kept in `engine/`). Phaser 4 (MIT) comes from the hub's dev dependencies.

- The game's `src/` (about 34,000 lines of TypeScript, Phaser 4) is kept in `src/games/blocky/engine/` and built by `node scripts/blocky-engine.mjs` into `public/blocky/` (`index.html`, `build/`, about 2.4 MB). `scripts/blocky-engine.test.ts` fails while the build is older than the engine, or if a GitHub link creeps back in.
- It runs in a full-window frame on the same site (`BlockyGame.tsx`), like Merry's Big Escape. The hub page owns the maths and the saves; the two talk by postMessage (`engine/src/hub/bridge.ts`).
- **Changed for the hub:** no online co-op (it needs the author's relay server and has a chat: `main.ts` sets `coop = null`, so no Play together button); no links on the title screen (`ui/titleLinks.ts`); no test flags from the address (`?debug`, `?seed`, `?invulnerable`); the hub's sound switch mutes the game. The tests, balance lab, relay and specs of the original are left out.
- **Hooks** (`engine/src/core/hubHooks.ts`, empty outside the hub): `run.ts` asks `fall` before ending a run when every player is down; `bosses.ts` calls `chest` when a chest is picked up; `GameScene` holds still while `held` and notes when a run is playing.

## How the maths gets in

Older-pupil route, **way A** (copied from Merry's Big Escape): the `blocky` function makes every question from the pupil's focus and marks it.

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Level up!** (`crate` in code and database; was the Power crate) and **Boss chest!** (`chest`; was the optional Double chest! offer) | EVERY level-up and boss chest of a solo run holds for one question before the cards (James, 20 Dec 2026: "the maths power up should not be optional, and happen for each upgrade"; card counts as in Goblin Storm) | 3 cards; quick and right (server `quick`, the pack's quick time) 4 | 2 cards; the right answer shows |
| **Second wind** (`revive`) | the robot falls (solo, once between save points); the run waits | back up at full health, nearby blocks pushed away | Try again from the last save point |

A **power set** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer (inside 40 a day). Every number is in `shared/blocky/config.ts`. While a question or a hub card is up, the run holds still.

## The save

The game keeps its best times and settings in localStorage under `blocky-survivors.*`. `BlockyGame.tsx` clears those keys and writes the pupil's own save (from `blocky_saves.stash.text`, at most 20 KB) before the frame opens, saves them when the game writes one (at most every 20 s, one save at a time) and on leaving, then clears them. The save decides nothing that counts.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** the game's own (survive longer, best times per robot, beat the three bosses) plus the achievements and the Golden Block Trophy.
2. **Season game?** No. 3. **Play a day:** 10 runs (points stop at 40). 4. **Progress:** five dots (this set) at the top.
5. **Achievements:** First Power Set, Power Up (right at a level-up; was Crate Cracker), Second Wind, Double Chest, Power Surge (10; was Crate Collector, renamed in migration 20261222120251), Never Give Up (10 second winds), Block Buster (25 sets), Daily Survivor (10 days). Trophy: **Golden Block Trophy**, a set on 20 different days.
6. **Home card:** three little cube robots back to back against a swarm of blocks (`docs/blocky-art/config.json`).
7. **Guide:** 4-card welcome (Bella), Skip, "Replay the guide" in How to play.
8. **Learning design:** maths at pauses (the run holds), never mid-dodge; Help me and Hear it from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "power sets" column. **Class quests:** Block Buster Day (1 set on 5 of 7 days), Block Buster Week (5 sets).

## Stages

1. Engine port, bridge, hub screen ✓
2. Server, migration, tests, voice ✓
3. Go live with the code switch off, check, switch on
4. Paintings (docs/BLOCKY-ART-PLAN.md) on JamesGaming when James says go

Preview: `PREVIEW=blocky npx vite --config vite.game-preview.config.ts`.

## Daily limit

Runs a day: 10 (James, 21 Dec 2026, "a few weeks out of each game"), counted when one starts (carrying on from a save point counts as one; Try again after a fall is free); twice on a Double Turns Day, none on Unlimited today. The game says each new one starts (`run` message from the frame); the game page keeps today's count in the pupil's own save (`<prefix>runs` = `YYYY-MM-DD:count`, src/games/runsToday.ts) and, once used up, replaces the game with a come-back-tomorrow note. The server sends the allowance (`runs`) and today's NZ date in the load reply.
