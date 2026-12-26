# Century Club (was "Century Club"): plan

**Status: plan OKed by James ("push on", 3 Dec 2026 NZ). Building L1 to L8. Built so far: L1, L2, L3 (34 achievements, 4 trophies, 10 titles, 4 frames: 20261203062940_century_awards.sql), L4 chests (Bonus Turns Day in the 13 turn games, coin pouches in the 6 money games, max 3 waiting, 2 pouches a week a game: 20261203063340_century_chests.sql). L5 + L6 ladder-only looks in 17 games (shared/century/unlocks.ts, my_century_days(), `<CenturyLock>`, picks kept on the device; Rungo is a den buddy in the Monster Book, not a battle monster) and a Rename Scroll with every 10th chest: 20261203084914_century_unlocks.sql. Paintings: docs/century-looks-art/config.json. L8: Pulse row (20261203091906), 25 answers open Training before games (20261203091932), teacher Games-tab switch + Progress "Century Club / this week" column (teacher_century_week, 20261203092021).**

Name **Century Club** (James, 3 Dec 2026), id `century`. Migration numbers come from `node scripts/migration-numbers.mjs` at build time (it gave `20261203060131` while writing this).

## The short version

- A bright, fast hub page where a pupil answers **100 maths ladder questions a day**. No story, no map, no shop: open it, pick, answer.
- Two modes: **⚡ Speed** (timed ladder facts, quick fire, flame streaks) and **🌿 Chill and think** (untimed skills, Help me, scribble pad, no clock).
- Three choices in either mode: **My step** (the current ladder step), **Past steps** (revise anything behind me), **Learn something new** (the next step, Help me card first).
- A big **100 ring** fills as they go, with checkpoints at 25, 50 and 75 and a big celebration at 100.
- Lots of recognition for **effort**: achievements, trophies (Hall of fame), new titles, ladder-only avatar frames.
- Every daily 100 earns a **Ladder Chest**: a reward to spend in another game (Bonus Turns Day, a coin pouch, or a ladder-only look in that game). Streaks unlock **ladder-only** items that can't be got any other way.
- Every answer is marked on the server and moves the real ladder, the same as a game answer. Teachers see days at 100 on the Progress tab.

## Rules this plan keeps (from the hub's guide and James's past choices)

- **Effort, not maths results.** Trophies, boards and titles count questions answered and days practised, never level, speed or score (trophies rule, 13 Nov 2026). Personal speed bests are shown only to the pupil.
- **No hub points from rewards.** Bonus turns give no points (`EXTRA_TURN_POINTS = 0`); coin pouches never give points; looks are looks. Century Club itself gives a small amount of points inside the shared 40-a-day cap.
- **Server marks everything** (way A): questions made on the server from a seed, answers marked there, counted there.
- **Help me = not ticked off** (the existing rule), but the question still counts towards the 100. No half points.
- This is the first thing that gives rewards in other games for maths practice. The Oct 2026 Training plan said "Training gives no bonuses in games"; that stays true for Training. Century Club is the place for it (James, 2 Dec 2026).

## Decisions

| Question | My recommendation | James chose |
|---|---|---|
| How the 100 works for younger or slower kids | 100 for everyone, with smaller rewards at 25, 50 and 75 | 100 with 25/50/75 checkpoints (2 Dec 2026) |
| Do wrong answers count towards the 100? | Yes, every honest answer counts. Very fast wrong guesses (under 0.8 s, 3 in a row) don't count and lock the pad for a second, like Training. | my pick |
| Can kids keep going after 100? | Yes, up to 200 a day. 150 and 200 give "Extra mile" badges but no extra chest. | my pick |
| Streaks: which days count? | School days (Mon to Fri), like Hard workers. A weekend 100 gives a Weekend badge and doesn't break or need the streak. | my pick |
| Does Century Club count as Training for "Training before games"? | Yes: 25 Century Club questions today opens the games the same as a Training session. | my pick |
| Teacher switch | On for every class from the start, like new games; teacher can turn it off per class. | my pick |
| Hub points | 2 at 25, 2 at 50, 2 at 75, 4 at 100: 10 a day, inside the 40 cap. Puts the day on Hard workers. | my pick |

