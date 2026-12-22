# Slime Tamer: plan

**Status: built 22 Dec 2026 NZ, pull request open; not live yet.** Art plan: docs/SLIME-ART-PLAN.md.

## The short version
- Id `slime`. From list 13 of the open source games (James approved it, PR 1598), based on ywchen0711's MIT Slime Tamer (licence in `src/games/slime/tamer/LICENSE`).
- Pupils walk through ten Wobble Gates (33 floors), bump into slimes for quick team battles, make friends with them, raise them and fuse two into a new one. 200 slimes in the Slime Book, all drawn in code.
- Five moments need a right answer from the pupil's own maths focus (way A, the server makes and marks it): Wobble Power, Friend Treat, Rescue, Perfect Fusion, Golden Chest. A wrong answer shows the right one and the game goes on without the reward.
- 2 new floors a day; old floors, battles, friends and fusions are free.
- The teacher sees gate floors finished on the Progress tab and has the usual switch (on to start).

## Changed from the original
- All words are our own, in English, for primary pupils. The 100 scary slimes are now silly-spooky (gory parts and names taken out). Nobody is hurt: slimes get dizzy.
- The save lives with the pupil on the server, not in the browser. No save codes, no inn: coming home rests the team.
- Star Jelly gives coins a use for the whole game. Gates 1 to 4 and 10 are gentler, and a floor gets softer after each time a team is worn out there.

## Days of new play
| What | How many | School days |
|---|---|---|
| Gate floors, 2 new a day | 33 | about 17 |
| Slime Book: friends and fusions | 200 slimes (a pretend keen pupil has 78 when the floors run out) | 15 or more after that |
| Slimes at full stars, Game boards | no end | always |

## Design
1. **Big goal:** mend the Wobble Heart: a shard in each of the first nine gates, then the Wobble Abyss.
2. **Season game?** No.
3. **Play a day:** 2 new floors (4 on a Double Turns Day, no limit on Unlimited today).
4. **Progress bars:** floors in each gate, shards out of 9, Slime Book out of 200, Goals.
5. **Achievements** (ten, and the Wobble Heart Trophy for all 33 floors). They are the `GOALS` list in `src/games/slime/Goals.tsx`, the same as in the migration.
6. **Game boards:** most kinds of slime, strongest slime, battles won, most fusions.
7. **Guide for new players:** four cards read by Bella, then the story, a starter slime and a first floor with a walking tip.

## Balance
`node scripts/slime-playthrough.mjs 12` plays every floor with three pretend pupils, using the game's own rules. 22 Dec 2026:

| Pupil | Worn out in all 33 floors | Slimes found |
|---|---|---|
| Never gets the maths, never fuses | 14.8 times | 32 |
| Half right | 1.9 | 68 |
| Nearly always right | 0.2 | 78 |

Nobody gets stuck. Run it again after changing `rules.js`, `state.js` or `battle-core.js`.

## Server, data and cost
Function `slime` (`shared/slime/server.ts`); tables `slime_saves` and `slime_visits`; migration `20261222155937_slime.sql`. About one request a maths answer, one a floor and one save every 20 seconds or more. The save is under 20,000 letters with 120 slimes.

## Files
- `src/games/slime/tamer/`: the game itself (plain JS and three.js). `node scripts/slime-tamer.mjs` builds it into `public/slime/`; `scripts/slime-tamer.test.ts` fails if that build is old.
- `src/games/slime/`: the hub page around it. The messages between them are listed in `SlimeGame.tsx`.
- `scripts/slime-bot.mjs`: a bot that plays all 33 floors in a real browser.
- Add `?debug` to `/slime/index.html` for `window.GAME`, and `&level=N` to start with N floors done.

## Not checked yet
- Played live by a signed-in pupil, or on a real iPad or Chromebook.
