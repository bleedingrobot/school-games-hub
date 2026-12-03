# Star Trader flight: junk runs and pirate fights with real flying

3 Dec 2026. James asked for ideas to make Star Trader's space junk and pirate fights more fun, with real ship movement, borrowing mechanics from other game genres, while keeping maths central and never stalling the action. The brainstorm page is https://claude.ai/artifact/FbBLfHtWhBRrijvH8nMEBY (source `/mnt/project-files/trader-flight-ideas/index.html`). James ticked his picks there on 3 Dec 2026 (they are saved in the page's database, collection `picks`). This plan turns those 15 picks into stages F.1 to F.6.

**Status:** F.1 to F.6 built together on 3 Dec 2026 (one PR). Code map: rules and server checks in `shared/trader/flight.ts` (junk run, telegraphed shots, dogfight and chase plans, `settleLive`), `shared/trader/bounty.ts` (bounty board), `shared/trader/fight.ts` (banked charges, perfect block, Decoy, `useItem`), `shared/trader/server.ts` (`applyJunk` moves bolt/gate/finish, `applyFight` moves bank/boost/live/items); scenes in `src/games/trader/flight/` (`JunkRun`, `Dogfight` with the chase); `FightPanel` in `Encounter.tsx` is Bolt's autopilot (turn-based, with the glow, banked charges, perfect-block ring and specials); `BountyBoard.tsx` on the Trade tab; specials in the Ship tab's Gear shop. "Let Bolt fly" is remembered on the device (`prefs.autopilot`) until the pupil taps "Take the controls". Paintings: `art/paint/flight/`, `art/paint/specials/`, `art/paint/wanted/`.

## 1. James's picks (3 Dec 2026)

| Group | Picked |
|---|---|
| Movement | Lane steering; ship handling by model |
| Junk runs | Answer gates; salvage crates; hazard variety |
| Combat | Banked laser charges; telegraphed attacks + perfect block; real-time strafing dogfight; flee chase; Gear-shop specials |
| Bosses and story | Rust-Beard phases; bounty board |
| Game feel | Hit pause and shake; big readable text; sound for every action |

