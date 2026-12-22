# Bumper Car Battle (id `bumper`)

**Status:** live since 22 Dec 2026 NZ (PR 1664), switched on for every class. From list 16 (James approved it). Based on [Bumper Car Battle](https://github.com/onceworlds-games/bumper-car-battle) by OnceWorlds, MIT (licence in `public/bumper/LICENSE.txt`).

- **Kept:** how the cars drive, boost and bonk, the rubber rim, the shrinking rink, the rivals' thinking, the sparks, BONK stars and splashes, most of the sounds.
- **Ours:** the 8 rinks and their surprises, 6 kinds of battle, 8 bosses, power-ups, garage, drivers, the Bash-a-thon, painted art, music, Bella's voice, the maths. Taken out: online play, the OnceWorlds page hooks and avatars, web fonts (Bungee and Fredoka are kept here, OFL).

## The short version

- **Play:** slide your thumb (or arrow keys) to drive, Boost to ram. Bump rivals into the water; don't fall in.
- **8 rinks of 4 battles, two new battles a day** (16 school days); replays are free. Battles open in order.

| Rink | Surprise | Boss (4th battle) |
|---|---|---|
| 1 Duck Pond | the edge crumbles | Duchess Quack: charges |
| 2 Frosty Rink | slippery ice | Big Brrr: snowballs |
| 3 Pinball Pier | posts that ping you | Captain Boing: shock waves |
| 4 Jelly Bowl | jelly walls with gaps that turn | Wobbles: jumps on you |
| 5 Hot Rock | falling rocks (a red ring warns) | Rumblebelly: rock storms |
| 6 Carousel Park | the floor turns | Merry the Rhino: three charges, helpers |
| 7 Cloud Rink | gusts (arrows warn) | Gusty the Goose: wind |
| 8 Moon Rink | floaty, portals | King Bump: everything |

- **Kinds:** last car rolling, splash so many in time, first to so many stars, wear the crown, Reds v Blues, boss. A boss is too heavy to push until it is dizzy.
- **3 stars each:** win; enough splashes (or time to spare); hardly ever fall in. After a loss it gets a little easier, up to three times.
- **Power-ups:** Big Car, boxing glove, soap, rubber ring, rocket, Brrr.
- **Coins** buy five steps each of engine, bumper, weight, tyres and booster. **10 drivers**, each with a small extra.
- **Bash-a-thon** (after battle 3): rivals never stop, the rink changes every 12 splashes.

## Maths (way A, ladder questions)

A set is five moments: 2 points and 1 for each right answer.

| Moment | When | A right answer |
|---|---|---|
| `super` Super Bumper! | once a battle | giant with rockets for 10 seconds |
| `rescue` Rubber ring! | after losing, once a battle | back on the rink |
| `lucky` Lucky start! | before a battle | start with a power-up |
| `car` New driver! | each of 9 drivers | unlocks it |
| `prize` Double coins! | after a win | doubles the coins |

## Leaderboard, achievements, trophy

- **Leaderboard** (`game_measures`, read from the save key `bumper.save`: keep the names `bestBash`, `longest`, `splashes`, `times.4`): best Bash-a-thon (splashes), longest Bash-a-thon, cars splashed, fastest Duchess Quack.
- **Achievements:** 10, and the Golden Bumper Trophy for all 32 battles.

## Class quests

In the game's own migration, 20261222205750_bumper.sql (tested in supabase/tests/database/bumper.test.sql). A win counts when the server counts it (replays too; at most one every 10 seconds).

| Quest | Rule | Amount | Counted from |
|---|---|---|---|
| **Bumper Day** (`bumper-daily`) | days | Win **2 battles**, 5 of 7 days | `bumper_saves.finishes` going up |
| **Bumper Week** (`bumper-total`) | total | Win **12 battles** this week | same |

## Checking the battles

`node scripts/bumper-play.mjs [tries] [new|steady] [from-to]` plays every battle with two pretend pupils on the game's real rules; run it after changing `data.js`, `sim.js`, `bots.js` or `engine.js` (split it into parts side by side). TOO HARD means more goes than a child should need. `?debug` on the page gives `window.__bumper`.

## Files

| What | Where |
|---|---|
| Battles, bosses, drivers, prices | `public/bumper/js/data.js` |
| Driving and bumping / rivals / battle rules | `sim.js` / `bots.js` / `engine.js` |
| Drawing, sparks, sound | `draw.js`, `fx.js`, `sound.js` |
| Screens, cards, controls | `app.js`, `style.css` |
| Hub page | `src/games/bumper/BumperGame.tsx`, words in `words.ts` |
| Server | `shared/bumper/`, `supabase/functions/bumper/`, the `_bumper.sql` migration |
| Art and music | docs/BUMPER-ART-PLAN.md |

## Next part, if wanted

A two-player battle on the hub's live match rooms (list 18), more rinks, or painted car skins.
