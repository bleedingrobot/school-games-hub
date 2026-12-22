# Pom Patrol (id `pom`): plan

**Status (22 Dec 2026 NZ):** LIVE since 22 Dec 2026 ~10pm NZ (PR #1675), on for every class, with stand-in pictures made from the game's own 3D models (home card, boss and Captain Biscuit faces) and no songs yet. Next: the painted art and three songs (docs/POM-ART-PLAN.md), in a second PR.

James, 22 Dec 2026 NZ, approved this game from games list 17 (`docs/handover/open-source-games.md`). Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

Pom Patrol: Jungle Defense by Mangodude1, **MIT licence** (copy in `src/games/pom/field/LICENSE` and `public/pom/`). Credited in How to play. All its models and sounds are made in code; no outside art.

- **Kept:** the idea, the Poms and what each learns, the cats, the jungle world and models, the biscuit den.
- **Ours:** five places, 20 patrols, four more boss cats and their tricks, the Long Patrol, training, outfits, Cat Book, going easier, all pictures, music, screens and the maths moments. Cats are never hurt: they run home for tea.
- **Build:** `src/games/pom/field/` (plain JS and three) built by `node scripts/pom-field.mjs` into `public/pom/`, checked by `scripts/pom-field.test.ts`. It runs in a full-window iframe; `PomGame.tsx` talks to it by postMessage (`field/js/hub.js`, message key `pom`, save keys `pom.*`). `?debug` exposes `window.__pom`.

## The short version

- **Patrols:** 20 in 5 places (Den Jungle, Golden Woods, Blossom Valley, Snowy Pines, Moonlight Marsh), 5 to 10 rounds each, a boss cat at the end of each place. Six Poms join on the way. Three stars each: win, keep two thirds of the hearts, a maths gold star.
- **Long Patrol:** the cats never stop. How many rounds can you last?
- **Training:** 30 upgrades bought with treats. **Outfits:** 13 hats and scarves to win with stars. **Cat Book:** 11 cats.
- A **maths set** (5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **The Big Howl!** (`power`) | gold button, when enough cats have gone home | every Pom twice as fast, 8 seconds or more | the howl is half full again |
| **Treat time!** (`treat`) | halfway through a patrol | bonus bones | carry on |
| **Save the den!** (`rescue`) | the last heart goes, once a patrol | half the hearts back | the patrol ends as usual |
| **Double it!** (`star`) | after winning a patrol | double treats, and the gold star | try again after another go |
| **New outfit!** (`unlock`) | first pick of one with enough stars | it's theirs | try again any time |

Everything waits while a question or card is up.

## Beatable

`node scripts/pom-play.mjs` plays all the patrols with three pretend pupils (wobbly, steady, sharp), training as they go. 22 Dec 2026: every patrol is won, taking at most about 3.5 tries on average. Each loss makes the patrol easier (`patrolRounds(p, losses)`). It says TOO HARD if one gets too hard, so run it after changing patrols, prices or cats.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** send all five boss cats home, then all 60 stars, every outfit and the whole Cat Book; the Golden Paw Trophy.
2. **Season game?** No. 3. **Play a day:** one new patrol a day (below); replays and the Long Patrol never stop. 4. **Progress:** places, stars, training, outfits, Cat Book, Goals.
5. **Achievements:** ten, plus the **Golden Paw Trophy**; see the migration.
6. **Home card:** docs/pom-art/config.json. 7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), then hints on the first patrol.
8. **Learning design:** maths at stops; Help me and Hear it from the shared pop-up; nothing ranks by maths.

### Days of new play

`NEW_PATROLS_A_DAY` in `shared/pom/config.ts` (1; 2 on a Double Turns Day; no limit with Unlimited today).

| School days | New |
|---|---|
| 1 | patrols 1 to 3, Zoomie and Snowball join |
| 2 to 6 | patrols 4 to 8, Roarsworth and Swipe, Fetch and Baker join |
| 7 to 10 | patrols 9 to 12, Big Paws joins, the Duchess |
| 11 to 18 | patrols 13 to 20, Frostpaw and Midnight |
| after | leftover stars, outfits, training, longer Long Patrols |

**Leaderboard:** longest Long Patrol, most cats in one, cats sent home, quickest first patrol, read from the save (`game_measures`: `long.rounds`, `long.sent`, `sent`, `quick`; keep those names).

**Teacher:** on/off switch (starts on), Maths column line, Progress tab column, Unlimited today ("new patrols").

### Class quests

Two (sort 782/783): **Den Watch** (`pom-daily`, 2 patrols a day) and **Guard the Biscuits** (`pom-total`, 12 patrols in the week). Pictures: docs/pom-quests-art/config.json.

## Server, data and cost

Migration `20261222212300_pom.sql` (copied from Saucer Snatch's): `pom_saves`, `pom_visits`, `pom_enabled`, `teacher_set_pom`, hub hooks, 10 achievements, the trophy (sort 812). Function `supabase/functions/pom/` (rules `shared/pom/server.ts`).

## Stages

1. The whole game (one PR).

Preview: `PREVIEW=pom npx vite --config vite.game-preview.config.ts`.
