# Bolt Brawlers: plan

*James, 17 Dec 2026 NZ: "Same again for this game": a new maths game built from the open-source fighting game
[neon-fist](https://github.com/developerrutu/neon-fist) (MIT licence, © 2026 Rutu (developerrutu); notice kept in
`shared/brawl/NEON-FIST-LICENSE.txt` and the engine file headers). His picks on question cards: the name **Bolt Brawlers**, and
maths as **Super charge + Garage**. Build right through to live, stand-in art, then paint via Remote Control on JamesGaming.
Id `brawl`, CSS prefix `.bb-`, card group `'easy-maths'`, Years 3 to 6, older-pupil route (copies Falcon Flight file for file).
Build contract: [plans/brawl/CONTRACT.md](plans/brawl/CONTRACT.md). Migration number: `20261218001930`.*

**Status:** built and LIVE 18 Dec 2026 NZ (PR #1373), switched on for pupils with Bella's voice clips (switch-on PR). Paintings and music on branch `claude/brawl-art` (painted on JamesGaming), merged in their own PR.

## The short version

- **A 1-on-1 cartoon robot fighting game** in a neon arena (neon-fist's engine: real frame data, combos, blocking, jump-ins,
  a computer opponent). Fighters are chunky toy robots; a knockout makes a robot **power down** in a shower of bolts and
  springs ("POWERED DOWN!"). No blood, no people hurt.
- **Your robot** is built and painted in the **Garage**; you climb a ladder of **12 rival robots** in 3 leagues (Rookie Yard,
  Neon City, Sky Tower), a champion at the end of each league. **One new rival a day**; rematches free.
- **Simple buttons, not motion inputs:** ← → walk, ↑ jump, ↓ crouch, **Punch, Kick, Block, Special**. Special does the
  robot's special move (Spark Ball; with ↑ Rocket Uppercut; with ↓ Spin Kick, once owned). Keys on laptops, big touch pad on
  iPads/phones (landscape; upright phones get a "turn me sideways" picture but still play).
- **Super charge (maths):** landing and taking hits fills the Super bar. When full, the **SUPER** button glows; tap it and the
  fight **pauses** for one ladder question in the shared pop-up (Help me included). Right: a big flashy unblockable Super move.
  Wrong: the right answer shows with its reason, and the bar drops to half.
- **Garage (maths):** spend **bolts** (earned in fights) on new specials, armour, power cores, a Super charger and paint jobs.
  Each purchase asks one question first; right buys it, wrong shows the answer and you can try again with a new question.
- **Best of 3 rounds**, 60 seconds each. **Medals per rival:** bronze for a win, silver for 2-0, gold for 2-0 with at least half
  your power left (not gentle mode).
- **Server in charge:** the fight rules are pure and replayable in `shared/brawl/`; the server makes and marks every question
  and replays each fight's inputs (the rival's moves come from the seeded computer player) before saving bolts, medals or
  progress.

## 1. How a fight plays

1. Pick a rival on the **ladder** (a tower of 12 portraits; beaten ones glow; the next one "Opens tomorrow").
2. Versus screen (your robot vs theirs, names, a line from the rival), then "Round 1... FIGHT!".
3. Fight: power bars, Super bar, round timer, round dots. Hit sparks, screen shake, hit stop (from neon-fist).
4. Round ends on a power-down or the timer (more power left wins). First to 2 rounds wins.
5. **Win:** bolts counted, medal, "Next rival", "Garage", "Ladder". **Lose:** bolts from hits are kept, "Try again".

**Gentle mode** (per pupil, any rival): the rival reacts slower and blocks less, and deals 60% damage. Wins count and open the
next rival; gold needs normal mode.

## 2. The 12 rivals

| # | League | Rival | Style (computer player) |
|---|---|---|---|
| 1 | Rookie Yard | Rusty | Slow, barely blocks (guided first fight) |
| 2 | Rookie Yard | Clank | Walks in and punches |
| 3 | Rookie Yard | Sprocket | Jumps a lot |
| 4 | Rookie Yard | **Champion: Boiler Bob** | Big, slow, hits hard |
| 5 | Neon City | Zappa | Throws Spark Balls from far away |
| 6 | Neon City | Widget | Fast, low kicks |
| 7 | Neon City | Mag-Lev | Blocks well, punishes misses |
| 8 | Neon City | **Champion: Volt Queen** | Mix of everything, uses Super |
| 9 | Sky Tower | Hydra-Bot | Spin kicks |
| 10 | Sky Tower | Turbo Toaster | Very fast, rushes in |
| 11 | Sky Tower | Chrome Dome | Anti-airs everything, patient |
| 12 | Sky Tower | **Champion: Mega Bolt** | Hardest; Supers twice a fight |

After rival 12: **Champion mode** rematches (harder rivals, new gold rules) open one a day, so there is always something next.

## 3. Garage: parts and prices (bolts)

| Part | Levels | Price | What it does |
|---|---|---|---|
| Spark Ball (special) | owned | free | throw a ball of sparks |
| Rocket Uppercut | 1 | 250 | ↑ + Special: rising hit that beats jump-ins |
| Spin Kick | 1 | 400 | ↓ + Special: multi-hit kick that moves forward |
| Armour plating | 1 to 4 | free, 150, 400, 800 | power 100, 115, 130, 150 |
| Power core | 1 to 3 | free, 300, 700 | damage ×1, ×1.1, ×1.2 |
| Super charger | 1 to 3 | free, 250, 600 | Super bar fills ×1, ×1.25, ×1.5 |
| Paint jobs | 8 colours | 80 each | looks only |
| Head tops | 6 (antenna, mohawk, cap, crown, horns, propeller) | 120 each | looks only |

