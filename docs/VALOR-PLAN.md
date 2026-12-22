# Valor Party (id `valor`): plan

**Status (22 Dec 2026 NZ):** live and on for every class (PR #1671). Three pictures are being repainted (title, both quests).

James, December 2026, approved games list 16 (`docs/handover/open-source-games.md`). Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

Valor Party: Boss Rush by Kenny Tu, **MIT licence** (copy in `src/games/valor/arena/LICENSE`). Credited in How to play.

- **Kept:** the battle engine, heroes, bosses and their moves, formations, combos, sounds and music made in the browser.
- **Ours:** the hub's page, maths moments, kind words (bosses get tired and nap, heroes need a rest), one new boss a day, goals, leaderboard and quests.
- **Build:** `src/games/valor/arena/` into `public/valor/`. It runs in a full-window iframe; `ValorGame.tsx` talks to it by postMessage (message key `valor`, save keys `valor.*`).

## The short version

- **Campaign:** 21 giant bosses in seven lands of three. Lead five heroes (front and back row) who attack by themselves; press their skills at the right moment to shield, stop or heal.
- **Stars:** three for each boss. Team experience and skill points make the team stronger; new heroes join along the way.
- **Extras:** Hard battles for bosses already beaten, and an endless **Boss Rush** (opens after boss 3).
- A **maths set** (5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Full power!** (`power`) | in a battle | every skill ready, team twice as strong for 12 seconds | nothing |
| **Team heal!** (`heal`) | in a battle | lots of health back | nothing |
| **Everybody up!** (`revive`) | the team needs a rest | they all jump back up | try the battle again |
| **New hero!** (`hero`) | a hero is ready to join | joins for good | try again later |
| **Golden chest!** (`bonus`) | after a win | double team XP and a skill point | the usual prizes |

Everything waits while a question or card is up.

## Beatable

`node scripts/valor-play.mjs [careers] [hard] [rush]` plays every boss in order with four pretend pupils: **still** never presses a skill, **new** presses late and misses some, **steady** follows the hints, **quick** is fast and right. It fails if a boss is too hard.

| Pupil | Goes a boss (normal) | Boss Rush |
| --- | --- | --- |
| still | 1.2 to 2.3 | 1 to 3 bosses |
| new | 1.0 to 1.7 | 5 to 7 bosses, 4 to 5 minutes |
| steady | 1.0 to 1.2 | 10 to 11 bosses, 8 to 9 minutes |
| quick | 1.0 | 14 to 18 bosses, 13 to 17 minutes |

A win takes 60 to 116 seconds. Hard was far too hard for everyone as it came, so it is softened (`arena/src/game/difficulty.js`, `HARD_SHARE`, and three bosses in `data/hard.js`): quick needs 1.0 to 1.3 goes, new up to about 4.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** beat all 21 bosses, then all the stars, every hero and Hard; the Champion's Shield.
2. **Season game?** No. 3. **Play a day:** one new boss a day (below); replays, Hard and Boss Rush never stop. 4. **Progress:** the map, stars, heroes, experience, skill points, Goals.
5. **Achievements:** ten, plus the **Champion's Shield** (a battle on 20 different days); see the migration.
6. **Home card:** docs/valor-art/config.json. 7. **Guide:** a welcome read by Bella (Replay in Goals); the glowing skill shows what to press.
8. **Learning design:** maths at stops; Help me and Hear it from the shared pop-up; nothing ranks by maths.

### Days of new play

`NEW_BOSSES_A_DAY` in `shared/valor/config.ts` (1; 2 on a Double Turns Day; no limit with Unlimited today). The first 3 bosses are free, so boss 21 comes on the 19th day of play, then the leftover stars, Hard and Boss Rush.

**Leaderboard:** longest Boss Rush, bosses beaten, stars won and fastest Mossback Golem, read from the save (`valor.board`, `game_measures`), besides achievements.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "battles" column, Site Pulse, Unlimited today ("new bosses").

## Class quests

**Boss Day** (finish 2 battles, 5 of 7 days) and **Boss Week** (12 battles in the week), won or not (sort 690/691, `shared/valor/hub.ts`).

## Server, data and cost

Migration `20261222210826_valor.sql` (copied from Wave Riders'): `valor_saves`, `valor_visits` (closed over 60 days deleted), `valor_enabled`, `teacher_set_valor`, hub hooks, 10 achievements, the trophy (sort 806). Function `supabase/functions/valor/` (rules `shared/valor/server.ts`). The stash saves at most every 20 s while it changes, after each battle and on leaving.

## Stages

1. The whole game (one PR).

Preview: `PREVIEW=valor npx vite --config vite.game-preview.config.ts`.
