# Barrelwing (id `barrelwing`): plan

**Status (22 Dec 2026 NZ):** live and switched on for every class (PR #1674), with all its paintings and Bella's clips. Not yet played live by a signed-in pupil, nor on a real iPad or Chromebook.

James, 22 Dec 2026 NZ, approved it from games list 17 (`docs/handover/open-source-games.md`, "List 17" and "Art and sound licence check"). Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

[Barrelwing: The Great Sky Heist](https://github.com/lukifer23/Barrelwing-The-Great-Sky-Heist) by lukifer23, commit 61728d5, **MIT licence** (`src/games/barrelwing/engine/LICENSE`, `public/barrelwing/LICENSE.txt`). Credited in How to play.

- **Kept:** the running and flapping, the stages, the Baron, Sky Sprint and Barrel Brawl; the CC0 pictures by Ansimuz (SunnyLand) and Kenney, and the CC0 music by Juhani Junkala.
- **Ours:** all the "Sideview Fantasy" pictures were replaced ([art plan](BARRELWING-ART-PLAN.md)); every menu, the words and Bella's voice, going easier (carry on from the flag for ever, one more heart after each game over), the storm that chases in a sprint, friends, trails and prices, and the maths moments.
- **Build:** `src/games/barrelwing/engine/` (TypeScript and Phaser) built by `node scripts/barrelwing-engine.mjs` into `public/barrelwing/`, checked by `scripts/barrelwing-engine.test.ts`. It runs in a full-window iframe; `BarrelwingGame.tsx` talks to it by postMessage (`engine/src/game/hub/bridge.ts`, message key `barrelwing`, save keys `barrelwing.*`). `?debug` exposes `window.__bw`.

## The short version

- **Stages:** 12 in three places (forest, Copper Mill, storm), then nine Sky Trials. Each has three stars, three stamps and three hidden sky gems. The Storm Baron dragon waits at the end of the story.
- **Sky Sprint** (after stage 2): fly on and on through gaps. **Barrel Brawl** (after stage 1): bump a computer courier off the platforms.
- **Sky shards** buy 4 friends, 6 wind trails and 15 upgrade levels.
- A **maths set** (5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Super courier!** (`power`) | gold button (key E), once a stage; "Feel better!" in a brawl | every power for 15 seconds (or a rest) | nothing |
| **Second wind!** (`rescue`) | out of lives (once a go), out of hearts in a sprint | full lives, a shield and the score kept | carry on from the flag as usual |
| **Double it!** (`star`) | after every run | double sky shards, and a gold seal on the stage | the shards as won |
| **New prize!** (`unlock`) | a friend, trail or upgrade with enough shards | it's theirs | try again any time |

Everything waits while a question or card is up.

## Beatable

`node scripts/barrelwing-play.mjs` plays every stage in the real engine with three pretend pupils (quick, ordinary, slow; `--stages= --who= --character=`). 22 Dec 2026: all 21 stages cleared by all three as Pip, Fenn and Mallow, with at most one game over on any stage and no maths wins. Run it after changing stages, moves or hearts.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** catch the Baron, finish the Sky Trials, then every star, stamp, gem and friend; the Golden Barrel Trophy.
2. **Season game?** No. 3. **Play a day:** one new stage a day (below); replays, Sky Sprint and Barrel Brawl never stop. 4. **Progress:** the map, stars, stamps, gems, shards, Goals.
5. **Achievements:** nine, plus the **Golden Barrel Trophy**; see the migration.
6. **Home card:** docs/barrelwing-art/config.json. 7. **Guide:** a 4-card welcome read by Bella (Replay in Goals).
8. **Learning design:** maths at stops; Help me and Hear it from the shared pop-up; nothing ranks by maths.

### Days of new play

`NEW_STAGES_A_DAY` in `shared/barrelwing/config.ts` (1; 2 on a Double Turns Day; no limit with Unlimited today). The first 3 are free, so the last Sky Trial is about 3½ school weeks in.

**Leaderboard:** furthest Sky Sprint, best Sky Sprint score, fastest Acorn Trail, sky gems, read from the save (`game_measures`: `sprint.far`, `sprint.score`, `trailMs`, `gems`; keep those names).

**Teacher:** on/off switch (starts on), Maths column line, Progress tab column, Unlimited today ("new stages"). **Class quests:** two (sort 814/815).

## Server, data and cost

Migration `20261222214011_barrelwing.sql` (copied from Saucer Snatch's): `barrelwing_saves`, `barrelwing_visits`, `barrelwing_enabled`, `teacher_set_barrelwing`, hub hooks, 9 achievements, the trophy (sort 814). Function `supabase/functions/barrelwing/` (rules `shared/barrelwing/server.ts`).

## Stages

1. The whole game (one PR).

Preview: `PREVIEW=barrelwing npx vite --config vite.game-preview.config.ts`.
