# Honey Hive: plan (working title)

**Status: plan only, 29 Nov 2026 NZ. Nothing built.** Id `hive` (free), CSS prefix `.hv-`, function `hive`, migration number
`20261129093319` (re-run `node scripts/migration-numbers.mjs` before the first migration; it will be stale by then).
Simulator: `node scripts/hive-sim.mjs` (try `accuracy=0.6`, `answersPerMin=2`, `sessionsPerWeek=2`).

## The short version

- An **incremental (idle) game** for Years 3 to 6: grow a beehive from one bee to a huge honey empire. Numbers climb from tens to
  billions, so pupils meet **thousand, million, billion, trillion** in a place they care about.
- **Maths is the engine, not tapping.** There is no big tap-the-hive button (James, 28 Nov: "endless clicking won't be a big part").
  Each right answer gives a **burst of honey** (10 seconds of the hive's honey) and **15 seconds of nectar**: the hive only works
  while it has nectar. Stop answering and the bees finish their nectar (at most 10 minutes' worth) and rest.
- **Buy to grow:** 8 kinds of honey-makers, each dearer than the last; every one you own makes the next 15% dearer. Owning
  25, 50, 100, 150, 200 of a kind doubles that kind. "Busy bee" upgrades make each answer's burst bigger.
- **Swarm (the prestige reset):** start a new hive and earn **royal jelly**, which makes every future hive 10% faster per jar.
  A typical pupil swarms about every 2 weeks.
- **The big goal:** grow a **Sky orchard** (the 8th kind). A typical pupil (4 answers a minute, 80% right, 15 minutes on 3 or 4
  days a week) gets there in about 8 weeks; a keen one in about 4; a slow one carries on next term (the hive is kept).
- **Original game.** Only the genre's maths is reused (section 2). No name, art, wording or upgrade list from Cookie Clicker or
  any other game.
- **Teacher:** an "Other games" column (hives grown, answers today), the usual skill map and focus results from the answers.

## 1. Decisions

| Question | Recommendation | James chose |
|---|---|---|
| Theme and name | Honey Hive (bees, flowers, mānuka; cute, paintable, NZ) | (card) |
| Does the hive work while you're away? | Only its stored nectar: up to 10 minutes after you leave | (card) |
| Keep the hive for good or reset each school season? | Keep for good; swarming is the reset | (card) |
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
| Swarm Simulator, Trimps, Gooboo | GPL | Copying code would force the hub open source. Ideas only. |
| Kittens Game | "Wet Paws" licence: no derivatives | Do not reuse. |
| Universal Paperclips, Derivative Clicker | No open licence | Do not copy code. |
| Cookie Clicker and its clones on GitHub | Not open / copy its art and names | Avoid completely. |

**Decision: write our own small engine** in `shared/hive/` (about 100 lines of pure functions) from the published formulas
below. Ideas and formulas can't be copyrighted; code, art, names and wording can. Nothing is copied, so there is no licence
to carry. The balance theory comes from Anthony Pecorella's "The Math of Idle Games" (Kongregate, 2016):
[part I](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i),
[part II](https://www.gamedeveloper.com/game-platforms/the-math-of-idle-games-part-ii),
[part III](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii).

## 3. The economy maths

All numbers live in `shared/hive/config.ts` (today in `CONFIG` at the top of `scripts/hive-sim.mjs`).

**Honey-makers** (our own numbers; each tier costs about 13 to 15 times the last and makes about 7 times as much, so later kinds
pay back more slowly and the milestones matter):

| # | Kind | First costs | Honey a second each |
|---|---|---|---|
| 1 | Worker bee | 15 | 0.3 |
| 2 | Flower patch | 200 | 3 |
| 3 | Clover meadow | 3,000 | 24 |
| 4 | Mānuka grove | 40,000 | 160 |
| 5 | Honey press | 600,000 | 1,100 |
| 6 | Wax workshop | 9 million | 8,000 |
| 7 | Pollen tower | 100 million | 55,000 |
| 8 | Sky orchard | 1.2 billion | 400,000 |

**Formulas** (b = first cost, k = how many you own, n = how many to buy, h = honey you have):
- Next one costs `b × 1.15^k`.
- Buying n costs `b × 1.15^k × (1.15^n − 1) / 0.15` (the "Buy 10" button).
- Most you can afford: `floor( log( h × 0.15 / (b × 1.15^k) + 1 ) / log 1.15 )` (the "Buy max" button).
- Honey a second = sum over kinds of `rate × owned × 2^(milestones passed)`, times `1 + 0.1 × royal jelly`.
- A right answer: honey `+ max(3, burst seconds × honey a second)` and nectar `+ 15 s` (nectar holds at most 10 minutes).
  Burst seconds start at 10; the three Busy bee upgrades (2,000 / 200,000 / 20 million honey) make it 15, 20, 30.
- The hive makes honey only while nectar is above 0, and uses 1 second of nectar per second.
- Swarm: total royal jelly = `floor( cube root( all-time honey / 100,000 ) )`; a swarm gives the difference from the jelly you
  already have. Honey, makers and Busy bee upgrades reset; jelly and achievements stay. The swarm button only lights up when it
  would at least add 10 jars and at least double your jelly (the simulator's rule), and says how many jars you'd get.
- A cube root means 8 times the honey for twice the jelly, so each swarm needs more growing than the last: the game slows
  gently instead of running away (Pecorella part III).

**What the simulator shows** (4 answers a minute, 15-minute sessions, 3.5 a week, one term = 35 sessions):

| Pupil | 1st swarm | Wax workshop | Sky orchard | Swarms in a term |
|---|---|---|---|---|
| Typical: 80% right | session 8 | 13 | 28 | 5 |
| 60% right | 11 | 18 | not yet | 3 |
| 2 answers a minute | 15 | 25 | not yet | 2 |
| 2 sessions a week | 8 | 13 | next term | 2 |
| Keen: 6 a minute, 90% right | 5 | 8 | 16 | 6 |

- First worker bee after 5 right answers. Something new to buy every few answers in the first session.
- **Answering matters most.** Earlier tries let the hive run for 20 minutes per answer: then 60% right progressed as fast
  as 80% right, so maths didn't count. With 15 s of nectar per right answer, effort and accuracy both show, but a pupil at
  60% still gets on (the focus keeps questions at their level, so most pupils are near 80%).
- Largest number in a typical term: about 1.4 trillion honey; keen pupils about 140 trillion. Plain numbers are fine.
- **To tune before building:** the keen pupil snowballs (jelly 570 by session 26). If that looks too fast in playtesting, give
  each jar 5% instead of 10%, or use a 4th root.

## 4. How maths feeds in

- The question pop-up sits at the side of the hive and is always there: answer, see the burst fly into the hive, next question.
  The hive scene keeps moving beside it, so it feels like a game, not a worksheet.
- Questions come from the pupil's focus (way A, `makeFocusPack`), shown in the shared `QuestionModal` style (ready to type, 1 to
  4 keys). A wrong answer gives no honey, shows the right answer with its "why", and the next question comes. Only the first
  answer counts.
- **Queen's challenge (stage 5):** now and then the queen visits; tap her for one more question from the pack: right = the hive
  works 7 times as fast for 30 seconds. It's optional and a wrong answer costs nothing.
- **Number sense on screen:** totals in words ("1.4 billion"), a "pays for itself in about 40 s" line on each maker, and the
  next-step line ("Best buy: Flower patch. It pays for itself fastest."). Never needed to play, always there to notice.
- Too-fast answers (under 1 s) are marked but give no honey, so guessing doesn't pay.

## 5. Design (docs/game-guide/1-design.md)

1. **Big goal:** grow a Sky orchard (about 8 weeks for a typical pupil). After that: more swarms for the Golden hive badges and
   hive decorations bought with royal jelly (stage 5).
2. **Season game?** No. Power piles up, but nobody is compared on it (no honey board), so late joiners don't fall behind anyone.
   The hive is kept for good; swarming is the game's own reset. (Card for James.)
3. **Play a day:** no limit (it's maths practice). Hub points are capped (below). No Unlimited turns switch needed.
4. **Progress bars:** "Next: Clover meadow" bar (honey towards the next new kind), the road of 8 kinds as the big-goal bar,
   nectar shown as a honey jar filling and emptying.
5. **Achievements and points:**

   | Name | For (pupil words) | Measure | Number | Who gets it | Kept at New Season |
   |---|---|---|---|---|---|
   | First buzz | Buy your first worker bee | `kinds` | 1 | nearly all, day 1 | yes |
   | Meadow maker | Grow a clover meadow | `kinds` | 3 | most, day 1 to 2 | yes |
   | Busy hive | Grow a honey press | `kinds` | 5 | most, week 2 | yes |
   | First swarm | Start a new hive with royal jelly | `swarms` | 1 | many, weeks 2 to 4 | yes |
   | Hard-working bees | Make a million honey in one hive | `best_hive` | 1,000,000 | most | yes |
   | Sky high | Grow a Sky orchard | `kinds` | 8 | some, weeks 4 to 10 | yes |
   | Golden hive | Swarm 5 times | `swarms` | 5 | few | yes |

   **Hub points** through `add_game_points`: 1 point for every 5 right answers, at most 10 a day from this game; 3 for each new
   kind the first time; 5 for a swarm. All inside the shared 40-a-day cap. A finished session (on leaving or 10 answers) writes a
   `scored_games` row so it counts as effort.
6. **Home card:** a round straw hive in a sunny mānuka garden, bees carrying glowing honey drops, a jar overflowing, painted in
   the hub's card style. Prompt in `docs/HIVE-ART-PLAN.md` (stage 5).
7. **Guide for new players:** a bee guide, "Bumble", copying Star Trader's Bolt.

   | Moment | What the game does | Why a child gets stuck | Fix |
   |---|---|---|---|
   | First open | Bumble: "Answer to give your bees nectar!" points at the question | doesn't know where to start | the question is lit up first |
   | 5 right answers | "You can buy a worker bee!" points at it | doesn't see the shop | glow on the first thing they can afford |
   | Hive stops | Jar empties, bees sit down | thinks it broke | "Your bees need nectar. Answer to wake them!" |
   | Swarm lights up | explains jelly with the number they'd get | scared to lose the hive | "Your new hive grows faster: 2 times as fast!" |

8. **Learning design:** the maths is the move (no honey without answers); help ladder and show-why from the shared pop-up;
   help follows results (the pack); no clock on any question; mistakes table comes from the shared ladder's "why" lines.

**Lesson fit:** first 5 minutes: guided first go, 5 worker bees, first flower patch. Every visit saves. Solo, own hive.
**Teacher:** `progressColumns`: hive kind reached (1 to 8), swarms, right answers this week. `hardest` and `alerts` from the
shared answers. Reset a pupil's hive from the teacher panel (asks first).

## 6. Server, data and cost

- **Server is the boss.** The hive's state is `{ honey, allTime, owned[8], busy, nectar, jelly, savedAt }`. Honey only comes
  from server-marked answers and from nectar time, both of which the server can count, so the server works out the honey
  itself from `savedAt` to now (`advance(state, seconds)` in `shared/hive/`, the same function the browser uses to animate).
- **One request per answer** (way A, like Marble): `answer { slot, value, ms, buys[] }`. The server advances the hive to now,
  applies the buys in order (refusing any it can't afford), marks the answer, adds burst and nectar, records it with
  `recordMathsAnswers`, saves, and sends back the new state and the next question. Buying between answers waits for the next
  answer (shown straight away in the browser, confirmed by the server); a "Save" also goes on leaving.
- Tables: `hive_state` (one row per pupil), `hive_questions` (stored questions, pupils can't read), `hive_swarms` (log).
- **Cost:** 4 requests a minute a pupil. A class of 28 for 15 minutes is about 1,700 requests; 4 classes, 4 days a week is
  about 110,000 a month against the 500,000 allowance. Each request is small (one row read and written). If that's too many,
  send answers in fives (way B, browser marks then server checks), which cuts it to a fifth.

## 7. Stages

| Stage | What | Live? |
|---|---|---|
| H.1 | `shared/hive/` rules and config (costs, bulk buy, advance, swarm), tests, simulator moved to read the config | no |
| H.2 | Migration, server function, way A questions, saving, points, achievements | no |
| H.3 | Screens: full-window hive scene, shop, pop-up, numbers in words, How to play; drawn stand-ins | no |
| H.4 | Guide for new players (Bumble), next-step line, first-time tips, teacher column; switch on for one class | no |
| H.5 | Queen's challenge, jelly decorations, painted art (ComfyUI on JamesGaming), Bella voice, music; switch on for all | no |
