# Boundshot (id `boundshot`): plan

**Status (22 Dec 2026 NZ):** built in one PR, switched on for pupils when it merges, with a 3-week New tag. Order 833, quest sorts 833 and 834.

James, 22 Dec 2026 NZ, approved games list 18 (`docs/handover/open-source-games.md`, "List 18"): live games for two, each on their own device so each answers their own ladder questions. Maths is ladder questions on top, never designed into the play.

## Where it comes from (licence)

[Boundshot](https://github.com/jgarrison929/boundshot-public) by Joshua Garrison, **MIT** (copy in `src/games/boundshot/LICENSE.txt`).

- **Kept:** round-headed tanks lobbing shots over hills in the wind, the hold-for-power bar with a mark at the last shot, three shots for each tank, booms that dig the hills, balls that bump in the sky, five kinds of place.
- **Ours:** both players aim at once (the original took turns), rolling, power from right answers, the Boom Road, Hill King, paints, the moon, all the drawing, the match on our own rooms.
- **Left out:** the original's server, names typed by players, its music and pictures.

## The short version

- **A volley:** both aim at the same moment (25 seconds, 8 once one pupil is ready), then both shots fly together. Drag to aim, hold FIRE and let go, roll a little way. A shot can be changed until both are ready.
- **Maths:** two ladder questions each at the start and after every 3 volleys (the shared break, 30 seconds). The first right answer gives 2 power, both give 3 (most kept: 5). A trick shot costs 1, a haymaker 3, a patch 1. Power comes from nothing else. A friend sees how many you have done, never how you did.
- **Rounds always end:** from volley 7 the booms grow, volley 14 is the last. About 90 seconds and 7 volleys.
- **Boom Road:** 24 battles in 6 places, a boss every fourth. Three open at the start, then one new one a day (Unlimited today and Double Turns Days lift it): 21 days of new play. Stars: win, keep half your health, win by its volley. Each loss in a row makes the rival 10% easier, up to 5 times.
- **Hill King** (after 3 wins, always open): one rival after another; a win mends 30%.
- **Friends:** the shared rooms ([12-two-player-live.md](game-guide/12-two-player-live.md)); the computer plays for someone whose wifi drops.
- **Tanks and paint:** 6 tanks by battles won (0, 0, 2, 4, 8, 12), 8 paints by stars. Tanks differ in kind, not in strength (each wins 40 to 55% in the sim).
- **Leaderboard:** wins against friends, Hill King, biggest shot, Boom Road stars.
- **Achievements:** 10, and the Golden Boom Trophy (a battle on 20 different days). Quests: Boom Day, Boom Week.

## Checking the numbers

`node scripts/boundshot-sim.mjs 100` plays friends' rounds, the Boom Road with three strengths of pretend pupil, and Hill King. Run it after changing `shared/boundshot/config.ts`.

## Files

| What | Where |
|---|---|
| Rules | `shared/boundshot/` (its README) |
| Screens | `src/games/boundshot/`: `BoundshotGame` (menu, save), `Battle` (a match), `scene.ts` (the picture), `draw.ts`, `sounds.ts` |
| Database | the `_boundshot.sql` migration, `supabase/tests/database/boundshot.test.sql` |
| Preview | `PREVIEW=boundshot npx vite --config vite.game-preview.config.ts` (`?stars=9`, `?debug`, `?match=1&seat=0`) |
| Art | [BOUNDSHOT-ART-PLAN.md](BOUNDSHOT-ART-PLAN.md) |

## Next, if pupils like it

Its own music track; a daily special battle (big wind, tiny tanks); teams of two.
