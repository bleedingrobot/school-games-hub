# Magic Star Adventure (id `magicstar`): plan

**Status (22 Dec 2026 NZ):** built with paintings and switched on for pupils in one PR (James, 21 Dec 2026: new games go live switched on for every class, with a 3-week New tag).

James approved games list 11 on 22 Dec 2026 NZ ("Yup do all 5"; `docs/handover/open-source-games.md`, "List 11", game 5). Maths is ladder questions on top, never designed into the jumping (James 20 Dec 2026).

## Where it comes from (licence)

Magic Star Adventure by Ambuj Sharma, https://github.com/ambuj90/magic-star-adventure-threejs, **MIT licence** (copy in `vendor/magic-star/LICENSE` and `public/magicstar/LICENSE.txt`). Plain JavaScript and three.js (MIT, from the hub's own `node_modules`); the worlds, heroes and sounds are all made in code, with no pictures, network calls or tracking. The Fredoka font (SIL Open Font License) is bundled in `vendor/magic-star/src/fonts/` instead of the `@fontsource` package. Credited on the home screen and in How to play.

- **Build:** `vendor/magic-star/` is the original `src/` and `index.html` (docs, screenshots, tests and the deploy workflow left out; README lists every change, each marked `Games Hub`), built by `node scripts/magicstar-world.mjs` into `public/magicstar/`, checked by `scripts/magicstar-world.test.ts` (which also checks every jump in every world can be made, with the original's `scripts/validate-levels.mjs`). It runs in a full-window iframe; `src/games/magicstar/MagicStarGame.tsx` talks to it by postMessage (`vendor/magic-star/src/hub.js`, message key `magicstar`, save key `magicstar.save.v1`). Copied from Kaiju Dokan.
- **Changed:** 4 more heroes made from shapes (Kiwi, Penguin, Cat, Dino: 8 in all, Explorer free), 5 more worlds (Kiwi Bush, Snowy Peaks, Coral Reef, Toffee Canyon, Moon Palace: 10 in all, each a little longer), Hub and Goals buttons on the home screen, Star power! and Extra heart! gold buttons, a Level bonus before the results, Reset Progress hidden in the hub (the save is the pupil's).

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Star power!** (`power`) | gold button 6 s into a world (key 1), once a world | every power-up (super jump, speed, shield, magnet) for 12 s | nothing |
| **Extra heart!** (`heal`) | gold button once a heart is lost (key 2), once a world | +1 heart | nothing |
| **Level bonus!** (`bonus`) | when a world is finished, before the results | +20% on the score (and the best) | the score as it was |
| **New hero!** (`hero`) | each of 7 locked heroes on the hero screen | hero unlocked and picked | stays locked |

A maths set is 5 moments: 2 points + 1 per right answer, inside 40 a day.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** all 20 worlds with 3 stars, every hero; achievements and the Golden Star Trophy.
2. **Season game?** No. 3. **Play a day:** no limit. 4. **Progress:** the original's star ratings, best scores and unlocked worlds; five dots for the maths set.
5. **Achievements (9):** First Set, Star Power (5), Extra Heart (1), New Friends (3 heroes), Bonus Star (10 level bonuses), Star Days (10 days), Hero Team (all 7 heroes), Superstar (25 star powers), Star Champion (25 sets). Trophy **Golden Star Trophy**: a set on 20 different days (sort 660).
6. **Home card:** a little explorer hopping between floating grassy islands toward a giant golden star (docs/magicstar-art/config.json).
7. **Guide:** a 4-card welcome read by Bella (Replay in Goals), plus the original's How to Play.
8. **Learning design:** the level waits while a question is up; Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "sets" column, Site Pulse "maths sets". **Class quests:** Star Day (1 set on 5 of 7 days), Star Week (5 sets), sorts 520/521. Card: order 660, `easy-maths`, `action`. New tag from 22 Dec 2026 (`src/data/newGames.ts`).

## Server, data and cost

Migration `20261222062313_magicstar.sql` (copied from Kaiju Dokan's): `magicstar_saves` (`stash` = `{ text }`: the game's `magicstar.*` key; + tallies power/heal/hero/bonus/visits/days), `magicstar_visits` (closed over 60 days deleted), `magicstar_enabled`, `teacher_set_magicstar`, hub hooks, 9 achievements, the trophy, Progress tab block, class quests. Function `supabase/functions/magicstar/` (rules `shared/magicstar/server.ts`). The stash saves at most every 20 s while it changes and on leaving.

## Stages

1. Port the game, 4 heroes, 5 worlds, hub screen, maths moments, server, migration, tests, paintings, switched on (one PR)
2. Later (James 22 Dec: "add more worlds over time"): more worlds are one line each in `vendor/magic-star/src/game/levels.js` (a theme + a spec); rebuild and run the world test.

**Worlds 11-20** (23 Dec 2026): Jandal Beach to Rainbow Kingdom, the five decoration sets in new colours, longer each time with three flags. A pupil who finished world 10 has world 11 open. The world list scrolls.

Preview: `PREVIEW=magicstar npx vite --config vite.game-preview.config.ts`.