Not picked (leave out unless James asks): boost dash, free flight with drift, drag to steer, tractor beam, near-miss bonus, plot a safe course, beat-timed rocks, mining shots, aim at a part, combo meter, shoot their cargo pods, classmate wingman, Bolt as co-pilot (as an idea card; Bolt's autopilot below is still needed as the opt-out), class ghost times.

He unticked shortlist item 2 ("Charge the lasers on the way") but ticked the matching "Banked laser charges" card two minutes later, so banked charges are in.

## 2. How it works today

- **Space junk** (`JUNK_PCT` 5, about 1 jump in 20): `JunkPanel` in `src/games/trader/Encounter.tsx` has one Steer through button, one maths question, wrong = `JUNK_HULL_DAMAGE` 5 hull (never below 1). Server: `applyJunk` in `shared/trader/server.ts`, `settleJunk` in `shared/trader/encounter.ts`.
- **Pirate fights:** `FightPanel` (Charge / Shield / Flee), up to `FIGHT_ROUNDS` 6. Charge asks a maths question: right is a full shot, wrong is `WRONG_SHOT_PCT` 50. `shared/trader/fight.ts` plays each round from a seed, and the server replays it. Quest fights are gentle (`knocked`, nothing taken) with a lent Navy laser.
- **Picture:** `src/games/trader/renderer.ts` draws the sky, planet, ship and fight on one canvas, only showing what the rules decided.
- **Questions:** the server hands them out one at a time from the day's list (`QUESTIONS_PER_DAY` 40 in `shared/trader/questions.ts`) and marks them. Maths off (`settings.maths` false): junk is always steered well and shots are full power.

## 3. Rules that hold for every stage

1. **Maths never freezes the action.** Questions come in calm moments (the warp, before a run, between waves) or are answered by flying (gates). If a box must open mid-action, the scene runs in slow motion behind it.
2. **Wrong is weaker, not over.** As now: a half shot, a small bump, and the working shown in a corner.
3. **No harsh timers.** A slow answer costs nothing beyond slow motion going on a little longer.
4. **The server decides what matters.** It still marks every answer. Flying skill can only move results inside caps the server enforces (hull lost per run, crates per run, damage taken per fight), so a hacked client can't win riches.
5. **Let Bolt fly.** Every run and fight has a "Let Bolt fly" button that plays it the old way (maths question then result), for pupils who just want to trade, maths-off classes and reduced motion.
6. **iPads first.** Controls are tap left or right half of the screen (or swipe) and arrow keys or A/D on laptops. Nothing needs two hands at once.
7. **Reduced motion:** no shake, no hit pause, slower scroll, hazards drawn larger.
8. **Tests:** the trader test budget is full (see docs/TESTING.md); add checks to the existing trader tests rather than new files.

## 4. Stages

### F.1 Junk run (lanes, handling, gates, crates, hazards)

Replace `JunkPanel` with a 20 to 30 second run.

- **Lanes:** 3 lanes; the ship slides between them, tilts and leaves an engine trail. A new `src/games/trader/flight/` folder holds the run (its own canvas loop, like `renderer.ts`).
- **Ship handling by model:** lane-change speed and hitbox from a new `handling` field on `SHIPS` in `shared/trader/config.ts`. Suggested: Flea fastest and smallest, Gnat and Firefly quick, Bumblebee middling, Beetle slow and wide, Termite slowest but its 200 hull shrugs off bumps.
- **Answer gates:** 2 gates per run (3 on the Termite, whose runs are longer). Before each gate a banner shows the server's question; 3 gates in the lanes carry answers (the right one plus 2 near misses made by the client from the question's own choices, or from the answer ±1 to 10 if it has none). Flying through a gate sends that number as the answer. Wrong gate or no gate is a bump.
- **Salvage crates:** 0 to 3 crates of a cheap good drift through the run. Picked-up crates go into the hold if there is room. Server cap: at most 3 units per run, only goods worth under 60 cr, chosen from the run's seed.
- **Hazard variety:** rocks in every run; one extra hazard per run from the seed: ice comet (slows the ship for 2 seconds), magnetic mine (pulls toward its lane), solar flare (a lane lights red 2 seconds early, then sweeps). Derelict ship to fly through is a later extra.
- **Server:** the run is seeded (`junk:<seed>`) so the server knows the gates, crates and hazards. The client sends the gate answers (marked as now) and how many rock hits and crates it got. Hull lost = 5 per wrong gate (as now) + 2 per rock hit, capped at 15 per run and never below 1. Crates are capped by the seed's crate count.
- **Questions:** 2 to 3 per run instead of 1. At 1 run in 20 jumps this is small, but raise `QUESTIONS_PER_DAY` to 45 if trades start running out.
- **Game feel (first pass):** shake and a 60 ms hit pause on a rock hit, big "+1 Ore", "RIGHT GATE!" text, sounds for lane slide, gate chime, bump, crate pickup.

### F.2 Banked charges and telegraphed attacks (in the turn-based fight)

A cheap upgrade to today's fight that also sets up F.3.

- **Banked laser charges:** when a pirate fight is rolled, the warp scene asks 2 questions before the fight opens (`Charging the lasers…`). Each right answer stores a charge (wrong = a half charge). In the fight, Charge spends a charge with no question box. With no charges left, Charge asks a question as today. Battery size: 2, or 3 with a Gear-shop capacitor (F.5).
- **Telegraphed attacks:** each round the pirate glows with what it will do next: a normal shot, a big shot (1.5x, glows red and pulses), or a triple shot (three small hits). Bolt says it out loud at help level Lots.
- **Perfect block:** after picking Shield, a ring closes on the ship; tapping as it meets the ship gives "PERFECT BLOCK!" (all damage blocked instead of half). The timing window is generous (about 300 ms) and 600 ms on reduced motion. Server: the client sends `perfect: true`; the server accepts it at most every other round so a hacked client can't block everything.
- **Game feel:** hit pause and shake on hits, "FULL POWER" / "PERFECT BLOCK" text, sounds for the charge hum, shield clang and warning siren.

### F.3 Real-time dogfight

Replaces the rounds with a 30 to 45 second fight. The turn-based fight stays behind "Let Bolt fly".

