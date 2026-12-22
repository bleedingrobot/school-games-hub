# Toybox Crew (id `toybox`): plan

**Status:** live since 22 Dec 2026 NZ (PR #1658), switched on for every class with a 3-week New tag. Not yet tried on a real iPad or Chromebook, nor by a signed-in pupil.

James approved it from games list 15 (`docs/handover/open-source-games.md`, "List 15"). Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

Crew by Beniamin Dan, https://github.com/BeniaminDan/toybox-crew, commit `78846dda`, **MIT licence** (copy in `src/games/toybox/site/LICENSE` and `public/toybox/LICENSE.txt`). The font Fredoka is SIL OFL 1.1; sounds are made in code; the theme is ours (ACE-Step).

- **Kept:** the renderer and block physics, the builders who carry, stack, chat, drink tea and get cross, the lorry, dragging and throwing things.
- **Ours:** the Job Board (24 jobs in four places), Sky High, the seagulls, iron ball, crane, skip and photo mats, the toy table, sky island and moon, 14 hats and 10 block paints, the menu, the maths moments, painted cards and the theme.
- **Build:** `node scripts/toybox-site.mjs` builds `src/games/toybox/site/` into `public/toybox/`, checked by `scripts/toybox-site.test.ts`. It runs in a full-window iframe; `ToyboxGame.tsx` talks to it by postMessage (message key `toybox`, save keys `toybox.*`). `?debug` exposes `window.__toybox`.

## The short version

- **Play:** you're the giant hand. Drag blocks to the glowing places before the clock runs out, while the crew build beside you.
- **Seven kinds of job:** build, smash (pull the iron ball back and let go), skip and sort (drag or throw), dominoes (stand them up, then push), crane (tap to drop a slab), gulls (tap them before they steal), photo (put builders on their mats).
- **Job Board:** 24 jobs, six in each place. The first three are open, then **one new job a day** (about 21 school days); replays are free. Three stars each: finish it, its bonus goal, the gold star. A job gets a little easier after each miss.
- **Always open:** Sky High (the crane with no end) and Free Play (all four places).
- **Maths moments (way A, ladder questions):** `boost` Power tea, a gold button once a go; `rescue` keep going after losing, once a go; `star` the gold star; `look` each new look (it costs bolts too); `double` double bolts. A set is five moments: 2 points and 1 for each right answer.
- **Leaderboard** (`game_measures`, read from the save key `toybox.board`, JSON `{ high, castle, laid }`): tallest Sky High tower, fastest castle (seconds, lower is better), blocks laid.
- **Achievements:** 9, and the Golden Hard Hat Trophy (a go on 20 different days).

## Class quests

In the game's own migration, 20261222203628_toybox.sql (tested in supabase/tests/database/toybox.test.sql). A go is one job, one Sky High or a good while in Free Play; it counts when the server counts its finish (won or not; at most one every 30 seconds).

| Quest | Rule | Amount | Counted from |
|---|---|---|---|
| **Toybox Day** (`toybox-daily`) | days | Finish **2 goes**, 5 of 7 days | `toybox_saves.finishes` going up |
| **Toybox Week** (`toybox-total`) | total | Finish **12 goes** this week | same |

## Checking the jobs

`node scripts/toybox-play.mjs [goes] [from] [to]` plays every job with three pretend pupils on the real rules; run it after changing `js/jobs.js`, `js/runs/` or `js/crew/`. The whole board takes several minutes, so run it in parts side by side.

## Files

| What | Where |
|---|---|
| Jobs and their numbers | `site/js/jobs.js` |
| How each kind plays | `site/js/runs/` |
| Engine (physics, builders, drawing) | `site/js/crew/` |
| Camera, touch, labels | `site/js/stage.js` |
| Menu, cards, looks | `site/js/main.js`, `site/js/looks.js`, `site/style.css` |
| Hub page | `src/games/toybox/ToyboxGame.tsx`, words in `words.ts` |
| Server | `shared/toybox/`, `supabase/functions/toybox/`, the `_toybox.sql` migration |
| Art | docs/TOYBOX-ART-PLAN.md |
