# Pelico Mania (id `pelico`): plan

**Status (22 Dec 2026 NZ):** built with paintings, its own two music tracks and Bella's clips, and switched on for pupils in one PR (James, 21 Dec 2026: new games on by default, with a 3-week New tag).

James, 22 Dec 2026 NZ, approved games list 14 (`docs/handover/open-source-games.md`, "List 14"). Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

Pelico Mania by Bukati, https://github.com/Bukati/pelico-mania, **MIT licence** (copy in `src/games/pelico/bike/LICENSE` and `public/pelico/LICENSE.txt`). Everything in it is made in code. Credited in How to play.

- **Kept:** the springy bike physics (`bike/phys.ts`), the pelican's drawing (`bike/bird.ts`), two of the six hand-drawn stages (Pelican Pier, Lighthouse Climb) and most stage names.
- **Changed:** two drive keys (brake and turn happen by themselves), one wing button (tap to hop, hold to fly), loops you can ride right round, three helmets instead of an instant wipeout, the sea puts you back, a little steering in the air.
- **Left out:** its Google Fonts link, and any mention of older bike games.
- **Ours:** 54 stages built from pieces that differ in each world, jellyfish, wind and speed strips, Fish Rush, the 12 bikes, ghosts, all screens and sounds, six painted views, two tunes (ACE-Step, `bike/music/MAKING.json`) and the maths moments.
- **Build:** `src/games/pelico/bike/` built by `node scripts/pelico-bike.mjs` into `public/pelico/`, checked by `scripts/pelico-bike.test.ts`. It runs in a full-window iframe; `PelicoGame.tsx` talks to it by postMessage (`bike/hub.ts`, message key `pelico`, save key `pelico.save`). `?debug` exposes `window.__pelico`, with a practice rider that can take the keys.

## The short version

- **A stage:** catch seven golden fish, then ride to the nest. An arrow points at the nearest fish. Sea urchins and landing hard on your head cost a helmet.
- **Buttons:** touch: lean ↺ ↻ under the left thumb, wings, ◀ and ▶ under the right (fingers can slide between them). Computer: arrows, A and D, Space; R goes back to the last safe spot.
- **Six worlds, 56 stages:** Pelican Bay (decks), Red Canyon (urchins), Crystal Reef (loops and speed strips), Windy Fjord (wind), Golden Atoll (jellyfish), Twilight Volcano (everything). The last stage of each is a halfpipe. Three stars each: finish, its goal (time, flips, height, or no crash and no splash), the gold star. The first four are open, then **three new stages a day** (18 school days, about 4 weeks); replays are free.
- **Fish Rush:** a new endless track each time. 25 seconds on the clock, each fish adds less and less, a crash or splash takes 2 seconds off.
- **Help:** running out of helmets on a stage gives one more next time, up to two.
- **Maths moments (way A, ladder questions):** super wings (once a go), two more helmets (once a go; in Fish Rush 10 more seconds), the gold star, each of 11 new bikes. A set is five moments: 2 points and 1 for each right answer.
- **Leaderboard:** furthest Fish Rush, fastest Pelican Pier, flips (`game_measures`), and achievements.
- **Achievements:** 9, and the Golden Fish Trophy (a go on 20 different days). Quests: Pelican Day, Pelican Week.

## Checking the stages

`node scripts/pelico-play.mjs [1-6]` rides every stage with three practice riders (`bike/pilot.ts`: first go, regular, star); `--rush` plays Fish Rush and `--pars` prints the times for `tour.ts`. Run it after changing `stages.ts` or `phys.ts`. On 22 Dec 2026 regular and star riders finished every stage in at least 6 rides out of 10 (most in 10 out of 10), and beginners in at least 5; Fish Rush runs were about 450 to 800 m.

## Files

| What | Where |
|---|---|
| Physics, stages, goals | `bike/phys.ts`, `stages.ts`, `tour.ts`, `save.ts` |
| Drawing | `bike/scene.ts`, `bird.ts` |
| Screens | `bike/main.ts`, `bike.css` |
| Hub page | `src/games/pelico/PelicoGame.tsx`, words in `words.ts` |
| Server | `shared/pelico/`, `supabase/functions/pelico/`, migration `20261222181430_pelico.sql` |
| Art | docs/PELICO-ART-PLAN.md |
