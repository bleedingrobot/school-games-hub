# Deep Salvage (id `salvage`): plan

**Status (20 Dec 2026 NZ):** live (PR #1465). Switched on for pupils in the switch-on PR. Art still stand-in until painted on the gaming PC.

James, 20 Dec 2026 NZ: build Deep Salvage (re-picked for fun from the open source list, `docs/handover/open-source-games.md`). "Stop trying to build the maths into the games, it's just going to use the ladder": maths is ladder questions on top, like Snack Hole and Paper Boat.

## Where it comes from (licence)

Deep Salvage by Brombach Technologies GmbH (oryn.dev), https://github.com/oryn-dev/babylonjs-submarine-game, **MIT licence**, copy in `src/games/salvage/sea/LICENSE-deep-salvage.txt`; credited in How to play. Its models and music are the maker's own work (MIT), sand and rock textures are Poly Haven CC0, eight sounds are CC0 (OpenGameArt SoundFX Library), the Rubik font is OFL (not copied: the hub's own fonts are used). Its `ASSETS.md` is copied as `src/games/salvage/sea/ASSETS.md`.

- **Engine:** Babylon.js (Apache 2.0) and Havok physics (MIT), pinned versions, loaded only when the game opens. James OK'd adding Babylon.js on a question card (20 Dec 2026).
- **GSAP** (its own "standard" licence, not open source) is taken out: the few fades and pops use a tiny tween helper (`sea/oryn/juice.ts`).
- Taken out: the Oryn bridge (metrics for its editor), its own saves (the hub's save keeps it), its own sound mute and settings screen (the hub's sound button).

## The short version

- Steer a little yellow submarine along a reef and down a trench, find wrecks with sonar, grab cargo with the arm, dock at the ship to sell it, and upgrade the sub (hull, battery, lights, sonar, arm, hold) to dive deeper. Six wrecks with logbook pages, and an ending 229 m down: light the lantern of the old station.
- Maths sits at stops, never mid-steer, as four maths moments (way A, copied from Paper Boat): each a question from the pupil's own ladder focus, made and marked by the `salvage` server function.
- A **trip** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer, inside 40 a day.

## How the maths gets in

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Workshop!** (`upgrade`) | every upgrade bought on the ship | fitted | credits kept, try again with a new question |
| **Appraisal!** (`appraise`) | docking with a haul to sell | the haul pays 50% more (`APPRAISE_BONUS`) | normal price |
| **Emergency winch!** (`winch`) | power runs out or the hull gives out | the finds stay in the basket and are sold | they slip out and lie where they were found (the original rule) |
| **Recharge!** (`recharge`) | a Recharge button shows once a dive when the battery is under 30% (`RECHARGE_BELOW`) | +40% battery (`RECHARGE_AMOUNT`) | nothing |

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** all six logbook pages, every upgrade, light the lantern (about 30 to 60 minutes of play), then keep diving for the rest of the cargo; achievements and the Golden Helmet Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (points stop at 40). 4. **Progress:** gauges (depth, battery, hull, hold), Logbook n/6 and five dots for the trip's maths.
5. **Achievements:**

   | Name | For | Measure | Number | Tier |
   |---|---|---|---|---|
   | First Salvage | Finish your first trip (5 maths moments). | salvage_visits | 1 | 1 |
   | Mechanic | Fit 5 upgrades in the workshop. | salvage_upgrade_maths_right | 5 | 1 |
   | Sharp Eye | Win 10 appraisals. | salvage_appraise_maths_right | 10 | 2 |
   | Saved by the Winch | Winch your finds up safely 3 times. | salvage_winch_maths_right | 3 | 2 |
   | Full Charge | Recharge the battery 10 times. | salvage_recharge_maths_right | 10 | 2 |
   | Sea Days | Dive on 10 different days. | salvage_days | 10 | 2 |
   | Master Mechanic | Fit 18 upgrades. | salvage_upgrade_maths_right | 18 | 3 |
   | Deep Diver | Finish 25 trips. | salvage_visits | 25 | 3 |

   Trophy: **Golden Helmet Trophy**, a trip on 20 different days.
6. **Home card:** a little yellow submarine with its lamps on over a coral reef and a sunken wreck, light rays from above (docs/salvage-art/config.json).
7. **Guide:** the original's step-by-step tips on the first dive (drive, grab the first crate, ping the sonar, dock and sell), plus a 4-card welcome read by Bella, Skip, and "Replay the guide" in How to play.
8. **Learning design:** maths at stops, never mid-steer; Help me and Hear it from the shared pop-up; a wrong answer shows the right one; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "trips" column. **Class quests:** Dive Day (1 trip on 5 of 7 days), Dive Week (5 trips).

## Server, data and cost

Migration `20261220161837_salvage.sql` (copied from Paper Boat's): `salvage_saves` (`stash` = `{ text }`: credits, upgrades, pages, cargo sold; + tallies upgrade/appraise/winch/recharge/visits/days), `salvage_visits` (closed over 60 days deleted), `salvage_enabled`, `teacher_set_salvage`, hub hooks, 8 achievements, the trophy, Progress tab block, class quests. Function `supabase/functions/salvage/` (rules `shared/salvage/server.ts`). The stash saves after each dock, upgrade and page. About one request a maths moment plus one save a dock: under 100 a pupil a lesson.

## Stages

1. Port the sea (Babylon.js), screens, maths moments
2. Server, migration, tests
3. Paintings (docs/SALVAGE-ART-PLAN.md) on JamesGaming
4. Go live with the code switch off, check, switch on

Preview: `PREVIEW=salvage npx vite --config vite.game-preview.config.ts`.

**10 dives a day** (James, 21 Dec 2026): a pupil can start at most `DIVES_A_DAY` (10) dives each NZ day (opening the game starts
one, then each Dive from the ship). The sea counts them in its save (`day {date, n}`, kept when a new voyage starts); the
server's `load` sends `turns` (10, 20 on a Double Turns Day, null on Unlimited today, via `turnDay`) and `today`. Used up: the
ship's Dive button is locked with a moon note. Deep Salvage is in `UNLIMITED_GAMES` (label "dives").
