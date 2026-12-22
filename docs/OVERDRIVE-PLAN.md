# Overdrive Riot (id `overdrive`): plan

**Status (22 Dec 2026 NZ):** live and switched on for every class with paintings and Bella's clips (PR #1642, merged as b5681b0b, publish green; checked on gameshub.nz and in Supabase). Not yet played live by a signed-in pupil, nor on a real iPad or Chromebook.

James, 22 Dec 2026 NZ, approved games list 13 (`docs/handover/open-source-games.md`, "List 13"). Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

Overdrive Riot by 0xInsiderhq, **MIT licence** (copy in `src/games/overdrive/riot/LICENSE` and `public/overdrive/LICENSE.txt`). Everything in it (cars, planets, sounds, songs) is made in code. Credited in How to play.

- **Kept:** the four planets and first tracks, the car models, weapons, combat, effects, and the made-in-the-browser sounds and songs.
- **Ours:** the Riot League, four more tracks, a camera behind the car, steering help, thumb controls, nine driver faces, bosses' tricks, going easier and harder, the garage prices, prizes, Time trial's ghost, all screens and the maths moments.
- **Build:** `src/games/overdrive/riot/` built by `node scripts/overdrive-riot.mjs` into `public/overdrive/`, checked by `scripts/overdrive-riot.test.ts` (nothing online in it). It runs in a full-window iframe; `OverdriveGame.tsx` talks to it by postMessage (`riot/js/hub.js`, message key `overdrive`, save keys `overdrive.*`). `?debug` exposes `window.__or`.

## The short version

- **Riot League:** 20 races in 5 cups (Rookie, Thunder, Meteor, Comet, Galaxy) on 8 tracks, later ones mirrored or at night, a boss with a trick at the end of each cup. The car drives itself; the pupil steers, fires, drops mines and uses nitro. Finish in the top 3 (or beat the boss) to pass. Three stars each: pass, win, a maths gold star.
- **Quick race:** any open track, three levels. **Time trial:** three laps alone in the same car, against your own ghost.
- **Garage:** 30 upgrades bought with prize money. **Cars and paints:** 14 to win with stars.
- A **maths set** (5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Overdrive!** (`power`) | gold button (key Q), once a race | 8 seconds of top speed, full weapons and a shield | nothing |
| **Quick fix!** (`rescue`) | the car is knocked out, once a race | straight back with full armour and a shield | the usual short wait |
| **Double it!** (`star`) | after passing a race (or winning a Quick race) | double prize money, and the gold star | try again after another go |
| **New prize!** (`unlock`) | first pick of a car or paint with enough stars | it's theirs | try again any time |

Everything waits while a question or card is up, and the race eases back in after it.

## Beatable

`node scripts/overdrive-play.mjs` plays the whole league with four pretend pupils (nobody steering, wobbly, steady, sharp), buying upgrades as they go. 22 Dec 2026: steady and sharp pass nearly every race first try (bosses in 1 or 2), a wobbly pupil takes 1 to 2.5 tries at normal races and about 4 to 6 at the last bosses. Rivals ease off after each loss (`easeFor`, `hurtFor`, `toughFor` in `riot/js/setup.js`) and hurry more on a run of wins (`heat` in `riot/js/save.js`). It exits with an error if a race gets too hard. The whole league was also raced through on the real screens inside the hub page, with questions, upgrades and prizes.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** win all five cups, then all 60 stars and every car and paint; the Riot League Trophy.
2. **Season game?** No. 3. **Play a day:** one new race a day (below); replays, Quick race and Time trial never stop. 4. **Progress:** the cups, stars, garage, cars, Goals.
5. **Achievements:** nine, plus the **Riot League Trophy** (a race on 20 different days); see the migration.
6. **Home card:** docs/overdrive-art/config.json. 7. **Guide:** a 4-card welcome read by Bella (Replay in Goals); the first two races say what each button does.
8. **Learning design:** maths at stops; Help me and Hear it from the shared pop-up; nothing ranks by maths.

### Days of new play

`NEW_RACES_A_DAY` in `shared/overdrive/config.ts` (1; 2 on a Double Turns Day; no limit with Unlimited today). The first few races are free (`FREE_RACES` in `riot/js/save.js`), so the last boss is about 3½ school weeks in, then the leftover stars.

**Leaderboard:** best lap, rivals knocked out, prize money and races won, read from the save (`game_measures`), besides achievements.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "races" column, Site Pulse, Unlimited today ("new races"). **Class quests:** two (sort 592/593).

## Server, data and cost

Migration `20261222162644_overdrive.sql` (copied from Hyper Ping Pong's): `overdrive_saves`, `overdrive_visits` (closed over 60 days deleted), `overdrive_enabled`, `teacher_set_overdrive`, hub hooks, 9 achievements, the trophy (sort 746). Function `supabase/functions/overdrive/` (rules `shared/overdrive/server.ts`). A finish counts at most once every 40 seconds. The stash saves at most every 20 s while it changes, after each race and on leaving. The picture steps down through four quality levels by itself on slow devices.

## Stages

1. The whole game (one PR).

Preview: `PREVIEW=overdrive npx vite --config vite.game-preview.config.ts`.
