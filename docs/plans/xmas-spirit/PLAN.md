# Christmas Spirit: whole-school December quest

**Status:** built 4 Dec 2026 NZ (migration `20261204071553_xmas_spirit.sql`). Off until a school admin starts it on
Admin → School quests (James, 4 Dec 2026: only admins start whole-school quests). Runs until 31 December 2026 NZ.

James (4 Dec 2026 NZ): a Christmas spirit whole-school quest, easy challenges in 10 games for Years 4–6, rewards Christmas
themed and over the top, runs for December.

## Who

Pupils whose year (`year_level_of`) is 4, 5 or 6, and teachers (they can play along). Hidden accounts are left out.

## The 10 challenges (one December total each, any days)

Picked from the 10 most-played solo games for Years 4–6 over the 2 weeks before (live data, 4 Dec), each with a class
quest measure already counted by a watcher on the game's own table. Sized at about one short sitting.

| Game | Challenge | Measure |
|---|---|---|
| Toon Flap | Fly 5 runs | `toonflap_runs` |
| Goblin Storm | Finish 3 runs | `goblinstorm_runs` |
| Archery Challenge | Finish 2 bot fights | `archery_fights` |
| Diamond Drop | Play 3 levels | `diamond_levels` |
| Neon Jump | Finish 2 levels | `neonjump_finishes` |
| Marble Rush | Roll 3 runs | `marble_runs` |
| Potion Shop | Get 20 right answers | `potion_answers` |
| Dragon Maths | Fight 2 arena fights | `lord_arena` |
| Sky Isles | Start 2 races | `isles_races` |
| Smash Quest | Finish 1 adventure | `bonkers_adventures` |

The list is `shared/xmas/challenges.ts` and `public.xmas_challenges` (a test checks they match).

## How it counts

`quest_add()` (the one way the class-quest watchers count) now also keeps a December tally for a Christmas player while
Christmas Spirit runs at their school (`xmas_runs`, started/stopped by a school admin). `xmas_check()` writes `xmas_wins`
when the December total reaches the amount, then `xmas_awards()` gives the rewards. A Christmas error is only a warning:
it never stops a save or a class quest. Goes before the start only count if a class quest was keeping that tally.

## Rewards (over the top)

| Done | Reward |
|---|---|
| each | a painted game bauble lights up on your card |
| 1 | title Santa's Little Helper |
| 3 | Candy Cane frame + bronze Christmas Spirit trophy |
| 5 | snow falls on your home page + title Snow Wizard |
| 6 | silver trophy |
| 7 | Christmas Lights frame |
| 8 | title Reindeer Rider |
| 10 | Christmas Legend: gold title, Golden Star frame, gold trophy, Santa's sleigh fly-past and Bella fanfare |

Titles are special titles; frames are `XMAS_FRAMES` (`xmas_frame_ids()`); the trophy is `xmas-spirit` (steps).

## School Spirit meter

Every challenge anyone at the school finishes adds 1. Milestones 25, 75, 150, 250, 400, 600 light the tree from the
bottom up (Baubles, Tinsel, Fairy lights, Presents, Snow, the star).

## Screens

- Home page card (`src/xmas/XmasSpirit.tsx`): banner, school tree + meter, my 10 baubles with Play links, rewards ladder,
  snow, celebration on a new win (remembered in the browser).
- Teacher Quests tab: class table, a ✓ or count per challenge.
- Admin → School quests: start / stop, school totals.
- Art: `docs/xmas-art/config.json` (banner, tree, sleigh, 10 baubles, 3 frames, trophy in 3 metals). Bella clips in
  `public/voice/xmas/`.
- The season strips are not on the home page any more (James, 25 Nov), so it isn't on a season timeline.
