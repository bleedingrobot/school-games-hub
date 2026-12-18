# Paper Boat (id `boat`)

**Status (19 Dec 2026 NZ):** built, painted, music added and switched on for pupils in one PR (#1441). Redesign with 15 daily voyages and the pearl Storm run: see "Voyages and the Storm run" below.

James, 19 Dec 2026 NZ: "Let build 18 Paper Boat", game 18 on the "More reusable games" shortlist (https://claude.ai/artifact/1XwYtWLXDh5Je4gEY4QMG2), the same treatment as Citty, Snack Hole and KleptoKitty: build, paint, music, switch on, all the way to live. Name kept: **Paper Boat**.

## Where it comes from (licence)

Paper Boat by heybono, https://github.com/heybono/paper-boat, **MIT licence** ("Copyright (c) 2026 heybono"), copy in `src/games/boat/river/LICENSE-paper-boat.txt`; credited in How to play. One HTML file with no assets: everything is made in code. Its script is moved almost line for line into `river/river.ts` (`// @ts-nocheck`, typed through `river/RiverCanvas.tsx`): the GLSL water (domain-warped noise, rain rings, neon signs and their reflections, lantern lights, whirlpools), the spawning rows, steering (drag, mouse, arrows/A D), scoring (distance × 10 + lanterns 25 + 5 a combo step, fireflies 10), three hits sink the boat, the speed curve, and the WebAudio sounds (rain, drops, chimes, bump, sinking), now on the hub's shared sound player. Taken out: its own title/HUD/mute DOM (React now), demo and capture modes, best score in localStorage (the save keeps it).

## How the maths gets in

Older-pupil route, **way A** (copied from KleptoKitty): the `boat` function makes every question from the pupil's focus and marks it. Nothing stops the boat mid-dodge: maths sits at stops.

| Moment | When | Right answer | Wrong answer |
|---|---|---|---|
| **Bail out!** (`bail`) | three bumps sink the boat (the original ended the sail) | back up with one drop left, 2 s safe, the water just ahead cleared | the card stays: try again (a new question) or End the sail |
| **Lock gate!** (`lock`) | a canal lock gate crosses the stream after 30 s, then every 45 s of sailing; the boat stops at it | +5 lanterns and 15 s of calmer water | the gate opens anyway |
| **Lantern bonus!** (`bonus`) | the results card after a sail with lanterns (once) | that sail's lanterns doubled | Sail again as normal |
| **Buy it!** (`shop`) | every Boat Shed look (10 paper boats, 25 to 480 lanterns from voyages) | bought and sailed | lanterns kept |

A **voyage** (`VISIT_QUESTIONS` = 5 maths moments) gives 2 points + 1 per right answer (inside 40 a day). Every number is in `shared/boat/config.ts`.

## Design answers (docs/game-guide/1-design.md)

1. **Big goal:** beat your best score, buy all 10 boats, achievements + the Golden Boat Trophy.
2. **Season game?** No. 3. **Play a day:** no limit (points stop at 40). 4. **Progress:** five dots (this voyage), best score and lanterns on the title.
5. **Achievements:** First Voyage, Bail Out, Lock Keeper (5), Lantern Bonus (10), Boat Builder (5), Unsinkable (25), Old Salt (25 voyages), Rainy Days (10 days). Trophy: **Golden Boat Trophy**, a voyage on 20 different days.
6. **Home card:** a paper boat on a flooded neon street with floating lanterns (docs/boat-art/config.json).
7. **Guide:** 4-card welcome (Bella), Skip, "Replay the guide" in How to play.
8. **Learning design:** maths at stops, never mid-dodge; Help me and Hear it from the shared pop-up; nothing ranks by maths.

**Teacher:** on/off switch (starts on), Maths column line, Progress tab "voyages" column. **Class quests:** Sail Day (1 voyage on 5 of 7 days), Sail Week (5 voyages).

## Voyages and the Storm run (redesign, 19 Dec 2026 NZ)

James: "redesign paper boat with 15 levels that unlock daily as well as the current mode, the endless mode made it too easy to buy the boat upgrades, so perhaps a different currency for that mode? With different rewards?"

- **15 voyages** (`src/games/boat/river/levels.ts`): fixed water from a seed (the same every try), a set length to a **harbour** (a jetty with bunting), speed and bump density from start to harbour, 0 to 4 lock gates spread evenly, grates from voyage 3, whirlpools from 7. Voyage 1 is about 55 s, voyage 15 about 95 s. River rows are laid by distance, not time, so the layout doesn't depend on the screen or the speed.
- **Opening:** voyage 1 open; reaching the harbour of the newest voyage opens the next, at most one a NZ day (`stash.open`/`openedOn`, KleptoKitty's rule).
- **Stars:** reach the harbour; catch half the voyage's lanterns (`LANTERN_SHARE`; lock-gate lanterns don't count towards it); 1 bump or none (`MOST_BUMPS`). An autopilot test-sail of all 15 (inside the bumps: 1-2 bumps early, up to 9 late; caught 50-75% of 66-245 lanterns; 56-93 s) set these.
- **Lanterns only from voyages:** a voyage pays the lanterns past your best on it plus `STAR_LANTERNS` (10) a new star, so replays can't farm. The Lantern bonus doubles that pay. Boat prices went up by about 1.6 (25 to 480, 1,780 in all): a good player has them all near the end of the 15.
- **Storm run** = the original endless mode. Pickups are drawn as **pearls** (blue light), its lock gates give 5 pearls, the bonus doubles pearls. Pearls buy the Boat Shed's second tab: **6 flags** (60 to 400 pearls, on the mast over the boat's own flag) and **6 wakes** (80 to 500, a coloured foam trail), drawn in code, so nothing to paint.
- Old saves keep lanterns, boats and best score; voyages start at 1. Maths is unchanged (server, migration, achievements untouched). The pupil-facing 5-dot line now says "Maths: n of 5" so it doesn't clash with voyages (the server and teacher pages still call a set a voyage).

## Server, data and cost

Migration `20261219063814_boat.sql` (copied from KleptoKitty's): `boat_saves` (`stash` = `{ text }`: lanterns, best, sails, longest, looks, wear; + tallies bail/lock/bonus/shop/visits/days), `boat_visits` (closed over 60 days deleted), `boat_enabled`, `teacher_set_boat`, hub hooks, 8 achievements, the trophy, Progress tab block, class quests. Function `supabase/functions/boat/` (rules `shared/boat/server.ts`). The stash saves after each sail, bonus and buy.

## Stages

1. River port, lock gates, bail-outs, Boat Shed, screens ✓
2. Server, migration, tests ✓
3. Paintings (docs/BOAT-ART-PLAN.md) and music on JamesGaming
4. Go live with the code switch off, check, switch on

Preview: `PREVIEW=boat npx vite --config vite.game-preview.config.ts` (in dev, `window.__pb` is the river's state).
