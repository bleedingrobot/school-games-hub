# Tornado Simulator (id `tornado`): plan

**Status (22 Dec 2026 NZ):** live and switched on for every class with paintings and Bella's clips (PR #1662, merged as 538cea3b, publish green; the last storm opened on gameshub.nz, tables checked in Supabase). Not yet played by a signed-in pupil, nor on a real iPad or Chromebook.

James approved games list 15 (`docs/handover/open-source-games.md`, "List 15"). Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

Tornado Simulator: Storm County by oryn-dev, **MIT licence** (copies in `src/games/tornado/storm/LICENSE` and `public/tornado/LICENSE.txt`; sounds, music and textures are listed in `storm/ASSETS.txt`). Credited in How to play.

- **Kept:** the twister, breaking and flying pieces, sky, look of the county, sounds.
- **Ours:** the Storm Season and its jobs, five more places, the Storm Lab, looks, steering help, thumb controls, the rebuild after every storm, all screens and the maths moments.
- **Tone:** a **toy model county where nobody lives**, and every piece flies back after each storm. No sirens of real disasters, people, animals, churches or flags. Keep it that way.
- **Build:** `src/games/tornado/storm/` built by `node scripts/tornado-storm.mjs` into `public/tornado/`, checked by `scripts/tornado-storm.test.ts` (nothing online in it). It runs in a full-window iframe; `TornadoGame.tsx` talks to it by postMessage (`storm/hub.ts`, message key `tornado`, save keys `tornado.*`). `?debug` exposes `window.__tornado` (`run(n, dt, steer, draw)` plays without waiting).

## The short version

- **Storm Season:** 24 storms, four in each of six places (farms, park, town, docks, fair, city), the fourth with a giant thing to bring down. Lift small things to grow from EF0 to EF5, then do the job on the card. Three stars each: the job, a bonus job, a maths gold star.
- **Big Storm:** three minutes in Storm Town, the same for everybody. **Sandbox:** opens after 4 storms.
- **Storm Lab:** upgrades bought with coins. **Twister looks:** 14 to win with stars.
- A **maths set** (5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Mega Twister!** (`power`) | gold button, once a storm | full size for 8 seconds | nothing |
| **Second wind!** (`rescue`) | time runs out before the job is done, once a storm | 30 more seconds | the storm ends |
| **Double it!** (`star`) | after finishing a storm | double coins, and the gold star | try again after another go |
| **New look!** (`unlock`) | first pick of a look with enough stars | it's theirs | try again any time |

Everything waits while a question or card is up.

## Beatable

`node scripts/tornado-play.mjs [from] [to] [--tries=N]` plays the season with four pretend pupils (`storm/sim/headless.ts`: little, steady, keen, ace), `--big` the Big Storm; it exits with an error if a storm is too hard. 22 Dec 2026: steady, keen and ace pass nearly every storm first go; `little` (wild steering, no Surge, no upgrades, no maths) needs up to 6. Each loss makes the next go start bigger, grow faster and last longer (`begin` in `storm/sim/storm.ts`). All 24 were also played on the real page at computer and phone sizes.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** the Sky Tower at the end of the season, then all 72 stars and every look; the Storm Season Trophy.
2. **Season game?** No. 3. **Play a day:** one new storm a day (below); replays, Big Storm and Sandbox never stop. 4. **Progress:** places, stars, lab, looks, Goals.
5. **Achievements:** nine, plus the **Storm Season Trophy** (a storm on 20 different days); see the migration.
6. **Home card:** docs/tornado-art/config.json. 7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), then an arrow to the next thing worth lifting.
8. **Learning design:** maths at stops; Help me and Hear it from the shared pop-up; nothing ranks by maths.

### Days of new play

`NEW_STORMS_A_DAY` in `shared/tornado/config.ts` (1; 2 on a Double Turns Day; no limit with Unlimited today). The first 3 are free (`FREE_STORMS` in `storm/save.ts`), so the Sky Tower is about four school weeks in, then the leftover stars.

**Leaderboard:** best Big Storm, fastest to EF5, things brought down and coins earned, read from the save (`game_measures`: keep `big`, `fast`, `broken`, `earned` in `tornado.save`), besides achievements.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "storms" column, Site Pulse, Unlimited today ("new storms"). **Class quests:** two (sort 680/681).

## Server, data and cost

Migration `*_tornado.sql` (copied from Overdrive Riot's): `tornado_saves`, `tornado_visits` (closed over 60 days deleted), `tornado_enabled`, `teacher_set_tornado`, hub hooks, 9 achievements, the trophy (sort 795). Function `supabase/functions/tornado/` (rules `shared/tornado/server.ts`). A finish counts at most once every 40 seconds. The picture steps down through four quality levels by itself on slow devices; WebGL 2 only.

## Stages

1. The whole game (one PR).

Preview: `PREVIEW=tornado npx vite --config vite.game-preview.config.ts`.
