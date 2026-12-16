# Star Trader quests 16 to 20: plan

16 Dec 2026. James asked for more Star Trader content and picked "Quests 16-20 plan" (question card, 16 Dec 2026). All 15 quests (three sets) and the flight update (junk runs, dogfights, flee chase, bounty board) are live, so keen pupils have nothing new to chase.

**Status:** James OK'd all five (question card, 17 Dec 2026 NZ). Stories ([stories.json](stories.json)), voices, paintings ([docs/stories-art/trader-quests-4.json](../../stories-art/trader-quests-4.json), one try each on the gaming PC) and R.1 to R.4 built together in one PR (migration `20261217071611_trader_quest_ace.sql`).

**How it was built (differences from the first draft below):**
- **Nibs:** each finished junk run (flown, or Bolt flying) ticks its planet and adds what it scooped up, at least `NIBS_RUN_PARTS` (4), to the bin, so the three runs always fill the 12-part bin (no extra runs, no small-ship size). A run starts on arrival, or from the Quests tab's button if you were already there.
- **Postie Pemberton:** the parcels come with the quest (no pick-up, no holds); six `checkpoint` steps with `parcel: true`, any order, then back to the Star Post office.
- **Doctor Ziggy:** a new `visited` list in the save (planets landed on by a jump, from now on). Planets landed on before this went live count as new once. With fewer than 4 never-visited planets left when taken (`anyNew`), any planet new to the survey counts.
- **Sheriff Dusty:** the twins are quest fights that zigzag like a wanted pirate (`Fight.style`). A loss or getting away leaves the twin at the same planet to try again (the "hides one planet along" idea was left out: quest planets are fixed per school).
- **Admiral Vega:** ordered; she waits at Rust-Beard's hideout. Rust-Beard uses the F.5 three-phase boss fight.
- **Golden Comet** now waits for the first fifteen only (`FIFTEEN`); the **Rainbow Ring** (`SystemDesign.rainbow`, server only) is a glowing gold-to-violet ring round the sun in the Forge.
- **Voices:** Nibs `af_jessica`, Pemberton `bm_daniel` (en-gb), Ziggy `af_river`, Dusty `am_liam`, Vega `af_aoede`.