- The pirate moves across the top of the screen in a pattern set by its tier. Your ship strafes in 3 lanes (or slides freely along the bottom on laptops; lanes on iPads).
- Lasers auto-fire small shots. Banked charges (F.2) fire a big beam with one tap. Charges refill between pirate waves via a question in a side strip: the game drops to slow motion while it is open, and it can be closed to keep flying.
- The pirate fires telegraphed patterns (F.2's three, plus a sweep for captains); dodging avoids the hit, Shield (one tap, short cooldown) halves it.
- **Server:** the fight's seed fixes the pirate's patterns and hull. Damage you deal comes from marked answers (charges) plus auto-fire at a fixed rate per second, so the server can work out the most damage possible in the fight's length. Damage you take is reported by the client but must be at least 40% of what the pattern would deal with no dodging (a floor, so nobody goes untouched by cheating). Outcomes stay the same: won, robbed, destroyed, knocked.

### F.4 Flee becomes a chase

Flee starts a short F.1-style run with the pirate behind, firing telegraphed shots. Reach the warp gate before the hull runs out. Run length depends on `fleePct` (a Flea's chase is short, a Termite's long). No gates; a right answer during the chase gives a boost that shortens it. "Let Bolt fly" rolls `fleePct` as today.

### F.5 Gear-shop specials

New Gear-shop items, bought with credits, one of each at a time, used once per fight:

| Item | What it does | Price idea |
|---|---|---|
| Lock-on missile | A shot that can't miss, half a full laser shot | 150 cr |
| EMP pulse | Knocks the pirate's shield to 0 | 250 cr |
| Decoy | Soaks one whole pirate shot | 120 cr |
| Laser capacitor | Battery holds 3 charges, not 2 (kept, not used up) | 600 cr |

They come off with the escape pod, like tank expanders. Icons need painting.

### F.6 Rust-Beard phases and the bounty board

- **Rust-Beard in 3 phases** (his quest fight and his Hero quest wave fight): 1. shields up, dodge his volleys; 2. engines exposed, banked charges do double damage; 3. last stand, two scrappy raiders join. His entrance (`QuestFx.tsx`) plays before phase 1. Still gentle: losing takes nothing.
- **Bounty board:** a board at stations lists 3 named pirates (from `PIRATE_NAMES`, with a painted wanted poster each), each with their own pattern and a bounty 10x their tier's (James, 3 Dec 2026; first built at 3x). They turn up on jumps near where the board says they were last seen. New board each week.

## 5. Art, music and voice

- Painted art (ComfyUI on JamesGaming, fetched into the repo by the thread): rocks and hazards sheet, crates, gates, Gear-shop specials icons, wanted posters, Rust-Beard phase looks. Use stand-ins until painted, then paint straight away.
- Sounds: lane slide, gate chime, bump, crate pickup, charge hum, beam, shield clang, perfect block ding, warning siren, explosion.
- Bolt's call-outs (help level Lots) use the game's existing voice lines; new lines need recording in Bella's voice.

## 6. Order and size

| Stage | Size | Depends on |
|---|---|---|
| F.1 Junk run | Medium-large | Hero quests merged |
| F.2 Charges + telegraphs | Small-medium | none (can go before F.1) |
| F.3 Dogfight | Large | F.2 |
| F.4 Flee chase | Medium | F.1 |
| F.5 Gear-shop specials | Medium | F.2 (works in both fights) |
| F.6 Rust-Beard + bounty board | Medium | F.3 |

Each stage goes live on its own. Check on an iPad that each run and fight fits one screen and needs no scrolling.

## 7. How it was built (3 Dec 2026)

Choices made while building, so a later thread doesn't redo them:

- **Gate numbers come from the server.** The browser never has the answers, so the jump that meets junk (and the load) sends `gates`: the right answer and two near misses for the next three questions (`gateOptions` in `shared/trader/questions.ts`). Each gate is marked the moment it is flown (`junk` with `run: 'gate'`), so the run can say RIGHT GATE without pausing. A two-number question leaves one lane empty; missing it skips that question.
- **Top-ups and the boost are their own requests** (`fight` moves `bank` and `boost`), answered in the shared question box while the scene runs at 0.15x behind it. A fight's whole store is at most the capacitor size plus 3 top-ups.
- **One report ends a real-time fight** (`fight` move `live`): the events in order (`h` hit, `b` beam, `m` missile, `e` EMP, `d` decoy), damage taken, and the chase if fled. `settleLive` caps hits by the fire rate, beams by the charges and their 1.5 s gap, and floors damage taken at 40% of the shots fired (decoy takes the biggest out). Maths off: every charge is full.
- **Rust-Beard's phases follow his hull** (`bossPhase`): above 2/3 auto-fire does half, 1/3 to 2/3 beams do double, below 1/3 his two raiders' shots start. Still gentle.
- **Bounty board**: one wanted pirate per tier each week (`bountyBoard` from the galaxy seed and `day / 7`), met 50% at the planet last seen and 15% within 4 squares; caught ones are kept in `game.bounties` for the week. Bounty is 10x the tier's (raised from 3x when James said it looked small), paid by `settleFight`.
- `QUESTIONS_PER_DAY` went from 40 to 45.
