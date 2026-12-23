# Potion Shop: plan (working title)

**Status (1 Dec 2026): LIVE and on for every class since 29 Nov 2026 NZ. Every stage is live except two pieces never built: moonstone decorations and the teacher's "reset a pupil's shop" button. Section 7 lists what went live and in which PR.** Id `potion` (free), CSS prefix `.ps-`, function `potion`, migration number
`20261129093319` (re-run `node scripts/migration-numbers.mjs` before the first migration; it will be stale by then).
Simulator: `node scripts/potion-sim.mjs` (try `accuracy=0.6`, `answersPerMin=2`, `sessionsPerWeek=2`).

## The short version

- An **incremental (idle) game** for Years 3 to 6: grow a wizard's potion shop from one little cauldron to a floating potion tower, selling for coins. Numbers climb from tens to
  billions, so pupils meet **thousand, million, billion, trillion** in a place they care about.
- **Maths is the engine, not tapping.** There is no big tap-the-cauldron button (James, 28 Nov: "endless clicking won't be a big part").
  Pupils pop a **bubble** rising from the cauldron to get a question (James, 29 Nov). Each right answer gives a **burst of coins**
  (20 seconds of the shop's coins) and **30 seconds of magic** (both doubled 29 Nov: "half the questions for the same reward"). With magic the
  shop works at full speed; without it, and while the game is closed, it keeps selling at **slow speed** (1% of full speed,
  for at most 8 hours away). James, 28 Nov: "It should keep working when game is not open." Coming back always finds new
  coins, but answering is still what grows the shop.
- **Buy to grow:** 10 kinds of potion-makers (8 at launch; Moon brewery and Galaxy cauldron added 5 Dec 2026, docs/plans/potion-late-game/PLAN.md), each dearer than the last; every one you own makes the next 15% dearer. Owning
  25, 50, 100, 150, 200 of a kind doubles that kind. "Quick brew" upgrades make each answer's burst bigger. **Recipes**
  (3 Dec 2026, docs/plans/potion-upgrades/PLAN.md): coin upgrades per kind at 10/25/50/100/200 owned, 8x for cauldrons down to 2x for towers.
- **New shop (the prestige reset):** start a new shop and earn **moonstones**, each one making every future shop 10% faster.
  A typical pupil opens a new shop about every week.
- **The big goal:** grow a **Floating tower** (the 8th kind). A typical pupil (4 answers a minute, 80% right, 15 minutes on 3 or 4
  days a week) gets there in about 6 weeks; a keen one in about 3; a slow one in about 10 (the shop is kept).
- **Original game.** Only the genre's maths is reused (section 2). No name, art, wording or upgrade list from Cookie Clicker or
  any other game.
- **Teacher:** an "Other games" column (kind reached, new shops, answers this week), the usual skill map and focus results from the answers.

## 1. Decisions

| Question | Recommendation | James chose |
|---|---|---|
| Theme and name | Potion Shop (cauldrons, herbs, crystals, a cat helper) | Potion shop (28 Nov) |
| Does the shop work while you're away? | Only its stored magic: up to 10 minutes after you leave | Keeps working when the game isn't open (28 Nov): slow speed, 1%, at most 8 hours |
| Keep the shop for good or reset each school season? | Keep for good; opening a new shop is the reset | Keep for good (28 Nov) |
| How maths is marked | Way A, one request per answer (server makes, stores and marks) | my call (section 6) |
| Big numbers | Plain JavaScript numbers (fine to about 10^300); no big-number library | my call |

## 2. Research: open-source games we could reuse

Searched GitHub and the web, 28 Nov 2026. Licences from each repo's licence field; re-read the LICENSE file before copying anything.

| Game / library | Licence | Verdict |
|---|---|---|
| Antimatter Dimensions (`IvarK/AntimatterDimensionsSourceCode`) | MIT | Fine to read and copy with notice, but it is a big tangled Vue app. Read it for the tick loop, bulk buy, offline catch-up and save format. |
| break_infinity.js / break_eternity.js (`Patashu`) | MIT | Big-number class. Not needed: our numbers stay under 10^15 for a term (simulator). |
| The Modding Tree (`Acamaeda`) | MIT (one file under a separate Prestige Tree licence) | A framework with its own UI; doesn't fit React. Ideas only. |
| IdleAnt (`scorzy/IdleAnt`), Particle Clicker | MIT | Small and readable; Angular / plain JS. Patterns only. |
| A Dark Room (`doublespeakgames/adarkroom`) | MPL-2.0 | Good unlock pacing to learn from; copied files must stay open. Ideas only. |
| New shop Simulator, Trimps, Gooboo | GPL | Copying code would force the hub open source. Ideas only. |
| Kittens Game | "Wet Paws" licence: no derivatives | Do not reuse. |
| Universal Paperclips, Derivative Clicker | No open licence | Do not copy code. |
| Cookie Clicker and its clones on GitHub | Not open / copy its art and names | Avoid completely. |

**Decision: write our own small engine** in `shared/potion/` (planned as `shared/shop/`) (about 100 lines of pure functions) from the published formulas
below. Ideas and formulas can't be copyrighted; code, art, names and wording can. Nothing is copied, so there is no licence
to carry. The balance theory comes from Anthony Pecorella's "The Math of Idle Games" (Kongregate, 2016):
[part I](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i),
[part II](https://www.gamedeveloper.com/game-platforms/the-math-of-idle-games-part-ii),
[part III](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii).

## 3. The economy maths

All numbers live in `shared/potion/config.ts`; the simulator reads them.

**Potion-makers** (our own numbers; each tier costs about 13 to 15 times the last and makes about 7 times as much, so later kinds
pay back more slowly and the milestones matter):

| # | Kind | First costs | Coins a second each |
|---|---|---|---|
| 1 | Little cauldron | 15 | 0.3 |
| 2 | Herb garden | 200 | 3 |
| 3 | Mushroom cellar | 3,000 | 24 |
| 4 | Crystal well | 40,000 | 160 |
| 5 | Bubbling still | 600,000 | 1,100 |
| 6 | Spell library | 9 million | 8,000 |
| 7 | Dragon furnace | 100 million | 55,000 |
| 8 | Floating tower | 1.2 billion | 400,000 |

**Formulas** (b = first cost, k = how many you own, n = how many to buy, h = coins you have):
- Next one costs `b × 1.15^k`.
- Buying n costs `b × 1.15^k × (1.15^n − 1) / 0.15` (the "Buy 10" button).
- Most you can afford: `floor( log( h × 0.15 / (b × 1.15^k) + 1 ) / log 1.15 )` (the "Buy max" button).
- Coins a second = sum over kinds of `rate × owned × 2^(milestones passed)`, times `1 + 0.1 × moonstones`.
- A right answer: coins `+ max(6, burst seconds × coins a second)` and magic `+ 30 s` (magic holds at most 10 minutes).
  Burst seconds start at 20; the three Quick brew upgrades (2,000 / 200,000 / 20 million coins) make it 30, 40, 60 (now 18 ranks, up to 75 minutes: `QUICK_BREWS`).
- Floating "+coins" (29 Nov): each owned kind sends up a "+N" of what it sold, more often the more it owns (`src/games/potion/Floaters.tsx`);
  a right answer sends up a big burst number and a shower of coins. Looks only.
- With magic above 0 the shop sells at full speed and uses 1 second of magic per second. Without magic (or with the game
  closed) it sells at 1% of full speed, for at most 8 hours after the magic ran out, so a weekend counts as one night.
- New shop: total moonstones = `floor( cube root( all-time coins / 100,000 ) )`; a new shop gives the difference from the moonstones you
  already have. Coins, makers and Quick brew upgrades reset; moonstones and achievements stay. The new shop button only lights up when it
  would at least add 10 moonstones and at least double your moonstones (the simulator's rule), and says how many moonstones you'd get.
- A cube root means 8 times the coins for twice the moonstones, so each new shop needs more growing than the last: the game slows
  gently instead of running away (Pecorella part III).

**What the simulator shows** (4 answers a minute, 15-minute sessions, 3.5 a week, one term = 35 sessions):

| Pupil | 1st new shop | Spell library | Floating tower | New shops in a term |
|---|---|---|---|---|
| Typical: 80% right | session 6 | 10 | 22 | 6 |
| 60% right | 8 | 12 | 27 | 5 |
| 2 answers a minute | 11 | 16 | 35 | 3 |
| 2 sessions a week | 6 | 10 | next term | 3 |
| Keen: 6 a minute, 90% right | 4 | 4 | 12 | 6 |

- First little cauldron after 6 right answers. Something new to buy every few answers in the first session.
- **Answering matters most.** Earlier tries let the shop run for 20 minutes per answer, or at 5% speed while closed: then
  60% right progressed almost as fast as 80% right, so maths didn't count. At 1% speed, 8 hours closed is worth about 5
  minutes of full speed: nice to come back to, never the main way to grow. With 30 s of magic per right answer (15 s before 29 Nov), effort and accuracy both show, but a pupil at
  60% still gets on (the focus keeps questions at their level, so most pupils are near 80%).
- Largest number in a typical term: about 11 trillion coins; keen pupils about 300 trillion. Plain numbers are fine.
- **To tune before building:** the keen pupil snowballs (over 900 moonstones in a term). If that looks too fast in playtesting, give
  each moonstone 5% instead of 10%, or use a 4th root.

## 4. How maths feeds in

- The question pop-up sits at the side of the shop and is always there: answer, see the burst fly into the shop, next question.
  The shop scene keeps moving beside it, so it feels like a game, not a worksheet.
- Questions come from the pupil's focus (way A, `makeFocusPack`), shown in the shared `QuestionModal` style (ready to type, 1 to
  4 keys). A wrong answer gives no coins, shows the right answer with its "why", and the next question comes. Only the first
  answer counts.
- **Wizard's challenge (live, PR #1001):** the old wizard pops in every 4 minutes (first visit 2 minutes into a new shop) and waits
  45 seconds in his own gold bubble. A right answer to his question pays the usual burst plus 7 times full speed for 30 seconds
  (at least 90 coins); the server checks his visit by its own clock. As first planned: right = the shop
  works 7 times as fast for 30 seconds. It's optional and a wrong answer costs nothing.
- **Number sense on screen:** totals in words ("1.4 billion"), a "pays for itself in about 40 s" line on each maker, and the
  next-step line ("Best buy: Herb garden. It pays for itself fastest."). Never needed to play, always there to notice.
- Too-fast answers (under 1 s) are marked but give no coins, so guessing doesn't pay.

## 5. Design (docs/game-guide/1-design.md)

1. **Big goal:** build a Floating tower (about 6 weeks for a typical pupil). After that: more new shops for the Grand wizard badges and
   shop decorations and shop fronts bought with moonstones (**not built**, planned in POTION-DECOR-PLAN.md; spending never slows the shop because speed comes from moonstones earned). Live since: Coins a second and Most moonstones boards, the Potion Shop Trophy and class quests (section 7).
2. **Season game?** No. Power piles up, but nobody is compared on it (no coins board), so late joiners don't fall behind anyone.
   The shop is kept for good; opening a new shop is the game's own reset (James chose this, 28 Nov).
3. **Play a day:** no limit (it's maths practice). Hub points are capped (below). No Unlimited turns switch needed.
4. **Progress bars:** "Next: Mushroom cellar" bar (coins towards the next new kind), the road of 8 kinds as the big-goal bar,
   magic shown as a glowing potion bottle filling and emptying.
5. **Achievements and points:**

   | Name | For (pupil words) | Measure | Number | Who gets it | Kept at New Season |
   |---|---|---|---|---|---|
   | First brew | Buy your first little cauldron | `kinds` | 1 | nearly all, day 1 | yes |
   | Mushroom picker | Grow a mushroom cellar | `kinds` | 3 | most, day 1 to 2 | yes |
   | Bubble trouble | Grow a bubbling still | `kinds` | 5 | most, week 2 | yes |
   | First new shop | Start a new shop with moonstones | `new shops` | 1 | many, weeks 2 to 4 | yes |
   | Hard-working shop | Make a million coins in one shop | `best_shop` | 1,000,000 | most | yes |
   | Sky high | Build a Floating tower | `kinds` | 8 | some, weeks 3 to 10 | yes |
   | Grand wizard | New shop 5 times | `new shops` | 5 | few | yes |

   **Hub points** through `add_game_points`: 1 point for every 3 right answers (was 5 until 29 Nov), at most 10 a day from this game; 3 for each new
   kind the first time; 5 for a new shop. All inside the shared 40-a-day cap. A finished session (on leaving or 10 answers) writes a
   `scored_games` row so it counts as effort.
6. **Home card:** a crooked little potion shop in a misty forest, cauldrons bubbling with glowing colours, bottles on every shelf, a cat on the counter, painted in
   the hub's card style. Prompt in `docs/POTION-ART-PLAN.md` (live, PR #999).
7. **Guide for new players:** the shop cat, "Pip", copying Star Trader's Bolt.

   | Moment | What the game does | Why a child gets stuck | Fix |
   |---|---|---|---|
   | First open | Pip the cat: "Answer to give your shop magic!" points at the question | doesn't know where to start | the question is lit up first |
   | 5 right answers | "You can buy a little cauldron!" points at it | doesn't see the shop | glow on the first thing they can afford |
   | Shop slows | Bottle empties, cauldrons bubble slowly | thinks it broke | "Your cauldrons need magic. Answer to speed them up!" |
   | New shop lights up | explains moonstones with the number they'd get | scared to lose the shop | "Your new shop grows faster: 2 times as fast!" |

8. **Learning design:** the maths is the move (no coins without answers); help ladder and show-why from the shared pop-up;
   help follows results (the pack); no clock on any question; mistakes table comes from the shared ladder's "why" lines.

**Lesson fit:** first 5 minutes: guided first go, 5 little cauldrons, first herb garden. Every visit saves. Solo, own shop.
**Teacher:** `progressColumns`: shop kind reached (1 to 8), new shops, right answers this week. `hardest` and `alerts` from the
shared answers. Reset a pupil's shop from the teacher panel (asks first): **not built**.

**Screen (James, 29 Nov 2026, "Room A").** The whole game is one painting of the wizard's workshop
(`art/paint/back/workshop.webp`, kept 16:9 so spots line up; blurred copy fills the rest of the window). Every kind owned
stands on its own spot (`SPOTS` in PotionGame.tsx: wide x/y/h and upright px/py/ph), with its count, its rising "+coins"
and a Buy button under it; the next kind shows as a grey shadow with its name and price. The big cauldron in the middle
sends up the question bubbles. Coins, rate, magic and "Pop a bubble" sit in the top-left panel. The title, How to play and
moonstones sit inside the painting, not in the blurred edges. On a wide screen (3:2 or wider) the makers list stays open
down the right of the room, over the round window, with the best buy at its top; on squarer and upright screens the best
buy and an "All makers" button sit at the bottom. Upright screens use their own spots.

## 6. Server, data and cost

- **Server is the boss.** The shop's state is `{ coins, allTime, owned[8], busy, magic, stones, savedAt }`. Coins only come
  from server-marked answers, magic time and slow-speed time, all of which the server can count, so the server works out the coins
  itself from `savedAt` to now (`advance(shop, to, freeUntil)` in `shared/potion/engine.ts`, the same function the browser uses to animate).
- **One request per answer** (way A, like Marble): `answer { slot, value, ms, buys[] }`. The server advances the shop to now,
  applies the buys in order (refusing any it can't afford), marks the answer, adds burst and magic, records it with
  `recordMathsAnswers`, saves, and sends back the new state and the next question. Buying between answers waits for the next
  answer (shown straight away in the browser, confirmed by the server); a "Save" also goes on leaving.
- Table as built: `potion_shops` (one row per pupil, holding the shop and its stored questions; pupils can't read it). Saves check a version
  number, so a second tab gets "moved" instead of overwriting.
- **At most 100 right answers a day** (`RIGHT_PER_DAY`, PR #1009, James 29 Nov): after that the function says `day-full`, buying still works,
  and slow speed runs on to the end of that NZ day without using up the 8 hours (PR #1051).
- **Cost:** 4 requests a minute a pupil. A class of 28 for 15 minutes is about 1,700 requests; 4 classes, 4 days a week is
  about 110,000 a month against the 500,000 allowance. Each request is small (one row read and written). If that's too many,
  send answers in fives (way B, browser marks then server checks), which cuts it to a fifth.

## 7. Stages

| Stage | What | Live? |
|---|---|---|
| H.1 | `shared/potion/` rules and config (costs, bulk buy, advance, new shop), tests, simulator reads the config | LIVE 29 Nov (PR #999; plan + simulator #995) |
| H.2 | Migration, server function, way A questions, saving, points, achievements | LIVE 29 Nov (PR #999) |
| H.3 | Screens: full-window shop scene, shop, pop-up, numbers in words, How to play | LIVE 29 Nov (PR #999) |
| H.4 | Guide for new players (Pip the cat), next-step line, first-time tips, teacher column; switch on | LIVE 29 Nov (PR #999, switched on for every class in #1000) |
| H.5 | Wizard's challenge | LIVE 29 Nov (PR #1001) |
| H.5 | Painted art (ComfyUI on JamesGaming), Bella voice, music | LIVE 29 Nov (PR #999) |
| H.5 | Moonstone decorations, and shop fronts to buy with moonstones | **not built**: planned in [POTION-DECOR-PLAN.md](POTION-DECOR-PLAN.md) |
| H.4 | Teacher "reset a pupil's shop" button | **not built** |

**Added after the plan (all live):**
- Bubbles from the big cauldron to get a question; doubled reward (20 s burst, 30 s magic); floating "+coins" (#1004, #1006).
- Smarter best buy: soonest paid back, counting the wait to afford it (#1006).
- Potion Shop Trophy for a 1st, 3rd and 6th new shop, and achievement pop-ups (#1001).
- Game boards: Coins a second (#1007) and Most moonstones (#1017).
- At most 100 right answers a day (#1009); the shop keeps selling to the end of that day (#1051).
- Class quests for Potion Shop (#1008); Master Brewer needs 101 questions a week (#1032).
- One full-screen wizard's workshop, "Room A" (#1020, #1021, #1022).
- Phones: coins bar (#1007), "Open it" fix (#1030), upright play and a smaller sideways coins box (#1060).
