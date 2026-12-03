# Iron Thunder: plan

**Status: LIVE for pupils since 2 Dec 2026 (Stage 5, PR #1112). Live races with the pit crew (Stage 6, PR #1128) and the arena games, solo and live (Stages 7 and 7b, PR #1129), followed on 3 Dec 2026 NZ: see the results sections at the end. Stage 8 (achievements, trophies, boards, the Garage, Salvage Hunt) followed the same day: see the Stage 8a, 8b and 8c results. All planned stages are built.** James asked for a heavy car racing game on 1 Dec 2026 and picked the name **Iron Thunder** (game id `iron`), 8 races a day, his 9 car ideas and "gold in every cup" as the big goal. Older-pupil route, card group `complex-maths`. Migration number when written: `20261201220900` (check again before Stage 2: `node scripts/migration-numbers.mjs`).

**Iron Thunder** is a loud kart-style racing game with heavy cars: rally hatches, muscle cars, monster trucks and big rigs smashing round industrial tracks. Powerslide for flame boosts, nail the launch start, draft behind rivals, grab weapon crates and answer a maths question to arm a weapon.

## The short version

- **Our own game with SuperTuxKart's game feel.** We read SuperTuxKart (GPL v3, github.com/supertuxkart/stk-code) for its driving numbers and ideas only (section 1). We copy no code, names, characters, tracks, art or sounds. The credit goes in `src/games/iron/art/CREDITS.md` and the header of `shared/iron/physics.ts`, as Circuit Racer credits OpenRoads.
- **One pure car engine in `shared/iron/`**: 30 steps a second, same seed and inputs = same race on every device and on the server. It is new code. It is not built on Circuit Racer's lane engine; it borrows only its ideas (three.js drawing, fixed-step replay, layout).
- **Heavy, crunchy driving:** 3 weight classes, body roll, suspension bounce, powerslide boosts with blue then orange flames, launch starts, slipstream, nitro, tow-crane rescues.
- **Maths is the weapon crate.** Drive through a crate and a question from your own focus pops up in the shared `QuestionModal`, while the car steers itself along the racing line. Right = a weapon from the odds table. Wrong = an oil slick, and the right answer is shown with a reason. Questions are made and marked on the server (way A).
- **Modes:** Grand Prix cups, Quick Race, Time Trial with your own ghost, Eliminator and Salvage Hunt solo; live 2 to 4 player races with computer cars up to 8; Demolition Derby, Free-for-all and Flag Raid in arenas.
- **Runs well on Games Hub:** live races run in a Cloudflare room (the same Worker as Class Live's moving games), so they never touch the school database or Supabase's realtime limits; the database sees only start, crate answers and finish. The server replays every finish in well under 300 ms. Chromebooks get auto quality. The first race is under 5 MB to download (section 9).
- **What the teacher sees:** an on/off switch, "Cups won" on the Progress tab, the maths on the Skill map, and Reset my turns / Unlimited today for the 8-a-day limit.

## Decisions (question cards for James, with my recommendations)

| Question | Recommendation | James chose |
|---|---|---|
| Name | **Iron Thunder** (others: Heavy Metal Rally, Steel Storm, Gridlock Grand Prix) | Iron Thunder (1 Dec) |
| Play a day | No limit, coins only from the first 10 races | **8 finished solo races a day**, then the game stops ("All done for today. See you tomorrow!"). Teacher's Unlimited today and Reset my turns lift it |
| Cars | his 9 ideas | his 9 ideas (section 5) |
| Big goal | **gold in all 4 cups** wins the Iron Crown | gold in all 4 cups |
| Live races and the limit | live races don't use one of the 8 (you can only race classmates who are on); coins from at most 8 live races a day | (my pick, not asked) |
| Tests | stay within 8 (section 11) | (James's rule in the prompt) |

## 1. What we read (SuperTuxKart, GPL v3)

From `data/kart_characteristics.xml` and `data/stk_config.xml` (master, read 1 Dec 2026). These are **starting values** we then tune; the code is ours.

| Idea | SuperTuxKart | Ours |
|---|---|---|
| Base kart | max speed 25 m/s, engine 950, mass 350 | same top speed; our own force units |
| Classes | light ×0.95 speed, ×0.8 engine, ×0.6 mass; medium ×1, ×0.875, ×0.75, turn ×1.15; heavy ×1.05, ×1, ×1, turn ×1.3 | Sprint / Muscle / Heavy, same factors |
| Turning | turn radius by speed: 0 m/s → 2 m, 10 → 7.5, 25 → 15, 45 → 30 | same curve × class factor |
| Start boost | within 0.3 s → +8, within 0.5 s → +4; false start penalty 1 s; class ×1 / ×0.8 / ×0.6 | same |
| Skid (powerslide) | min speed 10; boost after 1 s / 3 s; +4.5 m/s for 3 s / +6.5 m/s for 4 s; turn kept 20 to 80% | same; boosts fade over 1 s |
| Slipstream | 8 m × 4 m box, 2.5 s to charge, up to +3 m/s, fades over 2 s | same |
| Nitro | small 1, big 3, max 20; engine ×1.2, +5 m/s; lingers 1 s | same |
| Rescue | 1.2 s | tow crane 1.2 s |
| Explosion | 1.5 s, then 7 s you can't be hit; class ×1 / ×0.8 / ×0.6 | spun out 1.5 s × class; 7 s safe |
| Items | boxes and nitro back after 2 s; switch 5 s; bubblegum 30% for 1 s, 10 s shield | crates/nitro 2 s; Scrambler 5 s; oil slick 30% for 1 s, 10 s armour |
| Bumps | impulse 3000 over 0.1 s; heavier karts move lighter ones | a push shared by mass (section 2) |
| Suspension | stiffness 280, rest 0.3, travel 0.29, damping 35 / 15 | a spring-damper on the body only (drawing + jump landings) |
| AI | easy ×0.6 speed, no nitro, 8% false starts; medium ×0.8; hard ×0.92, slipstream, skids when behind, 1% false starts; best ×1, no false starts; speed caps by distance to the player | 4 levels, same numbers (section 7) |

## 2. The car engine (`shared/iron/`)

Pure functions, every tuning number in `shared/iron/config.ts`:

| File | What |
|---|---|
| `config.ts` | every number above, the 3 classes, 9 cars, weapon odds tables, AI levels, coin prices |
| `track.ts` | the track as a simple shape (below), lookup "where am I on the centre line" |
| `physics.ts` | `step(world, inputs) → world + events` for every car, 30 a second |
| `items.ts` | crates, nitro, the 10 weapons, odds by position |
| `bot.ts` | computer drivers |
| `race.ts` | modes, laps, checkpoints, places, finishing |
| `replay.ts` | replay a solo race / one racer's live run for the server |
| `inputs.ts` | packed input log (a few bytes per change) |
| `net.ts` | live message packing, soft bumps, take-over (Stage 6) |

**The track for physics is a simple shape:** a centre line of points (x, y, z) with a width each side, banking and height; marked spans for jump ramps, boost pads, shortcuts and off-track; plus a handful of box and circle obstacles (crushers, containers, rocks). Cars are boxes; crashes are only ever checked against these, never the 3D scenery. Finding "where am I" walks forward from the last known segment, so each step is a few dozen sums per car.

**Each step per car:** read inputs → engine force (class × nitro × boosts) → speed capped at top speed + boosts → turn by the speed-dependent radius (powerslide changes it) → move along the ground (height and banking from the track) or fly (gravity on jumps) → suspension spring for landings and body roll → walls and obstacles (scrape: slow + sparks) → car-against-car (heavier shoves lighter: each car's share of the push is the other car's mass ÷ both masses) → off-track check (tow crane) → slipstream, items, checkpoints.

**Heavy feel:** weight shifts to the outside wheels in corners (drawn body roll, slight grip loss for Heavy at full speed), 0.3 s of suspension bounce after jumps, dented panels and screen shake on big bumps. Bumps between two real players in live races are soft pushes (section 8).

Numbers in `config.ts` exactly as James gave them: top speed 25 m/s; Sprint 0.95× speed, 0.8× engine, 1.0× turning, start boost 1.0, pushed most; Muscle 1.0×, 0.875×, 1.15×, 0.8 start boost and knock-out time; Heavy 1.05×, 1.0×, 1.3×, 0.6, barely moved. Powerslide from 10 m/s, steering 20 to 80%; 1 to 3 s = +4.5 m/s for 3 s (blue flames), over 3 s = +6.5 m/s for 4 s (orange), 1 s fade. Launch: 0.3 s big, 0.5 s small, early press stalls 1 s. Slipstream 2.5 s in 8 × 4 m → up to +3 m/s, 2 s fade. Nitro 1 / 3 / 20, 1.2× engine, +5 m/s, 1 s linger. Tow crane 1.2 s. Spun out 1.5 s then 7 s safe. Crates and nitro back in 2 s; your own dropped item can't hit you for 1 s.

## 3. Weapons: 10 of our own, one per SuperTuxKart item role

| Ours | Does | Its role |
|---|---|---|
| **Oil Slick** | drop it: the car that hits it slows to 30% for 1 s. Or wear it as 10 s armour | bubble gum |
| **Homing Missile** | chases the nearest car ahead within 90 m | cake |
| **Wrecking Ball** | rolls straight up to 25 m, bounces off walls | bowling ball |
| **Turbo Charge** | up to +15 m/s over top speed for 3.5 s | zipper |
| **Tow Hook** | drags you to the car ahead; a miss smears mud on that racer's windscreen for 3 to 4.5 s | plunger |
| **Scrambler** | crates and oil slicks swap for 5 s | switch |
| **Crusher** | 10 s of a hydraulic press on your roof; cars within 3 m flattened to half speed for 5 s | swatter |
| **Hunter Drone** | hunts 1st place from anywhere, flattens it for 2 s | rubber ball |
| **EMP Pulse** | slows every car ahead; further ahead and faster = longer | parachute |
| **Falling Girder** | the leader drops to 0.2× speed for 2 s | anvil |

**Odds tables** (data in `config.ts`): one table per race size (2 to 8 cars), rows by place, blended smoothly between places by the fraction of the way from 1st to last. The leader gets mostly Wrecking Ball, Tow Hook, Crusher and Oil Slick, never Turbo or Hunter Drone. Last place gets mostly Turbos (and triples), Hunter Drone and EMP. No missiles or drones in the first 15 s. **Arena odds:** missiles and wrecking balls, no turbos. Rolls come from the race's server seed and the crate's number, so the server replays them exactly.

**Weapon roulette:** a 1 s spinning icon strip while the answer is marked, landing on the weapon with a clunk.

## 4. Maths (way A, docs/game-guide/4-maths.md)

- **Start:** the browser asks `iron` to start a race. The function reads `space_maths_context`, makes `makeFocusPack` from a fresh seed, makes **20 questions**, stores them in `iron_questions` (no pupil access) and sends only `publicQuestion()`s. A crate never waits on the network for its question.
- **A crate:** `QuestionModal` opens (takes the keyboard; 1 to 4 pick a choice); the game's keys pause; **the car auto-steers on the racing line at its current speed** (the bot driver with no throttle change, recorded in the input log, so the server replays it), so maths never causes a crash.
- **Each answer is sent and marked as it's given** (`answer`: seed, slot, value, ms). Right = a weapon from the odds table. Wrong = one Oil Slick and the right answer with a reason (the modal's show-why). `iron_claim_answer` claims each slot once; `recordMathsAnswers(…, 'iron')`, `once` = `seed:slot`.
- **Solo:** a right answer in under the pack's quick time gives the **triple** version. **Live:** no speed bonus (Showdown's rule), at most one marked answer every 4 s (crates you hit sooner give a plain nitro can, no question), and untimed ladder skills are left out (`onlyTimed`-style filter in the context).
- **No signal mid-race (solo):** an answer that can't be marked within 1.5 s gives a plain roll (no triple, no oil slick) and is queued; the finish sends it and the server marks it then. The server allows at most 3 such crates a race.
- **Nitro cans need no maths.** Pupils' maths results are never shown to classmates; race places are fine to show.
- **Skill map:** add `Iron Thunder` to `LADDER_GAMES`. A test runs every `LADDER` skill through the server's marking (copy `shared/archery/server.test.ts`).

## 5. Cars, tracks and look

**9 cars, 3 a class** (bold names and drivers are ours; portraits painted):

| Class | Car | Name | Driver |
|---|---|---|---|
| Sprint | mud-splattered rally hatch | **Mudlark** | Rosa "Gravel" Reyes |
| Sprint | dune buggy | **Sandflea** | Kip Dusty |
| Sprint | stripped-down street racer | **Bare Bones** | Nova Quick |
| Muscle | flame-painted V8 coupe | **Inferno** | Blaze Marlowe |
| Muscle | chrome hot rod | **Chromedome** | Dee "Shine" Okafor |
| Muscle | matte-black pursuit car | **Night Hawk** | Agent Vex |
| Heavy | monster truck | **Big Stomp** | Tank Tavita |
| Heavy | big rig cab | **Road Titan** | Ma Haulberg |
| Heavy | armoured tow truck | **Hookjaw** | Rusty Ngata |

Cars are low-poly (about 2,000 triangles each), built in code from boxes and bevels, one shared material set, painted decals as a texture atlas. Three unlocked at the start (one per class); the rest unlock by cups and coins.

**4 tracks** (each with a shortcut, a big jump, boost pads and a hazard), plus 2 arenas:

| Track | Hazard | Shortcut | Big jump |
|---|---|---|---|
| **Scrapyard** | car crushers that slam on a beat; magnet cranes that drag cars sideways | through a stack of crushed cars | off a car-carrier ramp |
| **Steel Foundry** | molten metal pours (timed); conveyor belts speed you up or slow you down | catwalk over the furnace | across the slag pit |
| **Desert Canyon** | rockfalls (shadows warn first); dust storms cut sight | narrow slot canyon | the broken bridge |
| **Night Docks** | swinging containers; rain (less grip, wet shine) | through a container ship hold | off the loading ramp |
| **Quarry Pit** (arena) | crumbling edges | | ramps round the pit |
| **Stadium Bowl** (arena) | flame jets | | centre kicker |

Hazards run from the race clock and seed, so every device and the server agree.

**Look:** full window from the first screen (`.ir-window`, part 3 "Full window"), own ⌂ Hub and sound buttons copied from `src/games/lord/HubButtons.tsx`, own `.ir-` CSS, 44 px targets. Exhaust flames per boost level (none / blue / orange / nitro purple / turbo white), sparks on scrapes, tyre smoke on slides, dents, screen shake, weapon roulette, explosions, and a podium with fireworks and confetti.

**Controls:** arrows or WASD, Shift powerslide, Space weapon, B nitro. iPad: big on-screen steer (left/right halves), slide, weapon and nitro buttons.

## 6. Modes

| Mode | Who | Rules |
|---|---|---|
| **Grand Prix** | solo + 7 computer cars | 4 cups of 4 races; points 15-12-10-8-6-4-2-1; cup at Bronze (Easy), Silver (Medium) or Gold (Hard) |
| **Quick Race** | solo + computer cars | one track, 3 laps, weapons on |
| **Time Trial** | solo | no weapons, no crates (so no maths), ghost of your own best lap |
| **Eliminator** | solo + 7 | last car out at 30 s, then every 20 s, then every 10 s; finish behind the pace truck |
| **Salvage Hunt** | solo | find every gold bolt on the track before the timer runs out |
| **Live race** | 2 to 4 pupils + computer cars up to 8 | section 8 |
| **Demolition Derby** | live or solo vs computer cars | 3 lives; last car running wins; ranked by lives then survival time |
| **Free-for-all** | live or solo | +1 a hit, −1 for hitting yourself |
| **Flag Raid** | live or solo, 2 teams | carry their flag within 2 m of your base while yours is home |

**Arena games (Stage 7, `shared/iron/arena.ts`):** played on the 4 race tracks (the circuit is the arena: no new shapes, so nothing more to download), 3 minutes, arena weapon odds, you + 7 Medium computer cars. A weapon hit that lands is what counts (a car hit again within 3 s doesn't count twice). Derby: a hit costs a life. Free-for-all: +1 a hit landed, −1 for hitting yourself. Flag Raid: even grid cars Red (you), odd Blue; bases a quarter and three quarters round, drawn as team gates; drive through their base to grab the flag and through yours to score. **Changed from the table above:** your own flag needn't be home to score (on a loop both teams carry at once, so the rule only stalled games: simulated 0 to 1 flags a game with it, 4 to 6 without), and teammates' weapons pass each other by. Places: Derby by running/lives/hits, Free-for-all by points, Flag Raid by team result then flags then hits; coins and points as a race. **Live (Stage 7b):** the host picks the game in the waiting room; each device claims score changes only for the cars it drives, the race room applies them in order and passes on the ones that count (every scoreboard agrees), and at the whistle the Worker signs the room's final order, which the server pays out on (`record_iron_live_arena`, place among the racers).

**The 4 cups** (each 4 races, about 10 to 12 minutes): Scrap Cup, Furnace Cup, Dust Cup, Harbour Cup. Each starts on its home track and plays all 4 in its own order, with its own twist (Scrap: Heavy grid; Furnace: extra boost pads; Dust: storms; Harbour: rain on every track).

**Solo saves** copy Marble Rush / Toon Flap: the browser sends seed + inputs; the server replays the whole race (all 8 cars, bots included) with the shared rules and works out place, time, coins and medals. A save sent twice counts once (unique seed).

## 7. Computer cars

Easy 0.6× top speed, no nitro, poor weapon use, 8% false starts. Medium 0.8×. Hard 0.92×, slipstreams, 1% false starts. Expert full speed, best weapon use, never false starts. **Rubber-banding by distance to the nearest human:** speed caps from SuperTuxKart's tables (easing off when far ahead), powerslide more when behind. They follow the racing line (precomputed per track), pick slides on long corners and aim weapons at the right target. Deterministic: their only random comes from the race seed.

## 8. Live races (Stage 6 and 7)

- **Maths before the race: the pit crew** (James, 2 Dec 2026: "it's just not going to work having the game pause for 1 player for them to answer a question"). In the waiting room each racer answers **5 questions** at their own pace in the shared question pop-up. Right loads a weapon, quick and right loads three, wrong loads an oil slick; an unanswered question loads an oil slick when the race starts. In the race, crate n hands out load n with **no question**, so nobody ever waits (crates past the 5th: an oil slick). The weapon itself still comes from the place odds (section 3). Everyone sees a ✅ once a racer's pit crew is done. Solo races keep the crate questions, and the race pauses while you answer (James, same day).
- **Join** by a **Lobby code** (any pupil of the school, as Class Live does: 4 digits, 3 hours). The hub's challenge pop-up (`hubAsks.ts`) is not wired yet (later, if James wants it).
- **Runs on Cloudflare** (James, 2 Dec 2026: "Class Live movement games already use it"). Each live race is one Durable Object `IronRace` in the existing Worker `cloudflare/classlive-edge/` (location hint `oc`, WebSocket Hibernation), deployed by the same "edge" publish job. The `iron` function hands each device a signed ticket (`readTicket` with game `iron`, its racer number, car and name), so the room trusts Supabase's sign-in without calling it. The room's rules are a pure `IronRoom` class in `shared/iron/room.ts` (tested in Node, like `EdgeRoom`); the race rules for live are in `shared/iron/live.ts`.
- **Server calls only** for `live-open`, `live-join`, `live-start`, the 5 pit crew `answer`s and `live-finish`. Everything else goes through the room: no Supabase Realtime channel and nothing written to the database mid-race.
- **What each device sends:** its own key changes (`i`), packed as one number, **as they happen (at most 10 a second)**, a position check every 0.5 s (`c`) and each weapon it lands (`a`). The room sends every device one frame every 0.1 s with what changed (`d`). **The host's message also carries its computer cars' keys**, so computer cars cost no extra messages.
- **Other cars** are moved by the shared engine from their last keys and eased toward each position check over 9 steps (0.3 s), and only put straight there when more than 25 m out (a tow crane).
- **Bumps:** each device drives its own car and has the final say. Cars don't bump or slipstream each other in a live race; two cars close together get a soft spring push on each device (capped at 1.2 a step and 400 a race, recorded for the replay). A weapon hit on a car counts when that car's device applies it (each device only ever hits its own cars). Tow Hook and Scrambler (they steer someone else's car) become a Turbo. Every car has its own crates and nitro cans.
- **Wi-fi:** a racer silent for 5 s is taken over by a computer car run by the host. If they come back they watch. The race never waits for a slow device. The host dropping hands the computer cars to the next racer.
- **Finish check:** the server replays that racer's car alone (every other car parked) from its keys, crates, weapon rolls, the hits it took and its pushes (each capped), against the shared seed. A finish the replay doesn't reach, a load better than the answers, or rolls that don't fit the crates is refused. Place is by replayed finish time among the racers who finished. 10 coins + 8/5/3 by place and 4/2 points, from at most **8 live races a day** (they don't use one of the 8 solo races).
- **Site guard:** a soft cap of **40 live races open at once** (opened in the last 20 minutes); the 41st gets "The race track is full: try a solo race!".
- **Turn it off:** the `IRON_EDGE` switch in `shared/iron/live.ts`; off = the Live button hides (solo is unaffected).
- **Known limit:** the server can't check which weapon a load gave against the racer's place at that moment (it doesn't replay the other cars), so a cheat could pick their weapon, but only within what their answers loaded.

## 9. Runs well on Games Hub: the sums

**1. Live messages (Cloudflare).** Live races never use Supabase Realtime, so they can't slow anyone else's games or use up the realtime quota. Cloudflare Workers Paid (US$5 a month, already paid for Class Live) counts incoming WebSocket messages 20 to 1 and includes 1 million requests a month.

- Per device up to 10 messages a second in, 10 frames a second out. A race of 4: 40 in a second = **2 counted requests a second**.
- A whole class of 28 in 7 races: 280 in a second = **14 counted a second** (the same as one Class Live game of 28 at 10 a second, which runs today).
- A month, 3 lessons a week (13 lessons), 10 minutes of live racing a lesson, every device flat out: 14 × 600 s × 13 = **109,200** counted requests = 11% of the 1 million included. ✅ Room awake time is the other cost: 7 rooms × 10 min × 13 lessons ≈ 15 room-hours a month, far inside the included amount.
- The database sees only the server calls in section 8 (about 8 a racer a race), the same as a solo race.
- **Measured (Stage 6):** 28 pretend devices in 7 races against a local `IronRoom`, 70 s of racing: 15,541 messages in = 222 a second = **11.1 counted requests a second** (under the 14 estimate). A month as above: 11.1 × 600 × 13 ≈ **87,000**, 9% of the 1 million included.

**2. Server checking time.** A full 3-minute race with 8 cars = 180 s × 30 steps × 8 cars = **43,200 car-steps**. Budget 300 ms → 7 µs a car-step. Each car-step is: a segment lookup (a few points), forces, 7 car-pair box checks, a handful of obstacle checks, item checks. Expected 1 to 2 µs in V8, so about 50 to 90 ms. The Stage 2 test replays a 3-minute 8-car race and fails above 300 ms; measured in Node (the same V8 engine as the Deno edge function) and the time goes in the PR. Solo finishes replay all 8 cars; live finishes replay one car (about 8× less).

**3. Chromebook speed.** About 2,000 triangles a car × 8 = 16,000, track about 40,000, one shared material set, no live shadows (baked blob shadows), a pool of 200 particles reused (smoke, sparks, flames). Auto quality: under 45 fps for 3 s → glow off, particles halved, render at 0.75 resolution. "Smooth / Pretty" switch in settings. Checked with CPU slowed 4× at 1366 × 640: 30 fps with 8 cars.

**4. Bumps:** section 8.

**5. Download size** (gzip / file sizes, estimated; real sizes in each PR):

| Piece | Size |
|---|---|
| three.js (shared chunk, only when the game opens) | ~170 KB |
| Iron Thunder code | ~200 KB |
| Landing painting (1600 px webp; 800 px on phones) | ~250 KB |
| 9 car portraits (800 px) | ~350 KB |
| 4 track picker paintings | ~400 KB |
| Menu music (60 s loop, 96 kbps) | ~720 KB |
| **Before the first race** | **~2.1 MB** |
| First track: sky + loading painting (~350 KB), textures (~250 KB), 2-minute music loop at 96 kbps (~1.45 MB) | ~2.05 MB |
| **To the first race** | **~4.15 MB** ✅ under 5 MB |
| **Each new track** | **~2.05 MB** ✅ under 3 MB |

Cars are built in code, so they download nothing. Each track's files load only when it's picked, behind its painted loading screen.

**6. School wifi:** section 8. Solo races need only the start call (the 20 questions and the seed); the race itself works with no connection, and the save is sent at the end and retried (kept in local storage until it lands).

**Server calls per class per lesson (solo):** start + about 6 answers + finish ≈ 8 a race; 28 pupils × 5 races = about 1,100 calls a lesson, spread over 15 minutes (about 1 a second).

## 10. Design (docs/game-guide/1-design.md)

1. **Big goal:** gold in all 4 cups wins the **Iron Crown** (a gold steering-wheel trophy and gold flames). Cups at Bronze, then Silver, then Gold, at 8 races a day (2 cups a day): at least 6 days, about 3 to 4 weeks at 3 lessons a week with retries (checked by `scripts/iron-sim.mjs`). After that: every car, Garage sets, Time Trial best laps on the boards, Expert cups.
2. **Season game?** No. Nothing piles up that late joiners can't catch.
3. **Play a day:** **8 finished solo races a day** (James). A cup is 4. Quitting, crashing and the guided first go don't use one; a cup already started can always be finished. Live races don't use one (coins from at most 8 live races a day). The server counts and refuses (`nzDate`), reading the limit through `settings_of` so Reset my turns lifts it, and `unlimited_today(player, 'iron')`; add `iron` to `UNLIMITED_GAMES` and `teacher_set_unlimited_today()`. The count lives in `iron_progress`, so `hub_games.turns_reset_fn = iron_reset_turns`. Extra races on an Unlimited day earn coins but no hub points. "5 races left today" on the menu.
4. **Progress bars:** a cup road on the Grand Prix screen (Bronze → Silver → Gold per cup, the Crown at the end), `LevelBar` for cups won, a Garage bar.
5. **Achievements** (through `hub_games`, all kept at New Season):

   | Name | For (pupil words) | Measure | Number | Tier | Who gets it |
   |---|---|---|---|---|---|
   | Green Light | Finish your first race. | races_finished | 1 | 1 | almost all, day one |
   | Chequered Flag | Win a race. | race_wins | 1 | 1 | most |
   | Cup Crusher | Win a Grand Prix cup. | cups_won | 1 | 2 | many |
   | Orange Fury | Do 10 orange-flame powerslide boosts. | orange_boosts | 10 | 1 | most |
   | Last Car Standing | Win a Demolition Derby with all 3 lives left. | derby_flawless | 1 | 3 | some |
   | Crate Brain | Open 10 crates right in one race. | crates_maths_right | 10 | 2 | some (ends in `maths_right`, so boards leave it out) |
   | Gold Rush | Win a cup on Gold. | gold_cups | 1 | 2 | some |
   | Iron Crown | Win every cup on Gold. | gold_cups | 4 | 3 | few |

   **Trophies:** *Iron Crown* (gold in all 4 cups) and *Wrecking Crew* (win a live race against 3 classmates). Shown with `AchievementPop` + `TrophyWonLine` on the results screen.
6. **Home card:** a big rig, a monster truck and a flame-painted muscle car roaring side by side off a ramp in a sunset scrapyard, sparks and dust flying, flat bright storybook style, no text (prompt in `docs/iron-art/config.json`, Stage 5).
7. **Guide for new players:** **"Chief"**, a gruff but kind pit-crew boss with a headset (copy Circuit Racer's Volt / Star Trader's Bolt).

   | Moment | What the game does | Why a child gets stuck | Fix |
   |---|---|---|---|
   | First go | guided race on Scrapyard: throttle, steer, then slide, then nitro, one lit button at a time | doesn't know the keys | Chief shows one key; the computer cars wait until you've done it |
   | First powerslide | slow-motion on the first long bend, Shift lit | slide feels strange | the boost fires even for a short slide on the guided go |
   | First crate | Chief: "Crate! Answer to arm it." | thinks the question crashes them | the car drives itself; Chief says so once |
   | First weapon | Space lit, target marked | doesn't know to fire | aim line shows on the first 3 weapons |
   | Off the track | tow crane, tip "Brake before sharp bends" | thinks it's unfair | tip shows once, then fades |
   | Finish | can't fail: guided go always ends on the podium | | the computer cars ease off |

   Saved per pupil on the server (`iron_progress.guide_done`), skippable, "Replay the guide" on the menu. Next-step line on the menu from a pure function ("Win the Scrap Cup on Bronze to open Silver", with "Show me"). `FirstTimeTip` for slide, slipstream, nitro and the Garage.
8. **Learning design:** maths is a side part (it nudges, never decides): a right answer arms you, a wrong one still gives an oil slick and shows the right answer with its reason. The car drives itself while the question is open, so slow thinkers aren't punished. Questions only from the focus pack, one at a time, at most one every 4 s live. No speed bonus live. Evidence: every answer through `recordMathsAnswers`, each round saves crates opened and right.

**Lesson fit:** first 5 minutes = the guided go and one Quick Race; a cup fills 10 to 12 minutes; saves after each race. **Who plays with whom:** solo, or 2 to 4 classmates live (own class by pop-up, school by Lobby code); odd numbers are filled with computer cars. **Teacher:** the on/off switch, Unlimited today, Reset my turns, "Cups won" column, `hardest` (the slowest crate question kind) and `alerts` (none for now). **Coins:** section 12.

## 11. Server, data and tests

**Function `iron`:** `load`, `start`, `answer`, `finish`, `guide`, `buy` (Garage), and `live-open`, `live-join`, `live-start`, `live-finish`. Checks `iron_enabled` (through `settings_of`) on every call.

**Tables** (migration `20261201220900_iron.sql`, re-checked before Stage 2): `iron_progress` (pupil: cups and medals, cars and Garage items, coins, races today + NZ date, guide done, best laps), `iron_races` (finished races: seed, mode, track, inputs, place, time, coins; unique seed), `iron_questions` (server only), `iron_answers` (claimed slots), `iron_live` (live races: host, players, seed, code, state, started, ended). RLS on, pupils read through `my_iron()`. `hub_games` row with `switch_column = 'iron_enabled'`, `counts_fn`, `rules_fn`, `turns_reset_fn`. Column `app_settings.iron_enabled boolean not null default true`, a line in `GAME_SWITCH_COLUMNS`. Points through `add_game_points` (40-a-day cap): 2 a race, 4 for a podium. Board: best lap per track on 🎮 Game boards (own school, pupils only). Teacher: `teacher.ts` with an about line and `progressColumns` "cups won" (+ a block in `teacher_progress_other_games`).

**Tests (8, the older-game budget; database test extra):**

| # | Test | Stage |
|---|---|---|
| 1 | physics feel: classes, slide boosts, launch, slipstream, nitro, tow crane | 2 |
| 2 | replay a 3-minute 8-car race under 300 ms, same result twice | 2 |
| 3 | weapons and odds tables (leader never gets turbo/drone, 15 s rule, arena odds) | 3 |
| 4 | every LADDER skill through the server's marking | 3 |
| 5 | handler: right, wrong, sent twice, other pupil's seed, 9th race refused | 3/4 |
| 6 | voice lines (kit suite) | 5 |
| 7 | live: soft bumps, take-over on silence, finish check refuses the impossible | 6 |
| 8 | arena modes scoring | 7 |

Stage 4's computer cars and modes fold into test 5 / test 2's race; Stage 8's Garage into test 5.

## 12. Coins and the Garage

Coins per solo race: 10 to finish, +8 / +5 / +3 for 1st / 2nd / 3rd, +5 for a cup win (×1.5 on Gold). About 120 a day at 8 races. Garage: paint jobs 60 to 200, decals 40 to 120, wheels 80 to 150, exhaust flames 120 to 250, horns 50, cars 300 to 600 (6 to unlock). About 7,000 coins for everything, roughly 12 to 15 weeks of steady play, so the Garage outlasts the big goal. `scripts/iron-sim.mjs` checks nothing piles up unused and how long the Crown takes.

## 13. Art, music and voice (Stage 5, unasked, on the gaming PC)

`docs/IRON-ART-PLAN.md` and `docs/iron-art/config.json` (style: *bold, loud industrial racing, rust, chrome and fire, sunset and floodlight colours, painterly digital art, no text*). Pictures: home card, landing, 9 car + driver portraits, 4 track picker paintings, 4 track skies, 6 loading screens, 2 arenas, 10 weapon icons, podium, Chief. Drawn stand-ins stay as the fallback. Music: heavy rock / engine-roar loops through `GameMusic` (ACE-Step), menu 60 s and one 2-minute loop per track, mp3 96 kbps. Bella reads every line: `voiceLines.ts`, the voice-lines test and clips in the same PR.

## 14. Stages (one PR each)

| Stage | What | Live? |
|---|---|---|
| 1 | This plan (message, replay-time and download sums) | docs |
| 2 | Engine: classes, heavy handling, powerslide, launch, slipstream, nitro, tow crane; one test track as a simple shape; server replay under 300 ms; auto quality; preview | code switch off |
| 3 | Weapon crates with maths, the 10 weapons, odds tables; migration + function | off |
| 4 | Computer cars, Grand Prix, Time Trial, Eliminator; guided first go with Chief | off |
| 5 | Art, music, voice; 4 tracks loaded one at a time; home card | **switch on** (solo game complete) |
| 6 | Live 2 to 4 player races in a Cloudflare room (`IronRace` in the classlive-edge Worker); class-sized message test | on |
| 7 | Demolition Derby, Free-for-all, Flag Raid (solo, vs computer cars) | on |
| 7b | The arena games live with friends (the room keeps the score) | on |
| 8a | Achievements, trophies, best-lap boards, teacher "cups won" | on |
| 8b | Garage shop (looks only: all 9 cars stay free, as they have been since Stage 5) | on |
| 8c | Salvage Hunt | on |

Each stage checks the six "Runs well" rules (section 9) and writes the real numbers in its PR. Going live (Stage 5): Site Pulse (`iron_races` is its own table, so `pulse_plays` + the `UNITS` word "races"), the Games Hub Pulse dashboard row, Reset my turns, Students tab question counts (the shared modal notes them), a "What's new" line.

## Stage 2 results (2 Dec 2026)

- **Engine** `shared/iron/`: `config.ts` (every number above; own `sin`/`cos`, and `atan2` in `track.ts`, so every browser and the server agree), `track.ts` (closed Catmull-Rom centre line sampled every ~2 m, widths, banking, heights, jump ramp + pit, pads, nitro cans, box/circle obstacles; `locate` walks from the last sample), `physics.ts` (`step(world, inputs)` for every car: launch / stall, engine and brakes, rough verge, powerslide with blue / orange boosts, speed-dependent turning, nitro, ramps and pits, walls, obstacles, mass-shared bumps, slipstream, laps through 3 checkpoints, suspension bounce and body roll), `inputs.ts` (one code 0 to 71 a step, logs as `step.code` changes), `bot.ts` (one simple computer driver: lanes, dodging obstacles, corner speeds, slides, nitro; Stage 4 adds levels), `race.ts` (grid, places), `replay.ts` (the server's replay), `tracks/testYard.ts` (1,037 m a lap).
- **Measured:** a 224-second 8-car race (4 laps) replays in **73 ms** in Node (budget 300 ms), the same every time and the same as the race driven live from its recorded log. A 3-lap race driven by the computer driver at the keys is about 2,100 key changes (14.5 KB to send); a person steers in fewer, longer presses.
- **Look** `src/games/iron/`: full window `.ir-window`; the 3D scene behind the garage (the camera circles the chosen car); 9 cars built in code (two merged meshes + wheels each, one shared material set); sunset sky; scrapyard scenery (crushed-car stacks merged into one mesh, containers, cranes, floodlights); countdown lights on the start gantry; scrolling boost pads; spinning nitro cans; 200 pooled particles (exhaust flames by boost level, slide sparks, tyre smoke, dust, crash sparks); screen shake and a speed FOV kick; minimap; place / lap / speed / nitro / slide / draft HUD; shouts ("PERFECT LAUNCH!", "ORANGE BOOST!"); podium with confetti. Sounds made in the browser (a V8 by class, beeps, whooshes, crunches). Touch: the car accelerates by itself; steer, brake, slide and nitro buttons.
- **Quality:** Auto / Smooth / Pretty (saved on the device). Pretty = bloom and every particle; Smooth = no bloom, half the particles, 0.75 resolution; Auto drops to Smooth after 3 s under 45 fps.
- **Preview:** `npx vite --config vite.iron-preview.config.ts` (`?auto=1`: a computer driver steers your car); the podium shows the replay check ("Server check: your race replayed exactly").
- **Tests:** one so far (feel + replay in one test, test 1 and 2 of section 11), and Circuit Racer's two physics tests were merged into one, to stay under the suite's 650 cap. Iron has 7 of its 8 left.

## Stage 3 results (2 Dec 2026)

- **Crates** (`TrackDef.crates`, Test Yard has 4 rows, 15 crates): a car that drives through one smashes it (back after 2 s) and, with empty hands, opens the weapon roulette. Computer cars roll at once; your car waits for your answer. Under a Scrambler a crate is an oil slick instead.
- **Weapons** `shared/iron/items.ts`: the 10 of section 3 with odds tables for 1 to 8 cars by place (1st never gets Turbo Charge or Hunter Drone, nothing homing in the first 15 s after GO, the arena row separate), each roll from the race seed + car + crate number, so the server's replay deals the same weapons. Oil Slick drops behind (hold brake as you fire: 10 s of armour); Missile and Wrecking Ball spin cars out; Turbo, Tow Hook, Scrambler (for 5 s crates act like oil), Crusher (a press on your roof flattens cars that get close), Hunter Drone (flies to 1st), EMP (slows every car ahead), Falling Girder (lands on the leader after a warning ring). Your own drop can't hit you for 1 s. Each has its own look in `src/games/iron/weaponFx.ts` (smoke trails, explosions, shields, the girder's shadow ring, the drone) and sound.
- **The question pauses the race** (James, 3 Dec 2026 NZ; until then the computer driver steered your car while it was open): the shared `QuestionModal` opens and no steps run until it closes, so every car and the clock wait; the roulette spins at least 1 s once the race carries on. The server marks the answer: right = a weapon (quick right = the triple of a triple weapon), wrong = one Oil Slick and the right answer. No mark within 1.5 s = a plain roll now and the answer marked at the finish (at most 3 a race). Skipping, or leaving it 20 s, is punished (James, 3 Dec 2026 NZ): no weapon, the car spins out and its oiled tyres hold it to 60% top speed with no nitro for 30 s (`SKIP_SLOW`, `SKIP_STEPS`; ArmKind `skip`, server: no mark = skip). Salvage Hunt: a skip takes 10 s off the clock. Live races: a pit crew question still unanswered at the start is a skip load (3) and does the same when its crate comes.
- **Server:** migration `20261202051952_iron.sql` (`iron_progress`, `iron_races`, `iron_questions`, `iron_answers`, all RLS on with no pupil access; `my_iron()` for a pupil's own; `app_settings.iron_enabled` on to start; `teacher_set_iron`; hub row with counts, rules, last played and `iron_reset_turns`; `iron` in `teacher_set_unlimited_today`). Function `iron`: load / start (20 questions, only `publicQuestion`s sent, the 8 a day) / answer (marked and claimed once) / finish (the whole 8-car race replayed with each crate's weapon as the server marked it; coins 10 + 8/5/3; hub points 2, or 4 on the podium, through `add_game_points`, none past the day's 8). The finished race is kept on the device and sent again if the school wifi drops.
- **Measured:** 5 computer-driven 3-lap races (149 to 157 s) replay with weapons in **90 to 132 ms** in Node (budget 300 ms), each exactly as driven. 3 to 8 crates a race, so about 5 to 10 server calls a race. A computer-driven race log is 15 to 20 KB (cap 60 KB).
- **Tests:** test 3 (weapons and odds, `shared/iron/items.test.ts`), test 4 (every LADDER skill through the server's marking) and test 5 (handler: a driven race answered right and wrong and replayed, sent twice, another pupil's seed, the 9th race, the switch) in `supabase/functions/iron/handler.test.ts`; the registry test merged 3 into 1 to make room. Iron has 4 of its 8 used; the suite is at its 650 cap.
- **In the browser:** a whole 3-lap race in the preview (computer driver at the keys) finished 3rd and its replay from the seed and the log matched exactly. Checked at phone upright and on its side, iPad and laptop sizes (garage, race HUD, touch pads, podium).
- **Download:** three.js + the renderer is one 149 KB (gzip) chunk loaded when the game opens; the rest of the game is a few tens of KB. No paintings or music yet (Stage 5).
- **Not checked here:** the 4x-slowed Chromebook frame rate (the test browser can't slow its CPU). Auto quality is the safety net; check on a real Chromebook in Stage 5.
- Not in the hub yet (Stage 3 registers it, still switched off).

## Stage 4 results (2 Dec 2026)

- **Computer cars** (`shared/iron/bot.ts`, `BOT_LEVELS` in `config.ts`): Easy 0.6× top speed, no nitro, poor aim, 8% false starts; Medium 0.8×; Hard 0.92×, slipstreams, 1% false starts; Expert full speed, best aim, never false-starts. A racing line worked out once per track, slides on long corners, weapons aimed at the right car. Rubber-banding by the gap to the nearest person: they ease off when far ahead and slide harder when behind. Only random: the race seed, so the server's replay matches. Measured over many races: Expert finishes ahead of Hard ahead of Medium ahead of Easy.
- **Grand Prix** (`shared/iron/cups.ts`): Scrap, Furnace, Dust and Harbour cups, 4 races each, points 15-12-10-8-6-4-2-1, Bronze (Easy), Silver (Medium), Gold (Hard); Silver opens when Bronze is won, Gold when Silver is. +5 coins for a cup win (×1.5 on Gold, so 8). Twists as data: boost pads (Furnace), rain (Harbour, less grip); the Dust storm only cuts sight, so it comes with Stage 5's real Desert Canyon. Every race runs on Test Yard until the 4 tracks land. The cup in progress is kept on the server (`iron_progress.cup_run`); a race that is no longer the cup's next race is refused as stale; a cup already started can be finished past the day's 8 (those races give no coins or hub points). The cup result comes from the server's replayed places only.
- **Time Trial:** solo, no crates, so no maths; your best lap per track is kept in `iron_trials` with the race it came from, and the game rebuilds it by replay and draws it as a see-through ghost car.
- **Eliminator:** you + 7; last car out at 30 s, 50 s, 70 s, then every 10 s; the server places cars by when they went out.
- **Chief's guided first go** (`src/games/iron/Chief.tsx`, drawn stand-in): launch, powerslide, nitro, a crate question, firing, one step at a time; computer cars hang back while Chief talks. Doesn't use one of the 8; skip button; saved on the server (`iron_guide_done`).
- **Menu:** mode tabs (Grand Prix, Quick Race, Time Trial, Eliminator; ↑/↓ to pick, Enter to start), the cup road with Bronze → Silver → Gold medals per cup and the Iron Crown, a cups-won bar (out of 12), "N races left today" and the All done screen (with "Finish the cup" when one is in progress). Podium shows the cup table after each race and the trophy when a cup is won.
- **Preview:** `?cups=scrap:3,furnace:1` starts with cups won; `?guide=1` shows Chief's first go again.
- **Measured:** a 211 s cup race with 7 Expert cars replays in **88 to 91 ms** in Node (budget 300 ms). Calls a race: Grand Prix and Quick Race about 8 (start + about 6 answers + finish), Eliminator about the same, Time Trial 2 (start with the ghost, finish), Chief's go 3 to 4. Download: three.js + the renderer **151 KB** gzip (was 149); the rest of the game code a few tens of KB more than Stage 3. Live messages, bumps and wifi unchanged (no live races yet).
- **Tests:** folded in, none added. Test 2 (physics) gains false starts, rubber-banding, the racing line, the 4 levels' order and a Grand Prix replay with Expert cars; test 5 (handler) gains Silver locked, Chief's go, a whole Bronze cup (with a race past the day's 8 and a duplicate send), Time Trial with its ghost and Eliminator places. The database test covers `iron_trials`, the new functions refusing pupils, cups, stale cup races, laps and the ghost. Iron still uses 4 of its 8.
- **Not checked here:** the 4x-slowed Chromebook frame rate (Stage 5, on a real Chromebook).

## Stage 5 results (2 Dec 2026)

- **Art:** 40 paintings (`docs/IRON-ART-PLAN.md`): home card, landing, podium, 9 car + driver portraits, 4 track pictures, 4 loading screens, 4 skies, Chief (the SVG stays as his fallback), 10 weapon icons, 4 cups and the Iron Crown. The Garage shows the chosen car's portrait between its stats and the car buttons; laid out for upright phones (one column), phones on their side (no portrait), iPads and laptops (1366 x 640 hides the stats panel).
- **The 4 tracks:** Scrapyard, Steel Foundry, Desert Canyon (Dust storm twist, sight only) and Night Docks, each with a shortcut, a big jump, boost pads and its timed hazard (crusher, molten pour, falling rocks, swinging crane load) run from the race clock, so the server's replay matches. Each cup's races run on its tracks; Quick Race, Time Trial and Eliminator get a painted track picker (T cycles). Each track's look (sky, scenery, hazards) loads only when it is picked, behind its painted loading screen (at least 1.4 s).
- **Music:** `game-iron` 60 s menu loop through GameMusic, and a 2-minute loop per track (`useMusic('game-iron-<track>')`), only once the race is ready, behind the sound switch.
- **Voice:** Bella reads 20 clips (`src/games/iron/voiceLines.ts`): Chief's welcome and every guided-go tip (keys and touch), 3-2-1-Go, final lap, knocked out, new best lap, cup won and the Iron Crown.
- **Going live:** code switch ON, `iron` in `registry.test.ts`, Site Pulse counts finished `iron_races` (UNITS "races"; the 28-day window fits inside the 30-day keep), Games Hub Pulse dashboard row, Reset my turns (`iron_reset_turns`, Stage 3), Students tab question counts (the shared question modal notes them), a What's new line.
- **Measured:** 8 Expert cars, 4 laps, replayed in Node: Scrapyard 192 s race in 80 ms, Foundry 224 s in 90 ms, Canyon 234 s in 91 ms, Docks 198 s in 84 ms (budget 300 ms). Download before the first race about 1.4 MB (720 KB is the menu music), to the first race about 3.3 MB (renderer 155.7 KB gzip, loaded only when a race starts; track music 1.44 MB), each new track about 1.57 MB (budget 3 MB).
- **Tests:** none added. The 4 tracks are folded into test 2 (replay on every track), the paintings into `src/games/art.test.ts`; the voice-lines test is the kit's. Iron still uses 4 of its 8.
- **Not checked here:** a real Chromebook's frame rate (screens were checked in headless Chromium at 1366x640, 1366x768, 1024x768, 768x1024, 820x1180, 844x390 and 390x844).

## Stage 6 results (3 Dec 2026 NZ)

- **Maths moved before the race** (James's pick): the pit crew in the waiting room, 5 questions, right = weapon, quick = three, wrong or unanswered = oil slick; crates hand the loads out with no question. Solo crate questions now pause the race (PR #1127).
- **Built:** `shared/iron/live.ts` (live race setup, soft pushes, `replayLive`, the finish checks), `shared/iron/room.ts` (`IronRoom`), engine hooks in `physics.ts`/`items.ts` (`World.live`: own crates and cans, no bumps or slipstream, hits only on your own cars, recorded), the `IronRace` Durable Object, the `live-*` function actions, migration `iron_live` (tables `iron_live`, `iron_live_racers`, RLS on, no pupil grants; `record_iron_live`), and the game's Live button, `LiveLobby` waiting room, `LiveSession` and `liveLink` (the preview runs the room in the opener's tab and shares it with other tabs, so two tabs can race).
- **Measured:** class of 28 = 11.1 counted Cloudflare requests a second (section 9 sum 1). A live finish replays one car, so it is about 8× quicker than a solo check.
- **Tests:** all live checks in test 7 (`shared/iron/live.test.ts`, one test: weapons by place, an exact replay of one racer alone with pushes and hits, the server's open/join/pit crew/finish checks, the class-sized room); the old items test is folded into it. Iron still uses 4 of its 8.
- **Not done:** joining from the hub's challenge pop-up (codes only).

## Stage 7 results (3 Dec 2026 NZ)

- **Built:** `shared/iron/arena.ts` (scores, lives, flags, the whistle, places), hooked into the engine (hits that land, from `items.ts`; Flag Raid's crossings and the whistle after the weapons each step; `places.ts` ranks by it), `arenaGame` setups, the `iron` function's `start` for `derby`/`ffa`/`flag`, migration `iron_arena` (record_iron_race takes the modes; no best race time), the menu (7 modes wrap to two rows), the HUD clock and score (lives, points, Red v Blue), shouts, results scores, and Flag Raid's gates, flags and team markers (`src/games/iron/arenaFx.ts`).
- **Measured:** 24 all-computer games (3 modes × 4 tracks × 2 seeds) replayed in 72 to 160 ms each (budget 300 ms). Derby: 12 to 20 lives lost and 1 to 5 cars out a game; Free-for-all: 11 to 31 points scored; Flag Raid: 4 to 6 flags a game.
- **Tests:** test 8 folded into test 5 (the handler test drives each arena game through the server to the same place and checks each mode's ranking); the database test saves each mode. Iron still uses 4 of its 8; the suite stays at 650.
- **Not done:** Flags have no picture of their own yet (code-built gates and flags).


## Stage 7b results (3 Dec 2026 NZ)

- **Built:** claims in `arena.ts` (`arenaClaim`, `applyEffects`; solo applies them in the step, live sends them), the room's score and final order (`room.ts`: `x` claims, `d.x`, `as` on join, `final` 1.5 s past the whistle or when one Derby car is left), the Worker signs the order (`{"fin":ticket}`, ticket `p`) and saves the score at most every 5 s, `live-start` takes `mode`, `live-finish` for an arena game checks the signed order instead of a replay, migration `iron_arena` adds `record_iron_live_arena` (service role only), the waiting room's game picker for the host.
- **Checked:** a two-tab preview Free-for-all ran to the whistle and saved 1st of 2 racers, +18 coins. Test 7 runs each mode through a room and 4 devices: every scoreboard equals the room's, a claim for someone else's car changes nothing; the server refuses a missing or bad order.
- **Known limits:** a device could claim false hits for its own cars (the room only checks it drives them); a room that restarts between score saves loses up to 5 s of claims.

## Stage 8a results (3 Dec 2026 NZ)

- **Achievements** (section 10's table; `iron_counts` through `hub_games`, `iron_players` for a rebuild): Green Light, Chequered Flag, Orange Fury, Cup Crusher, Crate Brain (**5** right in one race, not 10: a race has about 6 crates), Gold Rush, Last Car Standing, Iron Crown. The server's replay counts orange boosts, crates right and a flawless Derby win (`extras.feats`); `record_iron_race` adds them to `iron_progress` and asks the hub to check achievements.
- **Trophies:** Iron Crown (gold in all 4 cups, once) and Wrecking Crew (win a live race against 3 classmates, once a season), from watchers on `iron_progress` and `iron_live_racers`. Shown on the results screen with `AchievementPop` + `TrophyWonLine`. Trophy paintings: placeholder for now.
- **Boards:** 🎮 Game boards → Iron Thunder: fastest Time Trial lap per track (`iron_board`), and the achievements board. Teacher Progress tab: "cups won" of 12.
- **Also:** a live race's big place on the results screen is now among the racers (it showed the place among all 8 cars).
- **Changed from the plan:** the 6 non-starter cars stay free. They have been free to pupils since Stage 5, and taking them away now would feel like a loss; the Garage (8b) sells looks only.

## Stage 8b results (3 Dec 2026 NZ)

- **Garage shop** (`shared/iron/garage.ts`, `src/games/iron/GarageShop.tsx`): 🛠️ Garage on the menu. 8 paint jobs (60 to 200 coins), 5 decals (40 to 120), 4 rims (80 to 150), 4 exhaust flames (120 to 250) and 4 horns (50): 2,700 coins for everything, about 3 weeks of 8 races a day. Each look is bought once and worn on any car; each car keeps its own set. A turntable (`garagePreview.ts`, three.js loaded only when the shop opens) shows the car as it races.
- **In the race:** your car wears its looks (paint, decal on both sides, rims, flame colours); your horn honks on GO. Computer cars race as they come. In live races each classmate's car wears their looks too: the `iron` function puts the worn item ids in the room ticket, the room passes them on in the waiting-room list, and `lookOfWorn` rebuilds the look (looks only, never handling).
- **Server:** `buy` and `wear` actions (garage.ts `buyItem` / `wearItem`), saved by `iron_garage_save` only if the garage is unchanged since it was read and the coins are there (two taps can't spend twice). Migration `iron_garage_salvage` (`iron_progress.garage`, `iron_load` returns it). Checks folded into test 5. The preview takes `?coins=900`.

## Stage 8c results (3 Dec 2026 NZ)

- **Salvage Hunt** (`shared/iron/salvage.ts`, mode `salvage`): solo, 12 gold bolts round the track (placed by the seed, some out wide), 90 s on the clock. Crates still ask maths: a right answer adds 5 s (quick right 10 s, a plain roll 3 s, wrong nothing) instead of a weapon. Ends when the last bolt is found or the clock runs out. Coins 10 + 1 a bolt (+8 for all 12), points 4 for all 12 else 2; one of the day's 8. Saved as 1st only for every bolt (else 4th), so it doesn't hand out wins or podiums; no best race time.
- **Measured:** the computer driver (racing line, not hunting) finds 1 to 5 bolts in 75 s, about one lap, so a pupil steering for them has to hunt: the clock was set to 90 s. A hunt replays in 5 to 40 ms.
- **Look:** spinning gold nuts with a light beam, the HUD clock and 🔩 count, shouts on each bolt and each time bonus, the results headline in bolts.
- **Tests:** folded into test 5 (the server replays a hunt to the same bolts and coins; right answers pushed the clock back; no weapon was armed). Iron still uses 4 of its 8.
