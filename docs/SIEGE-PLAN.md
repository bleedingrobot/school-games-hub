# Snowball Siege (id `siege`): plan

**Status (22 Dec 2026 NZ):** built in one PR, switched on for pupils when it merges (James, 21 Dec 2026: new games on by default, with a 3-week New tag).

James approved it from games list 15 (`docs/handover/open-source-games.md`, "List 15"). Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

Crew by Beniamin Dan, https://github.com/BeniaminDan/siege-crew, commit `78846dda`, **MIT licence** (copy in `src/games/siege/fort/LICENSE` and `public/siege/LICENSE.txt`). The font Fredoka is SIL OFL 1.1; sounds are made in code; the theme is ours (ACE-Step).

- **Kept:** the renderer and block physics, the builders who carry, stack, chat, drink tea and get cross, the lorry, dragging and throwing things.
- **Ours:** the Siege Road (24 jobs in four places), Sky High, the seagulls, iron ball, crane, skip and photo mats, the toy table, sky island and moon, 14 hats and 10 block paints, the menu, the maths moments, painted cards and the theme.
- **Build:** `node scripts/siege-fort.mjs` builds `src/games/siege/fort/` into `public/siege/`, checked by `scripts/siege-fort.test.ts`. It runs in a full-window iframe; `SiegeGame.tsx` talks to it by postMessage (message key `siege`, save keys `siege.*`). `?debug` exposes `window.__siege`.

## The short version

- **Play:** you're the giant hand. Drag blocks to the glowing places before the clock runs out, while the crew build beside you.
- **Seven kinds of job:** build, smash (pull the iron ball back and let go), skip and sort (drag or throw), dominoes (stand them up, then push), crane (tap to drop a slab), gulls (tap them before they steal), photo (put builders on their mats).
- **Siege Road:** 24 jobs, six in each place. The first three are open, then **one new job a day** (about 21 school days); replays are free. Three stars each: finish it, its bonus goal, the gold star. A job gets a little easier after each miss.
- **Always open:** Sky High (the crane with no end) and Free Play (all four places).
- **Maths moments (way A, ladder questions):** `boost` Super snow, a gold button once a go; `rescue` keep going after losing, once a go; `star` the gold star; `look` each new look (it costs fish too); `double` double fish. A set is five moments: 2 points and 1 for each right answer.
- **Leaderboard** (`game_measures`, read from the save key `siege.board`, JSON `{ high, castle, laid }`): tallest Sky High tower, fastest castle (seconds, lower is better), blocks laid.
- **Achievements:** 9, and the Golden Hard Hat Trophy (a go on 20 different days).

## Class quests

In the game's own migration, 20261222204620_siege.sql (tested in supabase/tests/database/siege.test.sql). A go is one job, one Sky High or a good while in Free Play; it counts when the server counts its finish (won or not; at most one every 30 seconds).

| Quest | Rule | Amount | Counted from |
|---|---|---|---|
| **Siege Day** (`siege-daily`) | days | Finish **2 goes**, 5 of 7 days | `siege_saves.finishes` going up |
| **Siege Week** (`siege-total`) | total | Finish **12 goes** this week | same |

## Checking the jobs

`node scripts/siege-play.mjs [goes] [from] [to]` plays every job with three pretend pupils on the real rules; run it after changing `js/jobs.js`, `js/runs/` or `js/crew/`. The whole board takes several minutes, so run it in parts side by side.

## Files

| What | Where |
|---|---|
| Jobs and their numbers | `fort/js/jobs.js` |
| How each kind plays | `fort/js/runs/` |
| Engine (physics, builders, drawing) | `fort/js/crew/` |
| Camera, touch, labels | `fort/js/stage.js` |
| Menu, cards, looks | `fort/js/main.js`, `fort/js/looks.js`, `fort/style.css` |
| Hub page | `src/games/siege/SiegeGame.tsx`, words in `words.ts` |
| Server | `shared/siege/`, `supabase/functions/siege/`, the `_siege.sql` migration |
| Art | docs/SIEGE-ART-PLAN.md |