## Screens (mock-ups)

### Home (`/century`, full window, bright gradient sky, ladder climbing up the right side)

```
┌──────────────────────────────────────────────────────────┐
│ ⌂ Hub                 LADDER 100                 🔊 🏅    │
│                                                          │
│        ╭──────────╮     🔥 4 school days in a row        │
│       │   63      │     🎁 Chest at 100                  │
│       │  of 100   │     ⭐ Today: 25 ✔  50 ✔  75 ○ 100 ○  │
│        ╰──────────╯                                      │
│                                                          │
│   ┌────────────────────┐   ┌────────────────────┐        │
│   │  ⚡ SPEED           │   │  🌿 CHILL & THINK   │        │
│   │  quick facts,      │   │  take your time,   │        │
│   │  beat the flame    │   │  Help me is here   │        │
│   └────────────────────┘   └────────────────────┘        │
│                                                          │
│   Work on:  [ My step: ×7 tables ]  [ Past steps ]       │
│             [ Learn something new: ×8 tables ✨ ]         │
│                                                          │
│   My week:  M ●  T ●  W ●  T ◐  F ○      Trophies ▸      │
└──────────────────────────────────────────────────────────┘
```

- Phone: ring on top, the two mode buttons stacked, the three choices as chips.
- If the current step is untimed, Speed says "Your step has no clock today: try Past steps or Chill".
- **Past steps** opens a list of skills behind the pupil (secure, skipped, or due for review), weakest first, plus "Mix my weakest" at the top (default).
- **Learn something new** offers the next 3 steps after the current one.

### Speed

```
┌──────────────────────────────────────────────┐
│ ✕   ⚡ SPEED · ×7 tables       63 / 100  🔥x12 │
│                                              │
│                 7 × 8 = ▢                    │
│                                              │
│            [ 1 ][ 2 ][ 3 ]                   │
│            [ 4 ][ 5 ][ 6 ]                   │
│            [ 7 ][ 8 ][ 9 ]                   │
│            [ ⌫ ][ 0 ][ ✔ ]                   │
│  ▓▓▓▓▓▓▓▓▓▓▓░░░░░░░  set 7 of 10             │
└──────────────────────────────────────────────┘
```

- Questions come in **sets of 10**. Auto-submit when the right number of digits is typed. Right = quick green flash (0.25 s), wrong = right answer shown for 1.2 s.
- **Flame streak** grows with quick right answers in a row (looks only). No countdown clock: speed is felt, not shown in seconds.
- End of a set: "10 more! ⚡ 8 quick" and a **personal best** line ("Your best set ever!") seen only by the pupil.

### Chill and think

- The shared question box (`QuestionModal`, inline) with Help me, scribble pad, pictures, and no clock icon.
- Calm music, soft garden-green look, slow drifting leaves.
- Untimed skills (rounding, fractions of, percent of, BEDMAS, factor pairs and so on) plus any skill the pupil picks here. Timed facts done in Chill still count; a slow right answer just doesn't move the fact up (the existing rule).

### Checkpoints and the 100

- 25, 50, 75: a short burst, a star stamps onto the ring, Bella says a line ("Halfway! Keep climbing!").
- 100: full-screen moment. The ladder lights up rung by rung, fireworks, the Ladder Chest drops in and opens. Then the achievement and trophy moments (existing `AchievementPop`, `TrophyWonLine`).

## What counts

- **Counted answer:** a server-marked answer to a Century Club question, right or wrong, not skipped, not a fast guess (under 0.8 s and wrong).
- Each day row (NZ date): answered, right, speed answered, chill answered, new-skill answered, sets done, checkpoints reached, best flame.
- **Every answer** goes through `recordMathsAnswers(…, 'century')`, so it moves boxes, the ladder place and the teacher's views exactly like a game answer.
- Daily save limit 200 counted (more can be answered but not counted, to stop runaway farming).

