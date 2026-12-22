# Weekly class quests

**Status:** stage 1 live 18 Nov 2026 (PR #551, migration `20261118000100_class_quests.sql`): Star Trader, Dragon Maths and Clan Quest "all your turns" quests, with the class teacher playing along. Stage 2 (two quests for every complex and easy maths game, 27 new) built 18 Nov 2026 on branch `claude/quest-stage2`, migration `20261118003100_class_quests_more.sql`. Tallies are only kept for players whose class has a quest running that counts them.

James (18 Nov 2026): a teacher sets a weekly class quest; pupils must play a game properly on 5 days out of 7. A quest tracker
bar on the home page when the class has one. Teachers track every pupil. Achievements for 1, 5, 10, 15 and 20 quests done.
More quest kinds will follow, so a quest kind is one entry in one list.

## James's answers (question card, 18 Nov 2026)

| Question | Answer |
|---|---|
| How a quest week runs | **One-off week.** The teacher starts a quest; it runs 7 days (the day it starts is day 1), then ends. The teacher starts the next one. |
| Days needed | **Always 5** out of the 7. |
| Rewards | **Achievements** at 1, 5, 10, 15, 20 quests done (all kinds together) **+ painted "Questing Hero" trophy**: bronze at 5, silver at 10, gold at 20. |
| What pupils see of classmates | **Own bar + class count** ("9 heroes finished"), no names. |
| The teacher | **Can play along and finish it too** (James, same day): their days count, the bar shows on their home page, they get the achievements and trophy, and they have their own row (marked teacher) in the class table. |

## The first three quests

A **quest day** is a New Zealand day on which the pupil used up all of that game's daily turns (whatever the teacher set as turns a day).

| Kind | Game | A day counts when | Bar words |
|---|---|---|---|
| `trader` | Star Trader | jumps left reaches 0 | "Use all your jumps" |
| `lord` | Dragon Maths | forest fights left reaches 0 | "Use all your forest fights" |
| `clans` | Clan Quest | mine fights left reaches 0 | "Use all your mine fights" |

The list lives in `shared/quests/kinds.ts` (name, game, words, art, the "left today" number from the home page's moves).
A new kind later = a list entry + a watcher on that game's table + a painting.

## How it counts (all on the server)

- **`quest_days`** (player, kind, NZ date). Written only by small watchers (triggers) on each game's own table
  (`trader_games`, `lord_heroes`, `clans`) when the turns-left number drops to 0 in a save. The games' own code is not
  changed, and a watcher error never loses a save (same pattern as the trophy watchers, `20261112001700`). Days are kept
  whether or not a quest is running, so a day earlier on the day a quest starts still counts.
  - Turns left drops to 0 = old value above 0 (or a new game day) and new value 0. Opening the game next morning before the
    day rolls over can't count.
  - Teacher's "unlimited turns today": the count still reaches 0 on the normal last turn, so the day counts once.
- **`class_quests`**: id, class, kind, `starts_on`, `ends_on` (= starts_on + 6), started by, stopped at. One running quest per
  class. Started and stopped only through `teacher_start_class_quest` / `teacher_stop_class_quest` (teacher of that class).
- **`quest_wins`** (quest, player): written by the `quest_days` watcher the moment a pupil in that class has 5 quest days inside
  the quest's dates. Then: `game_progress_changed(player, 'quests')` (achievements), and the trophy step if it is 5, 10 or 20.
- **Hub hooks** (`hub_games` row `quests`, no switch, `keep_achievements` true): measure `quests_done`; achievements
  First Quest (1), Quest Seeker (5), Quest Knight (10), Quest Champion (15), Quest Legend (20). Trophy `quest-hero`,
  repeat `steps` (step 1 = bronze at 5, 2 = silver at 10, 3 = gold at 20).
- Quest wins stay through a New Season (they are a record of weeks played, not points).
- No points (James chose achievements + trophy).

## Pupil home page: the quest bar

Shown under the welcome strip while the class has a quest running, and for 2 days after it ends ("Quest over").
`my_class_quest()` answers: the quest (kind, dates), my 7 days (done / missed / today / still to come), whether I've won,
how many classmates have won (a number only), and my quests done in total.

- The quest's **painting fills the bar**, title in a slim strip on top ("Weekly quest · Star Trader: Every Jump").
- **Seven day-stones** across the painting. A done day is lit (gold flame for Dragon, star burst for Trader, torch for Clans);
  today's stone pulses; missed days are dark; days to come are faint. `3 of 5 days · 4 days left`.
- Today line: "6 jumps left today" (from the moves the home page already reads) and a **Play** button to the game.
  When today is done: "Today done! ✓".
- Small chip: "🏅 9 heroes finished" (class count, no names).
- **Quest won:** the stones flare one by one, a gold banner "Quest complete!" sweeps in with confetti, and the trophy rises if
  this win reached a new metal. Shown once per quest (remembered in the browser; nothing depends on it).
- A day ticks over to lit the next time the home page opens after the last turn.

## Teacher: new "Quests" tab

- **Start a quest:** three painted cards (one per kind). Greyed out with a note if that game is switched off for the class.
  Pick one → "Start this week's quest" → runs today plus 6 days.
- **Running quest:** title, dates, "11 of 26 finished", and a table: pupil, seven dots (done / missed / today / to come),
  days out of 5, ✓ finished, quests done in total. Sorted so pupils who still need days are easy to spot.
- **Stop quest** (asks first). Stopped quests give no new wins; wins already made stay.
- **Past quests:** date, kind, finished count; tap for that week's table.

## Art (painted in ComfyUI on this PC, `docs/quests-art/config.json`)

| Painting | Use |
|---|---|
| `quest-trader` (wide scene) | Star Trader quest bar + teacher card: a little trading starship leaping between glowing jump lanes |
| `quest-lord` (wide scene) | Dragon Maths quest: a young hero facing a forest beast in a misty enchanted forest |
| `quest-clans` (wide scene) | Clan Quest quest: clan warriors with torches at a glowing mine entrance in the hills |
| `questing-hero` bronze, silver, gold (icon) | The Questing Hero trophy: a hero's compass-shield with a banner |

## Animation

- Bar: slow drift on the painting, day-stones light with a spark burst and glow ring; today's stone pulses.
- Quest complete: stones flare in a wave, banner sweep, confetti, trophy rise. Respects reduced motion.
- Teacher table: none beyond the dots.

## Stages

1. **Everything above** in one PR: migration, watchers, rules, home bar, teacher tab, art, achievements and trophy.
2. Later: more quest kinds (James will send ideas), maybe quests needing other things than "all turns".

## Stage 2: two quests for every complex and easy maths game (planned 18 Nov 2026)

James (18 Nov 2026): plan 2 quests for each complex maths game and each easy maths game. They must **not be too hard**:
they reward **playing more**, never winning, stars, medals or right answers.

### Sizing from real play

Last 3 weeks of pupils' goes (live database, 18 Nov 2026): on a day a pupil plays a game they usually do **1 to 4 goes**
(Toon Flap 4, most others 2), and most pupils play a game on only **1 or 2 days in 3 weeks**. So the targets are small:

- **Daily quests** ("days"): a small amount on **5 of 7 days**, the same rule as the first quests. The daily amount is at or
  below what a pupil already does on a day they play. Building the habit is the hard part, not the day.
- **Weekly quests** ("total"): a modest total over the 7 days, on **any days**: about two or three normal days of play.
  Catch-up friendly: a pupil who missed Monday can still finish.

Every number below is a first guess from that data, kept in one config list so it can be tuned after a week of real quests.

### Complex maths games

| Game | Quest | Kind | To finish |
|---|---|---|---|
| Star Trader | **Every Jump** (live) | days | Use all your jumps, 5 of 7 days |
| Star Trader | **Star Explorer** | total | Land at **6 different planets** this week |
| Dragon Maths | **Forest Hunter** (live) | days | Use all your forest fights, 5 of 7 days |
| Dragon Maths | **Arena Regular** | days | Fight **1 arena fight** (any result), 5 of 7 days |
| Clan Quest | **Mine Raider** (live) | days | Use all your mine fights, 5 of 7 days |
| Clan Quest | **Village Raider** | total | Raid classmates' villages **6 times** this week (losing costs nothing) |
| Kingdom Keeper | **Royal Routine** | days | Rule **1 year** of your reign, 5 of 7 days |
| Kingdom Keeper | **Crown Week** | total | Finish **2 reigns** this week (any rating) |
| Maths Monsters | **Monster Trainer** | days | Have **3 battles**, 5 of 7 days (12 allowed a day) |
| Maths Monsters | **Monster Catcher** | total | **Catch 3 monsters** this week |

### Easy maths games

| Game | Quest | Kind | To finish |
|---|---|---|---|
| Archery Challenge | **Daily Archer** | days | Finish **1 bot fight** (win or lose), 5 of 7 days |
| Archery Challenge | **Quiver Filler** | total | Finish **6 maths sets** this week |
| Bond Match | **Match Habit** | days | Finish **2 matches**, 5 of 7 days |
| Bond Match | **Match Marathon** | total | Finish **10 matches** this week |
| Royal Decree | **Daily Decrees** | days | Decide **10 cards**, 5 of 7 days |
| Royal Decree | **Meet the Village** | total | Meet **6 different villagers** this week |
| Diamond Drop | **Daily Dig** | days | Play **1 level** (replays count), 5 of 7 days |
| Diamond Drop | **Claw Champion** | total | Play **10 levels** this week (replays count) |
| Gem Keep | **Keeper's Watch** | days | Play **1 level** (any result), 5 of 7 days |
| Gem Keep | **Wave Breaker** | total | Play **6 levels** this week |
| Sky Isles | **Island Keeper** | days | Use all **6 turns**, 5 of 7 days |
| Sky Isles | **Sky Racer** | total | Start **6 races** this week (any result) |
| Marble Rush | **Daily Roll** | days | Roll **2 runs**, 5 of 7 days |
| Marble Rush | **Marble Marathon** | total | Roll **12 runs** this week |
| Mine Runner | **Daily Dive** | days | Fly **2 runs**, 5 of 7 days |
| Mine Runner | **Deep Diver** | total | Fly **10 runs** this week |
| Wormholes & Black Holes | **Launch Day** | days | Finish **1 space game** (bots or classmates), 5 of 7 days |
| Wormholes & Black Holes | **Wormhole Rider** | total | Ride **10 wormholes** this week |
| Toon Flap | **Daily Flight** | days | Finish **3 runs**, 5 of 7 days |
| Toon Flap | **Frequent Flyer** | total | Finish **15 runs** this week |

That is 30 quests: the 3 live ones plus 27 new. Every quest finished counts towards the same quests-done achievements
(1, 5, 10, 15, 20) and the Questing Hero trophy.

### How it counts (changes from stage 1)

- `quest_kinds` gains the quest's game, its **rule** (`days` or `total`), the daily amount or the weekly target, and the
  **measure** it counts. One list in `shared/quests/kinds.ts` matches it.
- New table **`quest_tallies`** (player, measure, NZ day, count), written only by small watchers on each game's own table
  (same pattern as stage 1: the games' code is not changed, a watcher error never loses a save). For example a new row in
  `marble_runs` adds 1 to `marble_runs` for today; `kingdom_reigns.year` going up adds 1 to `kingdom_years`.
- "Different" quests (Star Explorer's planets, Meet the Village's villagers) also keep which ones were counted
  (`quest_marks`: player, measure, key, day), so the same planet twice counts once.
- **days** quests: a day is done when that day's tally reaches the daily amount; 5 of 7 wins. **total** quests: the week's
  tallies (or different keys) reach the target. The stage 1 "all your turns" quests keep working as they are.
- The win is written the moment the tally crosses the line, as now.

### Screens

- **Quest bar:** days quests look as now. Total quests keep the seven day-stones (lit on days the pupil played) and the meter
  becomes the count, "7 of 12 runs", with a spark on the meter each time it grows.
- **Teacher's Quests tab:** the cards are grouped **Complex maths** and **Easy maths**, then by game (two cards each). The
  table's "Days" column becomes "7/12" for a total quest. Still one quest at a time per class.
- A quest whose game is switched off for the class still shows the warning.

### Art (ComfyUI on this PC)

One wide painting per new quest, **27 paintings** (about 25 seconds each), in each game's own look, plus a day-stone spark
per game (emoji: 🏹 Archery, 💎 Diamond Drop, 🎈 Toon Flap, and so on). The three live paintings stay.

### Building it

1. Engine: `quest_kinds` columns, `quest_tallies`, `quest_marks`, the general win check, watchers for all 12 games,
   the bar and teacher tab changes, database test.
2. Art: the 27 paintings, picked and tidied.
3. After a week: look at how many pupils finished each quest and tune the numbers in the one list.

## Privacy

Stored: per pupil, which NZ days they used all of a game's turns, and which class quests they finished. Pupils see only their
own days and a class count. Teachers see their own class. Nothing about maths results.

## Daily and weekly together (18 Nov 2026)

James asked for one daily and one weekly quest at the same time. A class can now run one daily quest (turns or days rules)
and one weekly quest (total or distinct rules) together, but never two of one kind. Pupils see both bars on the home page,
daily first; the teacher sees a table for each and stops them one at a time. Migration 20261121000200_class_quests_two.sql.

## Potion Shop and Smash Quest (29 Nov 2026 NZ)

James asked for a daily and a weekly quest for each. Migration 20261129114517_potion_bonkers_quests.sql, test
supabase/tests/database/potion_bonkers_quests.test.sql. Paintings in docs/quests-art/config.json (gradient until painted).

| Game | Quest | Kind | To finish | Counted by |
|---|---|---|---|---|
| Potion Shop | **Daily Brew** | days | Answer **10 questions** (any result), 5 of 7 days | `potion_shops` save moving `slot` on |
| Potion Shop | **Master Brewer** | total | Answer **101 questions** this week (40 until 30 Nov 2026) | same |
| Smash Quest | **Daily Smash** | days | Finish **1 adventure** (win or lose), 5 of 7 days | `bonkers_adventures` closed with a result |
| Smash Quest | **Smash Week** | total | Finish **4 adventures** this week | same |

Smash Quest gives 1 adventure a day (up to 3 saved up), so the weekly 4 leaves catch-up room. Neither game fits the Bonus
Turns Day or Game Coins rewards yet (not in TURNS_GAMES / COINS_GAMES).

## Falcon Flight, Iron Thunder, Star Web, Circuit Racer, Glyph Gates and Order Up (17 Dec 2026 NZ)

A daily and a weekly quest for each of six games that had none. Migration 20261217234604_falcon_iron_more_quests.sql, test
supabase/tests/database/new_games_quests.test.sql. Paintings in docs/quests-art/config.json (gradient until painted). All of
them reward playing, never winning, stars or right answers: any result counts and replays count. Daily amounts are at or below
a normal day's play; weekly totals are about two to four days' worth, so a missed day can be caught up.

| Game | Quest | Kind | To finish | Counted by |
|---|---|---|---|---|
| Falcon Flight | **Daily Patrol** | days | Finish **2 flights** (any result), 5 of 7 days | `falcon_runs` closed with a finish time (10 flights a day) |
| Falcon Flight | **Falcon Week** | total | Finish **8 flights** this week | same |
| Iron Thunder | **Daily Lap** | days | Finish **2 races** (any result), 5 of 7 days | `iron_races` row getting a finish time (8 a day; live races too) |
| Iron Thunder | **Thunder Week** | total | Finish **8 races** this week | same |
| Star Web | **Daily Weave** | days | Finish **2 skies** (any result), 5 of 7 days | `starweb_skies` closed with a finish time |
| Star Web | **Star Weaver** | total | Finish **8 skies** this week | same |
| Circuit Racer | **Daily Drive** | days | Finish **2 runs** (any result), 5 of 7 days | new `circuit_runs` row (rows only exist for finished runs; 5 a day) |
| Circuit Racer | **Road Warrior** | total | Finish **8 runs** this week | same |
| Glyph Gates | **Daily Glyph** | days | Finish **1 temple go** (any result), 5 of 7 days | `glyph_goes` closed with a finish time |
| Glyph Gates | **Temple Week** | total | Finish **4 temple goes** this week | same |
| Order Up | **Daily Order** | days | Finish **1 set** of 8 bags, 5 of 7 days | `orderup_sets` closed with a finish time (8th bag) |
| Order Up | **Order Week** | total | Finish **4 sets** this week | same |

## Boost Ball (17 Dec 2026 NZ)

In the game's own migration (20261218042102_boostball.sql). Any finished match counts (8 matches a day); a quit match doesn't.

| Game | Quest | Kind | To finish | Counted by |
|---|---|---|---|---|
| Boost Ball | **Daily Kickoff** | days | Finish **2 matches** (any result), 5 of 7 days | `boostball_matches` closed with a finish time |
| Boost Ball | **Boost Week** | total | Finish **8 matches** this week | same |

## Bolt Brawlers (18 Dec 2026 NZ)

Migration 20261218001930_brawl.sql (with the game).

| Game | Quest | Rule | Target | Counted from |
|---|---|---|---|---|
| Bolt Brawlers | **Daily Sparring** | days | Finish **2 fights** (any result), 5 of 7 days | `brawl_runs` closed with a finish time (10 fights a day) |
| Bolt Brawlers | **Brawl Week** | total | Finish **8 fights** this week | same |

## Cozy Island (17 Dec 2026 NZ)

In the game's own migration, 20261218012309_cozy.sql (tested in supabase/tests/database/cozy.test.sql). A visit is six maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Kind | To finish | Counted by |
|---|---|---|---|---|
| Cozy Island | **Island Day** | days | Finish **1 visit** (any result), 5 of 7 days | `cozy_visits` closed with a finish time |
| Cozy Island | **Island Week** | total | Finish **5 visits** this week | same |

## Citty (18 Dec 2026 NZ)

In the game's own migration, 20261218183154_citty.sql (tested in supabase/tests/database/citty.test.sql). An adventure is eight spells (maths questions); it counts when its last answer closes it, right or wrong. The tables call an adventure a visit.

| Game | Quest | Kind | To finish | Counted by |
|---|---|---|---|---|
| Citty | **Night Walk** | days | Finish **1 adventure** (any result), 5 of 7 days | `citty_visits` closed with a finish time |
| Citty | **Lantern Week** | total | Finish **5 adventures** this week | same |

## Snack Hole (18 Dec 2026 NZ)

In the game's own migration, 20261218181002_snack.sql (tested in supabase/tests/database/snack.test.sql). A snack stack is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Snack Hole | **Snack Day** | days | Finish **1 snack stack** (any result), 5 of 7 days | `snack_visits` closed with a finish time |
| Snack Hole | **Snack Week** | total | Finish **5 snack stacks** this week | same |

## Spout Town (20 Dec 2026 NZ)

In the game's own migration (`20261220163512_spout.sql`, tested in supabase/tests/database/spout.test.sql). A brick cart is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Spout Town | **Spout Day** | days | Finish **1 brick cart** (any result), 5 of 7 days | `spout_visits` closed with a finish time |
| Spout Town | **Spout Week** | total | Finish **5 brick carts** this week | same |

## Menagerie (20 Dec 2026 NZ)

In the game's own migration (`20261220211754_menagerie.sql`, tested in supabase/tests/database/menagerie.test.sql). A zoo crate is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Menagerie | **Zoo Day** | days | Finish **1 zoo crate** (any result), 5 of 7 days | `menagerie_visits` closed with a finish time |
| Menagerie | **Zoo Week** | total | Finish **5 zoo crates** this week | same |

## KleptoKitty (18 Dec 2026 NZ)

In the game's own migration, 20261218184704_klepto.sql (tested in supabase/tests/database/klepto.test.sql). A heist is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| KleptoKitty | **Heist Day** | days | Finish **1 heist** (any result), 5 of 7 days | `klepto_visits` closed with a finish time |
| KleptoKitty | **Heist Week** | total | Finish **5 heists** this week | same |

## Paper Boat (19 Dec 2026 NZ)

In the game's own migration, 20261219063814_boat.sql (tested in supabase/tests/database/boat.test.sql). A voyage is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Paper Boat | **Sail Day** | days | Finish **1 voyage** (any result), 5 of 7 days | `boat_visits` closed with a finish time |
| Paper Boat | **Sail Week** | total | Finish **5 voyages** this week | same |

## Deep Salvage (20 Dec 2026 NZ)

In the game's own migration, 20261220161837_salvage.sql (tested in supabase/tests/database/salvage.test.sql). A trip is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Deep Salvage | **Dive Day** | days | Finish **1 trip** (any result), 5 of 7 days | `salvage_visits` closed with a finish time |
| Deep Salvage | **Dive Week** | total | Finish **5 trips** this week | same |

## Squirm (20 Dec 2026 NZ)

In the game's own migration, 20261220162021_squirm.sql (tested in supabase/tests/database/squirm.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Squirm | **Wiggle Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `squirm_visits` closed with a finish time |
| Squirm | **Wiggle Week** | total | Finish **5 maths sets** this week | same |

## Pulse Grid (20 Dec 2026 NZ)

In the game's own migration, 20261220201523_pulsegrid.sql (tested in supabase/tests/database/pulsegrid.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Pulse Grid | **Daily Beat** | days | Finish **1 maths set** (any result), 5 of 7 days | `pulsegrid_visits` closed with a finish time |
| Pulse Grid | **Groove Week** | total | Finish **5 maths sets** this week | same |

## Thrill Park (20 Dec 2026 NZ)

In the game's own migration, 20261220164739_thrill.sql (tested in supabase/tests/database/thrill.test.sql). A park grant is five maths questions; it counts when it is paid, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Thrill Park | **Park Day** | days | Finish **1 park grant** (any result), 5 of 7 days | `thrill_grants` closed with a finish time |
| Thrill Park | **Park Week** | total | Finish **8 park grants** this week | same |

## Merry's Big Escape (20 Dec 2026 NZ)

In the game's own migration, 20261220170746_merry.sql (tested in supabase/tests/database/merry.test.sql). A walk is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Merry's Big Escape | **Walkies Day** | days | Finish **1 walk** (any result), 5 of 7 days | `merry_visits` closed with a finish time |
| Merry's Big Escape | **Walkies Week** | total | Finish **5 walks** this week | same |

## CatDuck Pinball (20 Dec 2026 NZ)

In the game's own migration, 20261220180725_catduck.sql (tested in supabase/tests/database/catduck.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| CatDuck Pinball | **Pinball Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `catduck_visits` closed with a finish time |
| CatDuck Pinball | **Pinball Week** | total | Finish **5 maths sets** this week | same |

## Cranky Coop (20 Dec 2026 NZ)

In the game's own migration, 20261220212543_cranky.sql (tested in supabase/tests/database/cranky.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Cranky Coop | **Coop Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `cranky_visits` closed with a finish time |
| Cranky Coop | **Coop Week** | total | Finish **5 maths sets** this week | same |

## Snowdrift Valley (21 Dec 2026 NZ)

In the game's own migration, 20261221053040_snowdrift.sql (tested in supabase/tests/database/snowdrift.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Snowdrift Valley | **Snow Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `snowdrift_visits` closed with a finish time |
| Snowdrift Valley | **Snow Week** | total | Finish **5 maths sets** this week | same |

## Musical Match Saga (21 Dec 2026 NZ)

In the game's own migration, 20261221062245_match.sql (tested in supabase/tests/database/match.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Musical Match Saga | **Music Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `match_visits` closed with a finish time |
| Musical Match Saga | **Music Week** | total | Finish **5 maths sets** this week | same |

## Quimbleshaw (20 Dec 2026 NZ)

In the game's own migration, 20261220213925_quimble.sql (tested in supabase/tests/database/quimble.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Quimbleshaw | **Hat Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `quimble_visits` closed with a finish time |
| Quimbleshaw | **Hat Week** | total | Finish **5 maths sets** this week | same |

## Mini Golf (20 Dec 2026 NZ)

In the game's own migration (`*_golf.sql`, tested in supabase/tests/database/golf.test.sql). A round is all nine holes, any score; the server counts at most one every 90 seconds.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Mini Golf | **Tee Time** | days | Play **1 round** (any score), 5 of 7 days | `golf_saves.rounds` going up (golf_round) |
| Mini Golf | **Golf Week** | total | Play **5 rounds** this week | same |

## Atelier Air Hockey (20 Dec 2026 NZ)

In the game's own migration, 20261220184040_hockey.sql (tested in supabase/tests/database/hockey.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Atelier Air Hockey | **Hockey Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `hockey_visits` closed with a finish time |
| Atelier Air Hockey | **Hockey Week** | total | Finish **5 maths sets** this week | same |

## Whisker Trap (20 Dec 2026 NZ)

In the game's own migration, 20261220190653_whisker.sql (tested in supabase/tests/database/whisker.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Whisker Trap | **Cheese Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `whisker_visits` closed with a finish time |
| Whisker Trap | **Cheese Week** | total | Finish **5 maths sets** this week | same |

## Blocky Survivors (20 Dec 2026 NZ)

In the game's own migration, 20261220202447_blocky.sql (tested in supabase/tests/database/blocky.test.sql). A power set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Blocky Survivors | **Block Buster Day** | days | Finish **1 power set** (any result), 5 of 7 days | `blocky_visits` closed with a finish time |
| Blocky Survivors | **Block Buster Week** | total | Finish **5 power sets** this week | same |

## Magic Attic (20 Dec 2026 NZ)

In the game's own migration, 20261220191951_attic.sql (tested in supabase/tests/database/attic.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Magic Attic | **Attic Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `attic_visits` closed with a finish time |
| Magic Attic | **Attic Week** | total | Finish **5 maths sets** this week | same |


## Rail Builder (21 Dec 2026 NZ)

In the game's own migration, 20261221124251_rails.sql (tested in supabase/tests/database/rails.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Rail Builder | **Station Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `rails_visits` closed with a finish time |
| Rail Builder | **Station Week** | total | Finish **5 maths sets** this week | same |

## Skateboard Halfpipe (20 Dec 2026 NZ)

In the game's own migration, 20261220212549_halfpipe.sql (tested in supabase/tests/database/halfpipe.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Skateboard Halfpipe | **Skate Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `halfpipe_visits` closed with a finish time |
| Skateboard Halfpipe | **Skate Week** | total | Finish **5 maths sets** this week | same |

## Moon Touchdown (20 Dec 2026 NZ)

In the game's own migration, 20261220212638_moon.sql (tested in supabase/tests/database/moon.test.sql). A mission is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Moon Touchdown | **Touchdown Day** | days | Finish **1 mission** (any result), 5 of 7 days | `moon_visits` closed with a finish time |
| Moon Touchdown | **Moon Week** | total | Finish **5 missions** this week | same |

## Fruit Slice Party (20 Dec 2026 NZ)

In the game's own migration, 20261220215254_fruit.sql (tested in supabase/tests/database/fruit.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Fruit Slice Party | **Fruit Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `fruit_visits` closed with a finish time |
| Fruit Slice Party | **Fruit Week** | total | Finish **5 maths sets** this week | same |

## Doodle Drive (20 Dec 2026 NZ)

In the game's own migration (`*_doodle.sql`, tested in supabase/tests/database/doodle.test.sql). A finish is a doodle reaching the flag, any time; the server counts at most one every 15 seconds.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Doodle Drive | **Doodle Day** | days | Reach the flag **3 times**, 5 of 7 days | `doodle_saves.finishes` going up (doodle_finish) |
| Doodle Drive | **Doodle Week** | total | Reach the flag **10 times** this week | same |

## Rugby Goal Kick (21 Dec 2026 NZ)

In the game's own migration, 20261221053429_rugby.sql (tested in supabase/tests/database/rugby.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Rugby Goal Kick | **Kicking Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `rugby_visits` closed with a finish time |
| Rugby Goal Kick | **Goal Kick Week** | total | Finish **5 maths sets** this week | same |

## Disc Dogs (21 Dec 2026 NZ)

In the game's own migration, 20261221195212_discdogs.sql (tested in supabase/tests/database/discdogs.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Disc Dogs | **Frisbee Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `discdogs_visits` closed with a finish time |
| Disc Dogs | **Disc Dogs Week** | total | Finish **5 maths sets** this week | same |

## Crayon Contraptions (21 Dec 2026 NZ)

In the game's own migration (`*_crayon.sql`, tested in supabase/tests/database/crayon.test.sql). A finish is a solved level, any stars, replays too; the server counts at most one every 8 seconds.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Crayon Contraptions | **Tinker Day** | days | Solve **3 levels**, 5 of 7 days | `crayon_saves.finishes` going up (crayon_finish) |
| Crayon Contraptions | **Tinker Week** | total | Solve **10 levels** this week | same |

## Hot Air (21 Dec 2026 NZ)

In the game's own migration, 20261221195429_hotair.sql (tested in supabase/tests/database/hotair.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Hot Air | **Balloon Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `hotair_visits` closed with a finish time |
| Hot Air | **Balloon Week** | total | Finish **5 maths sets** this week | same |

## Parkour Universe (21 Dec 2026 NZ)

In the game's own migration, 20261221205222_parkour.sql (tested in supabase/tests/database/parkour.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Parkour Universe | **Parkour Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `parkour_visits` closed with a finish time |
| Parkour Universe | **Parkour Week** | total | Finish **5 maths sets** this week | same |

## Paper Plane (21 Dec 2026 NZ)

In the game's own migration (`*_plane.sql`, tested in supabase/tests/database/plane.test.sql). A maths set counts when its last answer closes it (right or wrong).

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Paper Plane | **Flying Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `plane_visits` closed with a finish time |
| Paper Plane | **Flying Week** | total | Finish **5 maths sets** this week | same |

## Snap Safari (21 Dec 2026 NZ)

In the game's own migration, 20261221195127_safari.sql. A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Snap Safari | **Safari Day** | days | Finish **1 maths set**, 5 of 7 days | `safari_visits` closing (safari_quest_tally) |
| Snap Safari | **Safari Week** | total | Finish **5 maths sets** this week | same |

## Wobble Rush (21 Dec 2026 NZ)

In the game's own migration, 20261221205310_wobble.sql (tested in supabase/tests/database/wobble.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Wobble Rush | **Wobble Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `wobble_visits` closed with a finish time |
| Wobble Rush | **Wobble Week** | total | Finish **5 maths sets** this week | same |

## Roadster Flip (21 Dec 2026 NZ)

In the game's own migration, 20261221205355_roadster.sql (tested in supabase/tests/database/roadster.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Roadster Flip | **Stunt Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `roadster_visits` closed with a finish time |
| Roadster Flip | **Stunt Week** | total | Finish **5 maths sets** this week | same |

## Battle Tank Arena (21 Dec 2026 NZ)

In the game's own migration, 20261221205204_tanks.sql (tested in supabase/tests/database/tanks.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Battle Tank Arena | **Tank Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `tanks_visits` closed with a finish time |
| Battle Tank Arena | **Tank Week** | total | Finish **5 maths sets** this week | same |

## Kaiju Dokan (21 Dec 2026 NZ)

In the game's own migration, 20261221214519_kaiju.sql (tested in supabase/tests/database/kaiju.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Kaiju Dokan | **Stomp Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `kaiju_visits` closed with a finish time |
| Kaiju Dokan | **Stomp Week** | total | Finish **5 maths sets** this week | same |

## Wand Duel (22 Dec 2026 NZ)

In the game's own migration, 20261222062324_wand.sql (tested in supabase/tests/database/wand.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Wand Duel | **Duel Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `wand_visits` closed with a finish time |
| Wand Duel | **Duel Week** | total | Finish **5 maths sets** this week | same |

## Monster Skyway (22 Dec 2026 NZ)

In the game's own migration, 20261222062257_skyway.sql (tested in supabase/tests/database/skyway.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Monster Skyway | **Truck Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `skyway_visits` closed with a finish time |
| Monster Skyway | **Truck Week** | total | Finish **5 maths sets** this week | same |

## Skybreak Protocol (22 Dec 2026 NZ)

In the game's own migration, 20261222062809_skybreak.sql (tested in supabase/tests/database/skybreak.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Skybreak Protocol | **Sky Patrol Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `skybreak_visits` closed with a finish time |
| Skybreak Protocol | **Sky Patrol Week** | total | Finish **5 maths sets** this week | same |

## Marble Mist (22 Dec 2026 NZ)

In the game's own migration, 20261222125252_mist.sql (tested in supabase/tests/database/mist.test.sql). A race counts when the pupil steers to the finish, in any place, at most one every 15 seconds; races only bet on never count.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Marble Mist | **Marble Day** | days | Finish **3 races** (any place), 5 of 7 days | `mist_saves.finishes` going up |
| Marble Mist | **Marble Week** | total | Finish **12 races** this week | same |

## Hyper Ping Pong (22 Dec 2026 NZ)

In the game's own migration, 20261222150504_pingpong.sql (tested in supabase/tests/database/pingpong.test.sql). A match counts when the server counts its finish (won or lost, Quick match and Hyper Rally too; at most one every 20 seconds).

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Hyper Ping Pong | **Ping Pong Day** | days | Finish **2 matches** (any result), 5 of 7 days | `pingpong_saves.finishes` going up |
| Hyper Ping Pong | **Ping Pong Week** | total | Finish **12 matches** this week | same |

## Hyperforge (22 Dec 2026 NZ)

In the game's own migration, 20261222191504_hyperforge.sql (tested in supabase/tests/database/hyperforge.test.sql). A race counts when the server counts its finish (any place, own tracks and Time trial too; at most one every 40 seconds).

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Hyperforge | **Hyper Day** | days | Finish **2 races** (any place), 5 of 7 days | `hyperforge_saves.finishes` going up |
| Hyperforge | **Hyper Week** | total | Finish **12 races** this week | same |

## Pelico Mania (22 Dec 2026 NZ)

In the game's own migration, 20261222181430_pelico.sql (tested in supabase/tests/database/pelico.test.sql). A go is one ride on a stage, or a Fish Rush; it counts when the server counts its finish (finished or not; at most one every 20 seconds).

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Pelico Mania | **Pelican Day** | days | Finish **2 goes** (any result), 5 of 7 days | `pelico_saves.finishes` going up |
| Pelico Mania | **Pelican Week** | total | Finish **12 goes** this week | same |

## Extreme Ski Jumping (22 Dec 2026 NZ)

In the game's own migration, 20261222172359_skijump.sql (tested in supabase/tests/database/skijump.test.sql). A go is up to three jumps on one hill, or an Endless Hills run; it counts when the server counts its finish (cleared or not; at most one every 20 seconds).

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Extreme Ski Jumping | **Ski Jump Day** | days | Finish **2 goes** (cleared or not), 5 of 7 days | `skijump_saves.finishes` going up |
| Extreme Ski Jumping | **Ski Jump Week** | total | Finish **12 goes** this week | same |

## Bite (22 Dec 2026 NZ)

In the game's own migration, 20261222184811_bite.sql (tested in supabase/tests/database/bite.test.sql). A go is one Sweet Road tray, a Free Play, a 3 Minutes game or a Candy of the Day; it counts when the server counts its finish (won or not; at most one every 30 seconds).

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Bite | **Bite Day** | days | Finish **2 goes** (won or not), 5 of 7 days | `bite_saves.finishes` going up |
| Bite | **Bite Week** | total | Finish **12 goes** this week | same |

## Overdrive Riot (22 Dec 2026 NZ)

In the game's own migration, 20261222162644_overdrive.sql (tested in supabase/tests/database/overdrive.test.sql). A race counts when the server counts its finish (any place, Quick race and Time trial too; at most one every 40 seconds).

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Overdrive Riot | **Riot Day** | days | Finish **2 races** (any place), 5 of 7 days | `overdrive_saves.finishes` going up |
| Overdrive Riot | **Riot Week** | total | Finish **12 races** this week | same |

## Block City Pizza Dash (22 Dec 2026 NZ)

In the game's own migration, 20261222160454_pizza.sql (tested in supabase/tests/database/pizza.test.sql). A drive counts when the server counts its finish (a shift won or lost, or a Pizza Rush; at most one every 20 seconds).

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Block City Pizza Dash | **Pizza Day** | days | Finish **2 drives** (any result), 5 of 7 days | `pizza_saves.finishes` going up |
| Block City Pizza Dash | **Pizza Week** | total | Finish **12 drives** this week | same |

## Magic Star Adventure (22 Dec 2026 NZ)

In the game's own migration, 20261222062313_magicstar.sql (tested in supabase/tests/database/magicstar.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Magic Star Adventure | **Star Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `magicstar_visits` closed with a finish time |
| Magic Star Adventure | **Star Week** | total | Finish **5 maths sets** this week | same |

## Fists of Fluff (22 Dec 2026 NZ)

In the game's own migration, 20261222143652_fluff.sql (tested in supabase/tests/database/fluff.test.sql). A level counts when the server counts its finish; replays count.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Fists of Fluff | **Rescue Day** | days | Finish **1 level**, 5 of 7 days | `fluff_saves.finishes` |
| Fists of Fluff | **Rescue Week** | total | Finish **10 levels** this week | same |

## Slime Tamer (22 Dec 2026 NZ)

In the game's own migration, 20261222155937_slime.sql (tested in supabase/tests/database/slime.test.sql). A floor counts when the server counts its finish; old floors count.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Slime Tamer | **Gate Day** | days | Finish **1 gate floor**, 5 of 7 days | `slime_saves.finishes` |
| Slime Tamer | **Gate Week** | total | Finish **8 gate floors** this week | same |

## Demolition Derby (22 Dec 2026 NZ)

In the game's own migration, 20261222062413_derby.sql (tested in supabase/tests/database/derby.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Demolition Derby | **Derby Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `derby_visits` closed with a finish time |
| Demolition Derby | **Derby Week** | total | Finish **5 maths sets** this week | same |

## Sky Bashers (22 Dec 2026 NZ)

In the game's own migration, 20261222140713_bashers.sql (tested in supabase/tests/database/bashers.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Sky Bashers | **Bash Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `bashers_visits` closed with a finish time |
| Sky Bashers | **Bash Week** | total | Finish **5 maths sets** this week | same |

## Clay Brigade (22 Dec 2026 NZ)

In the game's own migration, 20261222133603_clay.sql (tested in supabase/tests/database/clay.test.sql). A maths set is five maths moments; it counts when its last answer closes it, right or wrong.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Clay Brigade | **Clay March Day** | days | Finish **1 maths set** (any result), 5 of 7 days | `clay_visits` closed with a finish time |
| Clay Brigade | **Clay March Week** | total | Finish **5 maths sets** this week | same |

## Hivebound (22 Dec 2026 NZ)

In the game's own migration, 20261222112544_hivebound.sql (tested in supabase/tests/database/hivebound.test.sql). A pouch counts when it is flown home with something in it; the server counts at most one every 20 seconds.

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Hivebound | **Hive Day** | days | Fly a pouch home **5 times**, 5 of 7 days | `hivebound_saves.finishes` going up (hivebound_finish) |
| Hivebound | **Hive Week** | total | Fly a pouch home **20 times** this week | same |

## Blob Knight (22 Dec 2026 NZ)

In the game's own migration, 20261222194829_blob.sql (tested in supabase/tests/database/blob.test.sql). A floor counts when the server counts its finish (replays too; at most one every 15 seconds; Deep Dive floors don't count).

| Game | Quest | Rule | Amount | Counted from |
|---|---|---|---|---|
| Blob Knight | **Down We Go** | days | Finish **1 floor**, 5 of 7 days | `blob_saves.finishes` going up |
| Blob Knight | **Gloom Busters** | total | Finish **10 floors** this week | same |
## Wave Riders (22 Dec 2026 NZ)

In the game's own migration, 20261222200640_waveriders.sql (tested in supabase/tests/database/waveriders.test.sql). A race counts when the server counts its finish (any place, time trials too; at most one every 40 seconds).

| Game | Quest | Rule | What to do | Counted from |
|---|---|---|---|---|
| Wave Riders | **Wave Rider Day** | days | Finish **2 races** (any place), 5 of 7 days | `waveriders_saves.finishes` going up |
| Wave Riders | **Wave Rider Week** | total | Finish **12 races** this week | same |
