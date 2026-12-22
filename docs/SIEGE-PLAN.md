# Snowball Siege (id `siege`): plan

**Status (23 Dec 2026 NZ):** live since 22 Dec 2026 (PR 1668), switched on for pupils (James, 21 Dec 2026: new games on by default, with a 3-week New tag).

James approved it from games list 16 (`docs/handover/open-source-games.md`, "List 16"). Maths is ladder questions on top, never designed into the play (James, 20 Dec 2026).

## Where it comes from (licence)

Snowball Siege by grummpy, https://github.com/grummpy/SnowballSiege, commit `94eb36b0`, **MIT licence** (copy in `src/games/siege/fort/LICENSE` and `public/siege/LICENSE.txt`). Its cover and icon are not used. The two sound makers in `js/core/synth.js` are from Crew by Beniamin Dan (MIT, `LICENSE-synth`). The font Fredoka is SIL OFL 1.1; the theme is ours (ACE-Step).

- **Kept:** four corner forts with walls that crumble, packing a snowball by holding, lobs with a shadow, power-ups, rivals with their own skill, two players on one screen.
- **Ours:** Siege Road (24 battles in four places), snowmen, targets, fish, the flag, four bosses, the Blizzard, touch and mouse aiming, 14 hats and 10 snowballs, the drawing, the menu, the maths moments, painted cards and the theme.
- **Changed rules:** you can hop over your own walls and throw past them; you patch a wall by standing still beside it; a ball lands where you aim; a splatted penguin can't be splatted again straight away; the sun melts every wall after 100 seconds, so no battle drags on.
- **Build:** `node scripts/siege-fort.mjs` builds `src/games/siege/fort/` into `public/siege/`, checked by `scripts/siege-fort.test.ts`. It runs in a full-window iframe; `SiegeGame.tsx` talks to it by postMessage (message key `siege`, save keys `siege.*`). `?debug` exposes `window.__siege`.

## The short version

- **Play:** you're the red penguin. Hold to pack, aim, let go. Knock down every wall of the other forts, or do what the battle asks.
- **Seven kinds of battle:** last fort standing, team up with a buddy, splat snowmen, snowman targets, grab fish, hold the flag, bosses. The Ice Cave is slippery; snow falls from the sky under the Northern Lights.
- **Siege Road:** 24 battles, six in each place, the last of each a boss. The first three are open, then **one new battle a day** (about 21 school days); replays are free. Three stars each: win it, its bonus goal, the gold star. A battle gets a little easier after each loss.
- **Always open:** the Blizzard (waves with no end) and Snow Party (one or two players on one screen, first to two rounds).
- **Maths moments (way A, ladder questions):** `boost` Super snow, a gold button once a go; `rescue` keep going after losing, once a go; `star` the gold star; `look` each new look (it costs fish too); `double` double fish. A set is five moments: 2 points and 1 for each right answer.
- **Leaderboard** (`game_measures`, read from the save key `siege.board`, JSON `{ wave, great, walls }`): longest Blizzard (waves), fastest Great Siege (seconds, lower is better), rival walls knocked down.
- **Achievements:** 9, and the Golden Snowball Trophy (a go on 20 different days).

## Class quests

In the game's own migration, 20261222213020_siege.sql (tested in supabase/tests/database/siege.test.sql). A go is one battle, one Blizzard or one Snow Party; it counts when the server counts its finish (won or not; at most one every 30 seconds).

| Quest | Rule | Amount | Counted from |
|---|---|---|---|
| **Snowball Day** (`siege-daily`) | days | Finish **2 goes**, 5 of 7 days | `siege_saves.finishes` going up |
| **Snowball Week** (`siege-total`) | total | Finish **12 goes** this week | same |

## Checking the battles

`node scripts/siege-play.mjs [goes] [from] [to]` plays every battle with three pretend pupils on the real rules; run it after changing `js/battles.js`, `js/rules.js` or `js/brains.js`. It fails if a learner can't win a battle even after a few losses.

## Files

| What | Where |
|---|---|
| Battles and their numbers | `fort/js/battles.js` |
| Rules (throwing, walls, power-ups, bosses) | `fort/js/rules.js` |
| Rivals and buddies | `fort/js/brains.js` |
| Camera, touch, mouse, keys | `fort/js/stage.js` |
| Drawing | `fort/js/art.js`, `fort/js/looks.js` |
| Menu, cards, maths moments | `fort/js/main.js`, `fort/style.css` |
| Hub page | `src/games/siege/SiegeGame.tsx`, words in `words.ts` |
| Server | `shared/siege/`, `supabase/functions/siege/`, the `_siege.sql` migration |
| Art | docs/SIEGE-ART-PLAN.md |