## Recognition

### Achievements (group `century`, kept at New Season)

| Name | For (pupil words) | Measure | Tiers |
|---|---|---|---|
| First Hundred | Do your first daily 100 | `days_100` | 1 |
| Century Climber | Daily 100 on 5 / 20 / 50 days | `days_100` | 5, 20, 50 |
| Century Legend | 100 days of 100 | `days_100` | 100 |
| Question Mountain | Answer 1,000 / 5,000 / 20,000 Century Club questions | `ladder_answers` | 3 tiers |
| On a Roll | 3 / 5 / 10 school days in a row | `school_streak` | 3 tiers |
| Full Week | Daily 100 every school day Monday to Friday | `full_weeks` | 1, 4, 10 |
| Extra Mile | 150 in one day / 200 in one day | `best_day` | 2 tiers |
| Speed Demon | 50 / 200 / 500 Speed sets done | `speed_sets` | 3 tiers |
| Deep Thinker | 50 / 200 / 500 Chill sets done | `chill_sets` | 3 tiers |
| Both Ways | Speed and Chill both on the same day, 10 times | `both_days` | 1 |
| Explorer | Try 3 / 10 / 25 new steps in "Learn something new" | `new_steps_step` (kept off boards) | 3 tiers |
| Look Back | 500 answers in Past steps | `past_answers` | 1 |
| Early Bird | Daily 100 done before 9 am, 10 times | `early_days` | 1 |
| Homework Hero | Daily 100 at home time, 10 times | `home_days` | 1 |
| Weekend Warrior | A 100 on a Saturday or Sunday, 5 times | `weekend_days` | 1 |
| Comeback | Back to a 100 after 5+ school days off | `comebacks` | 1 |
| Flame Keeper | A flame of 25 / 50 / 100 in Speed (own best, private) | `best_flame_step` (kept off boards) | 3 tiers |

`_step` measures stay off every board, as the hub's rule says.

### Trophies (Hall of fame, all effort-based)

| Trophy | How | Repeat |
|---|---|---|
| Century Club Medal | A full week of daily 100s | steps (bronze, silver, gold) |
| Century Cup | 20 daily 100s this season | season |
| Ladder Legend | 100 daily 100s this year | year |
| Hard Climber | 10 school days in a row | steps |

### Titles (special, gold, ladder-only)

| Title | How |
|---|---|
| Hundred Hero | First daily 100 |
| Ladder Climber | 10 daily 100s |
| Number Ninja | 25 daily 100s |
| Brain Builder | 50 daily 100s |
| Rung Runner | 5-day streak |
| Unstoppable | 20-day streak |
| Question Crusher | 10,000 Century Club answers |
| Speed Spark | 200 Speed sets |
| Calm Thinker | 200 Chill sets |
| The Centurion | 100 daily 100s |

No rank words and nothing that compares pupils, as the titles rule says.

### Ladder-only avatar items

- **Frames:** Bronze Rungs (5 days), Silver Rungs (20), Golden Ladder (50), Diamond Ladder (100). Painted, worn through the existing `frame` slot.
- **Badge tag** beside the name on the leaderboard: the number of daily 100s this season, shown like trophies (effort, not maths).

## Rewards in other games

### How it works

- Each daily 100 gives **one Ladder Chest** (a `quest_rewards` row with `source = 'century'`). It sits in **My rewards** on the profile and in the Century Club page.
- Opening a chest: the pupil picks **one game**, then one reward for that game from its list below. Same plumbing as quest rewards (`use_quest_reward`).
- Chests keep (no expiry), but at most **3 unopened** at once, so nobody saves 40 for one game.
- **Streak unlocks** (5, 10, 20, 50 daily 100s) are given straight away, not picked: these are the ladder-only items marked 🔒 below.

### Balance rules

