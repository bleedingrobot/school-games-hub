# Menagerie: plan

**Status: LIVE for pupils (20 Dec 2026).** (Update this line after every merge.)

## The short version
- From Fidget Robot's MIT [Menagerie](https://github.com/fidgetbot/menagerie): a 3D animal in a soap bubble; drag to turn it, tap the bubble to pop it, and it drops onto the tower. Each animal that stays scores one; one touching the ground ends the run.
- Picked for fun and variety (List 4, docs/handover/open-source-games.md): the hub had no stacking game. James, 20 Dec 2026: "build them all".
- Maths is the pupil's own ladder questions on top (way A, like Snack Hole's questions-grant-upgrades), never in the stacking: a **rescue** when the tower falls (up to 2 a run), a **glue pot** every 5 animals that holds the tower still, and **swap** the waiting animal. A wrong answer shows the right one.
- A **zoo crate** is 5 maths moments: 2 points plus 1 for each right answer.
- The original's Stable Audio sound effects are replaced with sounds made in the browser (src/games/menagerie/stack/sounds.ts).
- Teachers: on/off switch, a Maths column line, "zoo crates" on the Progress tab. No daily limit, nobody ranked.

## Design (docs/game-guide/1-design.md)
1. **Big goal:** the tallest tower (best kept on the server, for the tower achievements only).
2. **Season game?** No.
3. **Play a day:** no limit (runs are short and there is nothing to grind).
4. **Progress bars:** zoo crate dots; glue pot count (n/5); rescues left.
5. **Achievements:**

   | Name | For (pupil words) | Measure | Number |
   |---|---|---|---|
   | First Zoo Crate | Finish your first zoo crate | menagerie_visits | 1 |
   | Saved! | Rescue a falling tower | menagerie_rescue_maths_right | 1 |
   | Sticky Tower | Glue your tower | menagerie_glue_maths_right | 1 |
   | Picky Keeper | Swap 10 animals | menagerie_swap_maths_right | 10 |
   | Tower of Ten / Sky Zoo / Cloud Scraper | Stack a tower of 10 / 20 / 30 | menagerie_best | 10 / 20 / 30 |
   | Busy Keeper | Finish 25 zoo crates | menagerie_visits | 25 |
   | Daily Keeper | A zoo crate on 10 different days | menagerie_days | 10 |
   | **Menagerie Cup** (trophy, bronze/silver/gold art) | A zoo crate on 20 different days | days | 20 |

   The tallest tower is a number from the browser (capped at 200); it decides only these achievements, never points or a ranking (like Snack Hole's tier).
6. **Home card:** a wobbly tower of glazed toy animals with a toucan in a bubble on top (docs/menagerie-art/config.json).
7. **Guide for new players:** four welcome cards read by Bella (turn, pop, maths helpers), How to play with Hear it, Goals list.

## Server, data and cost
Function `menagerie` (shared/menagerie/server.ts: load, start, answer, run). Tables `menagerie_saves` (tallies), `menagerie_visits` (crates). About 7 requests per crate plus one per run; 40 a minute per pupil at most.

## Stages
| Stage | What | Live? |
|---|---|---|
| 1 | Game, server, migration, teacher parts, quests, trophy, voice, stand-in art (behind the code switch) | |
| 2 | Switch on (code switch, registry), Pulse | |
| 3 | Paint the home card, Menagerie Cup x3 and two quest pictures | |

**Runs a day** (James, 21 Dec 2026): a pupil can start `RUNS_A_DAY` (10) runs each NZ day, so the game lasts weeks; the tower starts one run and Play again starts the next; MenagerieGame.tsx counts them in this browser's localStorage (`menagerie-day:<pupil id> {date, n, open}`), because the game has no stash on the server. The server's `load` sends `turns` (10, 20 on a Double Turns Day, null on Unlimited today, from `settings_of` via `turnDay`) and `today`. `menagerie` is in `UNLIMITED_GAMES`, `teacher_set_unlimited_today()` and `century_turns_games()` (migration `20261221…` from the shared Daily turns commit). When none are left the game shows "🌙 That's 10 runs today! Come back tomorrow" (MenagerieGame.tsx).
