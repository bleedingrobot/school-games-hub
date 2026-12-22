# Extreme Ski Jumping (id `skijump`): plan

**Status (22 Dec 2026 NZ):** built with paintings, its own theme music and Bella's clips, and switched on for pupils in one PR (James, 21 Dec 2026: new games on by default, with a 3-week New tag).

James, 22 Dec 2026 NZ, approved games list 13 (`docs/handover/open-source-games.md`, "List 13"). Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

Extreme Ski Jumping by djancz, https://github.com/djancz/extreme-ski-jumping, **MIT licence** (copy in `src/games/skijump/hill/LICENSE` and `public/skijump/LICENSE.txt`). Everything in it is made in code. Credited in How to play.

- **Kept:** the flight physics (`hill/phys/`: lift, drag, wind, take-off timing, landing) and how a hill is built from its numbers.
- **Changed in the physics:** one difficulty; the steady tilt drifts about (`drift`); landing is one well-timed tap; the clock runs faster on the giant hills (`warp`, easing in over the first seconds).
- **Left out:** online play and its server, real hill names, judges' style marks.
- **Ours:** the tour of 20 hills, five places, five rivals, Endless Hills, ghosts, replays, 12 pairs of skis, all drawing, sounds and screens, five painted views, theme music (ACE-Step, `hill/music/MAKING.json`) and the maths moments.
- **Build:** `src/games/skijump/hill/` built by `node scripts/skijump-hill.mjs` into `public/skijump/`, checked by `scripts/skijump-hill.test.ts`. It runs in a full-window iframe; `SkiJumpGame.tsx` talks to it by postMessage (`hill/hub.ts`, message key `skijump`, save key `skijump.save`). `?debug` exposes `window.__skijump`.

## The short version

- **A jump:** hold the big button (or the mouse, or Space) down the ramp, let go in the gold at the edge, keep the skis in the green by sliding a finger (mouse height, or up and down keys), tap LAND when the ring closes.
- **A go:** three jumps on one hill. The best counts: land past the gold line. The fourth hill in each place is a cup: three jumps added up (a fall counts half) against five rivals, top three go through.
- **Tour:** 20 hills, 20 m to 5 km: Sheep Hills, Pine Valley, Neon City, Monster Mountain, Space Slope. Three stars each: clear it, its goal, the gold star. The first three hills are open, then **one new hill a day** (about 17 school days, 3 to 4 weeks); replays are free.
- **Endless Hills:** from 30 m, each 15% longer, three misses and it is over.
- **Help:** each go that misses gives a bit more wind (up to 10 goes) and easier rivals.
- **Maths moments (way A, ladder questions):** rocket wax (once a go), save the landing (once a go; in Endless Hills one more chance), the gold star, each of 11 new pairs of skis. A set is five moments: 2 points and 1 for each right answer.
- **Leaderboard:** longest jump, Endless Hills, perfect landings (`game_measures`), and achievements.
- **Achievements:** 9, and the Golden Skis Trophy (a go on 20 different days). Quests: Ski Jump Day, Ski Jump Week.

## Checking the hills

`node scripts/skijump-play.mjs [1-5]` plays every hill with four pretend pupils (`hill/pilots.ts`: first go, regular, star, and one who never tilts); run it after changing `tour.ts`, `go.ts` or the physics. On 22 Dec 2026 a regular pupil passed each hill in 1 to 2.2 goes, a beginner in 2 to 13, and a star every time.

## Files

| What | Where |
|---|---|
| Hills and rules | `hill/tour.ts`, `go.ts`, `save.ts`, `jump.ts` |
| Drawing | `hill/stage.ts` (cameras, hands), `world.ts`, `skier.ts`, `skis.ts` |
| Screens | `hill/main.ts`, `hill.css` |
| Hub page | `src/games/skijump/SkiJumpGame.tsx`, words in `words.ts` |
| Server | `shared/skijump/`, `supabase/functions/skijump/`, migration `20261222172359_skijump.sql` |
| Art | docs/SKIJUMP-ART-PLAN.md |