1. Rewards never give hub points.
2. **Bonus Turns Day** is the existing one: extra turns, no points. Max one per game per day.
3. **Coin pouches** are no bigger than one normal day's earnings in that game, and at most 2 a week per game.
4. 🔒 Ladder-only items are **looks only** (or a creature/sticker that is collectable but no stronger than normal ones). Nothing that wins a race, battle or PvP fight.
5. Nothing that skips a game's own progression (no free levels, no unlocks that the game gates behind playing).
6. Every reward is given and checked on the server; each game reads it through its existing save/load.

### Reward list per game

Legend: 🎟 Bonus Turns Day · 💰 coin pouch · 🎨 look · 🔒 ladder-only (streak unlock) · 🖌 needs new painting

| Game | Chest choices | 🔒 Ladder-only unlocks |
|---|---|---|
| Maths Monsters | 🎟 extra battles; a **Ladder Egg** (hatches a normal-rarity monster) | 🔒🖌 **Rungo**, a ladder-climbing monster only hatched from Ladder Chests at 20 daily 100s; 🔒🖌 golden shiny Rungo at 100 |
| Diamond Drop | 🎟 extra new level; 💰 75 coins | 🔒🖌 **Golden Ladder** claw rope and trail; 🔒🖌 Nugget "100" party hat |
| Potion Shop | 💰 1 moonstone; 🎨 a decoration from the normal shop | 🔒🖌 **Hundred Lantern** decoration; 🔒🖌 "Ladder Tower" shop front (50 days) |
| Toon Flap | 🎟 extra level wins and a Sky Dash | 🔒🖌 **Ladder Lark** flyer; 🔒🖌 rainbow-rung trail |
| Neon Jump | 🎟 extra runs | 🔒🖌 **Abacus Bot** Workshop look for Bit Bot |
| Sky Isles | 🎟 extra turns; 💰 75 coins | 🔒🖌 **Ladder Lookout** tower decoration |
| Star Trader | 🎟 extra jumps; 💰 200 credits | 🔒🖌 **Century Comet** ship paint and gallery sticker |
| Dragon Maths | 🎟 extra forest fights; 💰 gold pouch | 🔒🖌 **Rung Knight** armour look (looks only, same stats) |
| Clan Quest | 🎟 extra fights; 💰 150 gold | 🔒🖌 **Ladder banner** for the village |
| Archery Challenge | 💰 150 coins | 🔒🖌 **Century Bow** skin (looks only) |
| Goblin Storm | 🎟 extra run; 💰 gold | 🔒🖌 **Golden Rung** hero skin |
| Marble Rush | 🎟 extra runs | 🔒🖌 **Hundred Marble** (numbers swirl) |
| Iron Thunder | 🎟 extra race | 🔒🖌 **Ladder Stripe** car paint |
| Circuit Racer | 🎟 extra finish | 🔒🖌 **Rung Racer** car look |
| Mine Runner | 🎟 extra runs | 🔒🖌 golden helmet lamp |
| Smash Quest | 🎟 extra adventure; a sticker from the normal set | 🔒🖌 **Ladder Legend** sticker |
| 101 | (no turns) | 🔒🖌 **"100" card back** |
| Avatar / profile | Rename Scroll (every 10th chest only) | 🔒🖌 Ladder frames (above), 🔒 ladder titles (above) |

Games with no natural reward (Chess, Checkers, Royal Decree, Glyph Gates, Star Web, Gem Keep, Bond Match, Order Up!, Wormholes, the early-years games, Class Live) get none at the start; a game can be added later by adding a row to the reward list.

Each 🔒 item says on its card in the game: "Century Club reward: do your daily 100 on 20 days". That pulls kids who love one game into practice.

## Teacher view