Selling gives half back (not the free level). Bolts only come from fighting.

## 4. Maths (docs/game-guide/4-maths.md, way A)

- Questions only from the pupil's focus pack on the server (`makeSpacePack` / `pickSpaceQuestion`, as Falcon), kept with the
  fight or the garage ask, sent with `publicQuestion()`, marked by the server, claimed once, recorded with
  `recordMathsAnswers(…, 'brawl')`. Shown with `QuestionModal`, so every ladder kind works and Help me is there.
- **The maths is the move:** a Super and every purchase come only with a right answer. Only the first answer counts. A wrong
  answer always shows the right one with its reason.
- The fight pauses during a Super question (no steps pass), so a slow thinker is never punished.
- Class maths switch off: Supers fire with no question, purchases need no question.
- A test runs every `LADDER` skill through a fight and the garage and checks the server can mark it.

## 5. Design answers (docs/game-guide/1-design.md)

1. **Big goal:** beat Mega Bolt (rival 12, at least 12 school days), then gold on every rival and a fully built robot.
2. **Season game?** No. Parts only matter in your own fights against the computer.
3. **Play a day:** one new rival a day, rematches free (Falcon's `opensTomorrow`). `RUNS_A_DAY`, `POINT_RUNS_A_DAY`, bolts
   from rematches capped at `BOLTS_A_DAY`. In `UNLIMITED_GAMES`; Double Turns Day gives two new rivals; Reset my turns via
   `settings_of`.
4. **Progress bars:** the ladder tower lights up; a `LevelBar` for golds (x/12).
5. **Achievements and trophies:**

   | Name | For (pupil words) | Measure | Number | Tier |
   |---|---|---|---|---|
   | First Bout | Win your first fight. | fights won | 1 | 1 |
   | Bolt Collector | Collect 2,000 bolts. | bolts collected | 2000 | 1 |
   | Yard Boss | Beat Boiler Bob. | champions beaten | 1 | 2 |
   | City Star | Beat the Volt Queen. | champions beaten | 2 | 2 |
   | Tower Legend | Beat Mega Bolt. | champions beaten | 3 | 3 |
   | Super Brain | Land 25 Supers. | supers landed | 25 | 1 |
   | Flawless | Win a round without losing any power. | flawless rounds | 1 | 2 |
   | Full Toolkit | Own all three specials. | specials owned | 3 | 2 |
   | Gold Gloves | Gold on all 12 rivals. | golds | 12 | 3 |
   | Combo Crafter | Land a 5-hit combo. | best combo | 5 | 2 |

   **Trophies:** **Bolt Brawlers Belt** (beat Mega Bolt) and **Golden Gloves** (gold on all 12), trigger on the save table.
6. **Home card:** two chunky cartoon toy robots, one orange and one teal, squaring up in a glowing neon arena, bolts and sparks
   in the air, purple and pink lights, no text.
7. **Guide for new players:** **Sprocket Sue**, the garage mechanic (a small round robot with a spanner), in a speech bubble
   (Bella). Guided first fight vs Rusty: "Tap Punch!", "Hold Block when Rusty swings", "Your Super bar is full: tap SUPER!".
   The first fight can't be lost (your power never drops below 20 on your very first fight). Next-step line on the ladder.
8. **Learning design:** maths is the move (Supers, garage); paused during questions; help follows results through Help me;
   no maths results shown to classmates.

**Lesson fit:** a fight is 1.5 to 3 minutes; a 10 to 15 minute sitting is 4 to 6 fights. **Teacher:** "Other games" Progress
column shows rivals beaten; settings: maths switch, gentle mode for all; Today `hardest` = the rival most pupils are stuck on.

## 6. Full window, flashy, controls

- One full-window layer (`.bb-window`); the arena is a 16:9 stage that fills the window (painting edge to edge, `cover`), HUD
  on top, ⌂ Hub and sound on the painting. Upright phones: the stage fits the width and the touch pad sits below.
- Keys (made simpler 18 Dec 2026 after James found the old J/K/L/I/U keys very hard): ←/→ walk, ↑ jump, ↓ duck, Z punch, X kick, C special, Space or Enter super, hold the arrow away from the rival to block (V or Shift also block), P/Esc pause. WASD and the old J/K/L/I/U keys still work.
- Flashy: hit sparks, hit stop, screen shake, camera zoom (neon-fist), Super cut-in banner, POWERED DOWN slow-mo, bolts
  showering. Reduced motion: no shake, fewer particles.

## 7. Server, data and cost

- Function `brawl`: `load`, `start` {rival, gentle} (fresh seed, loadout, Super questions kept), `answer` {seed, slot,
  value, ms}, `finish` {seed, inputs} (replays the fight with the kept marks), `shop` {ask}/{answer}/{sell}/{fit}, `guide`.
- Tables (migration `20261218001930_brawl.sql`): `brawl_saves`, `brawl_runs`. `scored_games` through `add_game_points`.
- About 5 calls a fight; a class of 28 for 15 minutes is under 1,000 small calls.

## 8. Stages

1. **Rules** (`shared/brawl/`): engine ported from neon-fist, rivals, computer player, garage, maths, server, tests.
2. **Server and database.**
3. **Screens**: ladder, garage, versus, fight (canvas, HUD, touch pad), results, how to play, guide.
4. **Teacher and counts**, achievements, trophies, voice lines.
5. **Go live**, then paint the art and make the music via Remote Control on JamesGaming.