The earlier sets are in [../trader-quests/PLAN.md](../trader-quests/PLAN.md), [../trader-quests-2/PLAN.md](../trader-quests-2/PLAN.md) and [../trader-quests-3/PLAN.md](../trader-quests-3/PLAN.md). Everything there still holds (fixed planets per school, one quest at a time, gold rings, Bolt's next stop, gentle quest fights with the Navy laser lent, drop any time, a quest a day, teachers can open any quest).

## 1. The short version

- **Five more quests**, 16 to 20, on the Quests tab under a fourth heading, **"🚀 Ace quests"**. Quest 16 opens the day after quest 15 (Queen Coralia) is finished, then one a day.
- **No new maths** (James, 3 Dec 2026, for quests 11 to 15, kept here). The quests are story and gameplay goals; the game's usual maths moments (fuel, trades, laser rounds, junk gates) carry on as everywhere.
- **This set is built on the flight update** (F.1 to F.6): junk runs, real dogfights, the flee chase and Wanted pirates. Quests 1 to 15 were made before flying existed, so none of them uses it. "Let Bolt fly" still works on every run and fight.
- **Rewards 2,600 to 3,500** (about 15,000 for all five), a keepsake each and 2 hub points each.
- **Star Quest Ace** for all twenty: an achievement, a season trophy, and a **Rainbow Ring** for the Star Forge system that can't be bought.

## 2. The five quests

| # | Quest | Giver | New rule | What you do | Reward |
|---|---|---|---|---|---|
| 16 | Nibs and the Junk Belt | Nibs, a scrap-rabbit mechanic | **Junk runs on purpose** | Fly three junk runs through the Junk Belt (three marked planets); salvage crates picked up on the runs fill Nibs's "parts bin" meter (12 parts, 8 on a small ship). Hitting rocks only slows you, it never fails the quest | 2,600 |
| 17 | Postie Pemberton's Big Round | Postie Pemberton, a snail space-postie | **Any-order deliveries** | Six parcels go to six planets, each named on its parcel. Deliver them in any order; the star map shows all six gold rings at once. Bolt suggests a short order but never forces one | 2,800 |
| 18 | Doctor Ziggy's Sky Survey | Doctor Ziggy, a stargazing jellyfish | **Explore** | Land on four planets you have never visited (any four). Each adds a page to Ziggy's star atlas with that planet's painting. If you've been everywhere, Ziggy names four far planets instead | 3,000 |
| 19 | Sheriff Dusty and the Sneaky Twins | Sheriff Dusty, a cactus sheriff | **Chase them down** | The Sneaky Twins (two Wanted-style pirates) try to run. Each is a dogfight where they try to flee: stay on their tail until their hull is gone. If one gets away it hides at the next planet along, ringed gold | 3,200 |
| 20 | Rust-Beard's Last Stand | Admiral Vega, the Star Navy admiral | **Boss finale** | Three Rust-Beard lookouts guard his hideout (three gentle fights, one per planet). Then the full Rust-Beard boss with all three phases in real flying, at his hideout across the map. Win and Rust-Beard is locked up for good | 3,500 |

### Why these
- Each quest plays differently, and four of the five use the flying that came after the quests.
- Nothing needs a new maths screen; every number on screen is a counter.
- The finale closes the Rust-Beard story from quests 10 and 15.

## 3. What's new in the rules (R.1)

1. **Order:** five more `QUESTS` entries after Coralia: `nibs`, `pemberton`, `ziggy`, `dusty`, `vega`, and an `ACE_SET`. Star Quest Hero stays on `HERO_SET`.
2. **Quest 16, `junk` step:** landing on each of the three Junk Belt planets starts a junk run (normal `junkRun` plan, gates as usual). Crates from `settleRun` add to `QuestState.parts`; the step ticks at the target. If three runs fall short, the next jump starts another run until the bin is full.
3. **Quest 17, `parcels` step:** one step with six planets; `QuestState.dropped` lists the ones delivered. Landing on any listed planet delivers that parcel. Parcels are quest cargo (a number), not goods, so they never take holds.
4. **Quest 18, `explore` step:** counts landings on planets not in the save's visited list (a new `visited` list; old saves start empty, so every planet counts as new, which is fine). Fallback: four planets 10 or more squares from home.
5. **Quest 19, `pirate` steps with `flees: true`:** the dogfight plan gets a flee timer for the pirate; if it gets away the step moves to the next planet along and rings it. Gentle like all quest fights.
6. **Quest 20:** three `pirate` steps (tier 1 lookouts), then a `pirate` step `boss: 'rustbeard'` using the F.5 Rust-Beard phases. A loss is gentle and keeps the lookouts beaten.
7. **Planets:** `questPlanets` gives quests 16 to 20 their own planets without moving quests 1 to 15's (the test checks this, as in the last two sets).
8. **Tests** folded into `shared/trader/quests.test.ts` (the trader test budget is full).

## 4. Art and voices

- **Paintings (R.0, gaming PC, one try per picture first, then repaint only weak ones):** 5 giver portraits, 25 story pages, the Star Quest Ace trophy, the Rainbow Ring, the Sneaky Twins and Rust-Beard's hideout. About 34.
- **Voices:** a Kokoro voice for each giver, none used by quests 1 to 15.
- **Painted moments:** parts flying into Nibs's bin; parcels stamped "Delivered!" on a postcard strip; atlas pages flipping in; a "CAUGHT" stamp on each twin's poster; the finale's cell door clanging shut with all twenty givers cheering.
- **Keepsakes:** Golden spanner (Nibs), Postie's stamp (Pemberton), Star atlas (Ziggy), Sheriff's star (Dusty), Navy medal (Vega).

## 5. The capstone: Star Quest Ace

- Achievement `trader-quest-ace` (all twenty, ever) and season trophy `trader-quest-ace` (migration).
- **Rainbow Ring:** a ring around the pupil's Star Forge planet, gold to violet, can't be bought, added when all twenty are done. Kept through New Season like the Golden Comet.

## 6. Stages

| Stage | What | Size |
|---|---|---|
| **R.0** | Stories (stories.json) and paintings on the gaming PC | Medium |
| **R.1** | Rules and server: five quests, `junk`, `parcels`, `explore`, fleeing pirates, boss step, quest state, planets, tests | Large |
| **R.2** | Quests tab "🚀 Ace quests", step lines and meters, Bolt lines, star map rings, painted moments, preview tools | Large |
| **R.3** | Stories in the game with voices, 📖 shelf | Small |
| **R.4** | Keepsakes, points, Star Quest Ace achievement and trophy, Rainbow Ring, What's new line | Medium |

As with quests 11 to 15, R.1 to R.4 can go live together in one PR so the rules never go live without their screens.

## 7. Risks and checks

- **Maths-off classes:** junk runs always steer well, so crates still come; the targets are reachable with Let Bolt fly (checked in the test).
- **Postie's six planets** are each within one full tank of another, so no order strands a pupil.
- **Fleeing twins on a slow ship:** the flee timer is longer for slow ships, and a getaway only moves the twin one planet.
- **The boss on a Flea:** gentle loss, lookouts stay beaten, Navy laser lent, 20-hull patch between phases as in Coralia's waves.

## 8. Open questions for James

1. Are these five the right quests, or swap any?
2. Capstone reward: Rainbow Ring for the Forge, or something else?