- **Progress tab:** "Century Club" column: days at 100 this week (●●●◐○) and questions this week. Tap for the pupil's days.
- **Pulse:** counted from its own day table (`pulse_plays` line) and the Games Hub Pulse dashboard row.
- **Teacher switch** per class (on to start), and the "Training before games" lock accepts 25 Century Club answers.
- Teachers can open it to try it (not counted, like other games' teacher tries).

## Server and data (sketch)

- Edge function `supabase/functions/century/` (way A, modelled on `marble`): `start` (mode, choice, skill) returns a set of 10 public questions from a seed; `answer` marks one, claims the slot once, saves to the day row, calls `recordMathsAnswers(…, 'century')` in batches.
- Questions: `makeFocusPack` with a one-skill or past-skills focus (`FocusSpec {skills, onlyThese: true}`); Speed only gives timed keys; "Mix my weakest" uses review pools.
- Tables: `century_questions` (private), `century_days(player, day, answered, right, speed, chill, newsk, past, sets_speed, sets_chill, best_flame, checkpoints, done_at)`, `century_totals(player, …)` for streaks and measures.
- `hub_games` row with `counts_fn`, `rules_fn`, `switch_column`; achievements via `game_progress_changed`; trophies by trigger on `century_days` with a back-award; titles and frames granted from the function (template: `ultimate_dragon_slayer` migration).
- Chests: `quest_rewards` gets a `source` column; new `century_rewards` list in `shared/century/rewards.ts` mirrored in SQL; `use_quest_reward` learns the new choice kinds; each game's load opens its pouch or unlock (coin pouches already work this way).

## Stages (after James's OK, straight through to live)

| Stage | What | Live when |
|---|---|---|
| L1 | Server, tables, questions, counting, `hub_games`, points; teacher switch | merged, behind code switch |
| L2 | Home, Speed, Chill, set summary, 25/50/75/100 moments, stand-in art, Bella lines, music | page live for pupils |
| L3 | Achievements, trophies, titles, ladder frames, Hall of fame, leaderboard tag | live |
| L4 | Ladder Chests: My rewards, Bonus Turns Day, coin pouches (add the missing games to `COIN_POUCH`) | live |
| L5 | Ladder-only unlocks, batch 1: Monsters (Rungo), Diamond, Potion, Toon Flap, Neon Jump, 101 | live |
| L6 | Ladder-only unlocks, batch 2: Isles, Trader, Dragon, Clan, Archery, Goblin, Marble, Iron, Circuit, Mine, Smash | live |
| L7 | Paint everything (ComfyUI on JamesGaming): page backdrops, home card, chest, medals, frames, every 🔒 item | live |
| L8 | Teacher: Progress column, Pulse, Training lock link, guide and What's new | live |

## Art list (L7)

Home card · Speed backdrop (neon sky) · Chill backdrop (garden) · Ladder Chest (closed/open) · 17 achievement medallions · 4 trophies · 4 frames · Rungo + shiny Rungo · Golden Ladder rope · Nugget 100 hat · Hundred Lantern · Ladder Tower shop front · Ladder Lark · rung trail · Abacus Bot · Ladder Lookout · Century Comet · Rung Knight · Ladder banner · Century Bow · Golden Rung hero · Hundred Marble · Ladder Stripe paint · Rung Racer · golden lamp · Ladder Legend sticker · "100" card back. About 45 paintings.

## Literacy (27 Dec 2026)

James: "Surely century club should work for literacy skills too?" One daily 100, filled with maths, literacy or both, so checkpoints, streaks,
chests and games' looks don't double. For whoever literacy is open to (`docs/plans/literacy-in-hub/PLAN.md`); everyone else sees no change.

- The set asks the subject picked (`subject_context`); the page has a Maths / Literacy switch (`src/century/Century.tsx`).
- Literacy is never timed, so there is no Speed: always Chill and think, in the question box the games use, with Help me and Show me.
- **My steps** is the current skill on each of the seven ladders, mixed or one picked; a teacher's literacy focus takes its place while it
  runs. **Past steps** are the ticked skills (practice only, as in maths) and **Learn something new** is the next skill on each ladder.
  Choices: `shared/century/literacy.ts`; the set: `shared/century/literacySet.ts` (server only, it holds the bank).
- Answers go to `literacy_facts`, never the maths records. `century_days.literacy` says how many of the day's answers were literacy, on
  the page and in the dots' words on the teacher's Progress tab. 25 answers in either subject open Training before games.
- Try it: `PREVIEW=century npx vite --config vite.game-preview.config.ts`, then `?literacy=1`.
