# Star Trader: Fleet and Frontier (set A) and the Alien Invasion (set B)

17 Dec 2026 NZ. James asked for lots of new Star Trader ideas, voted on two pages and said "start this work", with achievements and trophies for everything new.

- Set A vote page (30 Yes of 33): https://claude.ai/artifact/JSbFNBykVexJozLrpqmjTP (db collection `votes`, source `/mnt/project-files/trader-ideas/`). No: Long-range scanner ("already covered with the games suggestions"), Class space station, Class vs the armada.
- Set B vote page (30 Yes of 33): https://claude.ai/artifact/Spq5cnkmSUkRvPUXVgx81H (db collection `votes`, source `/mnt/project-files/trader-aliens/`). No: Pirate truce, School front line, Class sectors.
- James on new ships: there must be a way to pick which ship to fly for each trip, sorted into types so kids know what each is good for (the Hangar, A.1).

**Status:** A.1 LIVE (PR #1307) (Hangar, ship types, Dragonfly, Stag Beetle, Moth, Queen Ant, paint shop, feats base + Fleet trophies). Code: `state.ts` (`buyShip` keep, `swapShip`, `sellStored`, `paintShip`), `feats.ts`, `src/games/trader/Hangar.tsx`, migration `20261217103351_trader_fleet.sql`. New ships draw borrowed stand-ins (`DRAWERS`) and stand-in hold layouts until painted. A.2 LIVE (PR #1309): `crew.ts` (RANKS, rankOf, crew jobs and perks, PETS, petForRank, junkPet), `server.ts` hire/fire/pet + wages in `rollDay` + `noteRank` after every move, `src/games/trader/Crew.tsx` (rank card, crew bar, pets) and the HUD rank badge; migration `*_trader_crew.sql`. Art slots: `paint/ranks/rank-1..10`, `paint/crew/<job>-0..3`, `paint/pets/<id>` (emoji until painted). A.3 LIVE (PR #1310): Minefield Mo + The Phantom on the bounty board (`bounty.ts`), rare mine-layers/phantoms/armadas from rank 4 (`rarePirate`, `A3_RANK`), dogfight mines (`Volley.mine`), phantom fade (`DogfightPlan.hidden`, `shownMs`), armada (`style 'armada'`, `pirateMaxHull`, `pirateBounty`), Star navy patrol (`Pending kind 'patrol'`, action `patrol`, `PatrolPanel`); migration `*_trader_pirates.sql`. A.4 LIVE (PR #1311): `bosses.ts` (Queen Cutlass at `cutlassPlanet`, `cutlassReady` after Vega + rank 6, boss 'cutlass' three-phase gentle fight, 5,000 cr + `Trader.cutlass` laser via `lasers.ts`; Space Kraken at `krakenPlanets` 1 in 25 from rank 5, `Pending kind 'kraken'`, action `kraken`, pearls + `sellPearl`), `KrakenPanel`, Cutlass poster on the bounty board; migration `*_trader_bosses.sql`. Art slots `paint/bosses/kraken`, `kraken-pearl`, flight `cutlass-1..3`, wanted `cutlass`. A.5 LIVE (PR #1312): `frontier.ts` (`wormholes` 2 pairs a week + action `wormhole`; `nebulas` 3 per galaxy, `fogged` planets show ??? on the chart until landed on, `nebulaFind` pets; `covePlanet` + `coveMarket` + action `coveTrade`, `coveOpen` after a wanted pirate or mine-layer), chart layer shown from rank 4 or once the cove is open; migration `*_trader_map.sql`. Fog explorer goal is 3 (galaxies have 3-5 nebula planets). A.6 LIVE (PR #1313): `salvage.ts` (wrecks from rank 3, 1 in 15 / 1 in 6 in a nebula, `Pending kind 'wreck'`, 3 of 4 rooms, robots; mining at mineral/lifeless planets once a day, `Pending kind 'mine'`, depth 5 = Star diamond), `relics.ts` (24 relics, `Game.relics`, Relic shelf in Crew.tsx), Tractor beam + Cloaking device specials (`specialTech`, `Trader.cloakDay`, action `cloak`); migration `*_trader_salvage.sql`. Art slots `paint/relics/<id>`. A.7 merged (PR #1314): `events.ts` (weekly `galaxyEvent`: Gold rush, Solar flare, Space festival, Great drought (replaces Fuel shortage: fuel cost has no galaxy), Pirate holiday, Trade fair, applied in `marketFor` and `eventFight`; nova once a fortnight: 4-day countdown paying 2-2.75x for Medicine/Food/Water, then 1 evacuation day with an empty market (no closing or moving ships: closing blocked quest steps); siege 2 days a week, broken per captain with 3 wins for a 1,500 cr crate, no school total, because James said no to whole-school parts), `Events.tsx` strip on the Trade screen, ☄️/🏰 on the chart; migration `*_trader_events.sql`. A.8 merged (PR #1315): silly pack as catalogue kinds in `system.ts` (sun `shades`, planet `pizza`, ring `partyhat` (striped ring + cone hat in `planet.ts`), belt `ducks` (duck shapes in `extras.ts`), moon look `CHEESE_MOON` = 8), all drawn in code (bake shader kind 16, sunglasses billboard in `sun.ts`); `SystemDesign.whales` {colour} (`WHALES_PRICE` 4,000, `whales()` pod in `extras.ts`, 'Star whales' Forge step); visitors paid in `rollDay` (`visitorFee`: 1% of worth, max 500, needs Forge on and a built sun), `Game.visitors` note on the Trade screen; feats whales/silly (`sillyBuilt`)/visitor_credits; migration `*_trader_forge_fun.sql`. Paint slots: `forge/art/paint/{suns/shades,planets/pizza-N,rings/partyhat,moons/8,buttons/...}`. A.9 merged (PR #1317): `gifts.ts` (GIFT_MAX 5), actions `gift` (classmate checked by the handler from `trader_gift_box`; banned-here goods can't go) and `openGift` (good/qty from `trader_gift_of`, needs hold room); `Game.giftOut`/`giftsOpened` become `trader_gifts` rows in the save's own step via the `trader_gifts_sync` trigger (so nothing is lost or doubled); `Gifts.tsx` box on the Trade screen; handler action `gifts`; migration `*_trader_gifts.sql` + `trader_gifts.test.sql`. Extra achievement Surprise! (open 5). B.1 merged (PR #1318): `invasion.ts` (`invasionReady`: rank index 7 Commodore + quest `sable` finished + an owned Hauler/Fighter priced 6,000+; `Game.invasion` {step, arrived, news}; DECODE_STEPS wreck (any wreck room searched), nebula (`nebulaPlanets[0]`), cove, observatory (highest tech), kraken (`krakenPlanets[0]`); scientist Dr Ione Quill), `noteInvasion` after each landing; `Invasion.tsx` (Decode card / red alert + news on the Trade screen, `ArrivalScene` rift modal, purple tint `st-root--invaded`), 📡 on the chart; art slots `paint/invasion/{signal-0..4,arrival}`. Not yet: new music track, sirens (come with B.2 aliens), Bella reading the news. Migration `*_trader_invasion_signal.sql`. B.2 merged (PR #1319): `aliens.ts` (`alienMeet` 1 in 3 landings after Arrival: drones 40 / abductor 25 / probe 20 / mimic 15; pending kind `alien` with drones/mothership {left,total,tries}, abductor {good,hold,pull}, mimic {mimicAt,tell}; `Invasion.probe` {jumps} ticks each landing and calls a mothership at 0), actions `alien` {ask|flee|pick} and `probe` {ask}, `Aliens.tsx` panels (Mimic = two trader cards, one with a tell: no maths), probe line + Zap button in the red alert box. Mimic is its own encounter (not inside trader deals). Sirens still to come (with music). Migration `*_trader_aliens_wave1.sql`. Art slots `paint/invasion/{drones,abductor,mothership}`. B.3 LIVE (PR #1320): `invasion.ts` `occupiedPlanets` (6 seeded per galaxy, not the start/cove/Decode planets), `isOccupied`, `nearFront` (distance 5), `warMarket` (occupied: market shut; near the front: Food/Medicine/Machines sell x2) applied to `t.market` on landing; landing on an occupied planet starts a `hive` swarm (6 drones) whose win breaks one of 4 panels (300 cr), the 4th frees it (+1,000 cr thanks instead of a sale; market opens on the next visit); `grid` action (2,000 cr) on a freed planet; `retake` in `rollDay` each new week takes back one freed planet with no grid. Chart 👾/🛡️. Migration `*_trader_occupied.sql`. B.4 LIVE (PR #1323): `rift.ts` (RIFT_PLANETS 8: Glimmerholm Glim home, Haven-7 Resistance base, Gloop +2 fuel, three Glim markets Shimmerreef/Ember Spire/Voltara each cheap in one good, Hollowmoon drone swarm on every landing, The Far Gate for B.6; ALIEN_GOODS jelly/glow/plasma in a separate 10-slot alien crate; prices wobble each hop via `riftPrices`; `alienSellPrice` by planet tech, +10% with a Glim). `rift {to}` action: from the gate (Decode step 4 planet, `riftGate`) to a Rift planet, hop (2 fuel + gravity, uses a jump), `to: -1` back to the gate; while `invasion.rift` is set only `RIFT_MOVES` work (no jump/trade). `translator` 3,000 cr at Haven-7 (needed to buy from or talk to the Glim); `glimGift` 3 goods to the Elder: a Glim (Pibbli) joins; `alienBounty` b25/b100/b250 (drones_zapped); `convoy` job: 3-5 refugee ships to a random free galaxy planet, landing there starts a `convoy` swarm (2 drones a ship, a wrong answer loses a ship, 300 cr a safe ship). UI `src/games/trader/Rift.tsx` (RiftPanel replaces Trade in the Rift, RiftGalaxyCard at the gate/anywhere for selling), header shows the Rift planet. Preview tool "The Rift". Migration `*_trader_rift.sql` (5 achievements). Rift planets use the galaxy planet picture until painted (art slots `paint/invasion/rift-<n>` to add). B.5 part 1 LIVE (PR #1325): `alientech.ts` (ALIEN_PARTS coil/prism/core, 3 of a kind build Plasma cannon (+1 drone zapped per right answer), Phase shield (half alien damage, Abductor needs one more pull) or Warp jump (Rift hops free of jumps, 1 less fuel); `partDrop`: 1 part from a drone/hive swarm, 2 from a mothership or crystal walker; Sonic cannon 2,500 cr (+1 drone per answer, needed for crystal walkers: new `crystal` alien, 12% of meetings, 5 cracks, 600 cr); captured ship = SHIPS[10] Glim Skimmer, type `alien` (`ShipRule.alien`: never in shipyards, can't be sold or traded in, refused at Star navy planets), rebuilt for one of each part + 3,000 cr into the Hangar; CODEX 8 entries (made-up + real space fact) filled automatically by `noteCodex` after every batch). Actions `alienBuild {tech}`, `sonic`, `capture` at Haven-7 (`AlienWorkshop` in Rift.tsx); codex `<details>` in the red alert box. Migration `*_trader_alien_tech.sql` (4 achievements, trophies Xenologist + Alien Ace). Art slots `paint/invasion/{crystal,codex-<id>}`; Glim Skimmer borrows the Firefly drawing. B.5 part 2 LIVE (PR #1328): Alien Forge pack in `system.ts` (`alien` flag on Priced/PlanetInfo; PlanetKind `hive`, moon look `GLIM_MOON` 9, TechKind `spires`, SystemTechKind `sungrid` + `mothership`; `alienBuilt`, `usesAlienPack`; the forge action refuses pack pieces before Arrival day; Picker hides them until `alienPack`), viewer: bakeShaders kind 17 hive cells + Glim moon branch, `P.spires`, sungrid cage and mothership in `systemTech`. Defend your Forge: `rollDay` rolls a raid (1 in `RAID_IN` 4 days, built sun + forge on) stored as `invasion.raid {day, defended}` (`forgeDefence`: built tech pieces, +2 for the grid, max 6 of `RAID_DRONES` 8); `defend` action starts a `raid` swarm (400 cr, feat raids_beaten); button in the red alert box. Migration `*_trader_alien_forge.sql` (3 achievements). Preview buttons: alien system, alien raid. B.6 built: `queen.ts` (HOMEWORLD_GATE 7 = The Far Gate, QUEEN_PHASES shield shell 5 / drone swarm 6 / tractor beam 4 / final rage 6 right answers, wrong answers cost 4-8 hull (halved by the Phase shield, never below 1), Plasma cannon counts double, QUEEN_TRIES 40 then she rests (gentle loss), 10,000 cr; ENDINGS peace/victory; DEFENDER_TITLE; `peacePrice`). Actions `queen` (at The Far Gate, needs all 3 alien tech) and `ending {pick}` (any time after, changeable; victory also leaves and closes the Rift). `invasion.queen` ends the invasion: `invasionOver` stops landing encounters, raids, occupied planets and war prices (`isOccupied` false); `invaded()` false (no red tint). Peace: `alienGoods` buy at any galaxy planet at 1.5x (RiftGalaxyCard alien shop). UI: homeworld box on The Far Gate (Rift.tsx), queen panel (Aliens.tsx), ending choice + change link in InvasionStrip, EndingScene (parade), Galaxy Defender line on the rank card (Crew.tsx). Migration `*_trader_hive_queen.sql` (3 achievements = medal set, trophy Defender of the Galaxy). Art slots `paint/invasion/{queen,queen-<phase>,ending-peace,ending-victory}`. Still to do across Set B: sirens/music, Bella reading news, all paintings.

## Rules for every stage

1. **One PR per stage**, merged and checked live before the next starts (CLAUDE.md "Merging to main"). Update this Status line, project memory (`trader-ideas-32`) and the Prompts board after each merge.
2. **The server decides.** Everything new lives in the saved `Game` JSON (`shared/trader/server.ts`) and is played by pure functions in `shared/trader/`, replayed by the server from seeds, like fights and junk runs today. The browser only shows.
3. **Saves stay compatible.** Every new `Game` / `Trader` field is optional; a missing field means "none yet". Old saves load unchanged.
4. **Maths as now.** New fights and runs ask the day's questions through the existing `Ask` / `mark` path (`QUESTIONS_PER_DAY`); wrong is weaker, never over; maths-off classes get full power. No extra maths in quests (James, 3 Dec).
5. **Achievements and trophies for each stage** (James, 17 Dec), won once and kept (no season wording, `repeat 'once'`). They come from one new counter object `Game.feats` (below), so each stage only adds rows.
6. **Art:** drawn stand-ins first, then painted on JamesGaming via Remote Control straight after the stage merges, one try per picture, weak ones repainted (memory `art-fetching`). Each stage lists its pictures. No new Bella lines unless a stage says so.
7. **Tests:** add checks to the existing trader test files (`shared/trader/trader.test.ts`, `quests.test.ts`, `server.test.ts`, `system.test.ts`, `TraderGame.test.tsx`), not new files.
8. **Late game is optional.** Nothing here makes the early game harder. New pirates and events only turn up for ships and ranks that can cope (gated by Captain rank, below).

## Shared base (built in A.1)

- **`Game.feats: Record<string, number>`**: counters for achievements and trophies (`ships_owned`, `kraken`, `cutlass`, `wrecks_searched`, `relics`, ...). Only `shared/trader/feats.ts` writes them (`bump(g, key, n)` / `setMax`).
- **Migration (A.1):** `trader_feat_rules(feat text, goal int, trophy text null)`; `trader_counts` adds every `game.feats` key as a measure `trader_feat_<key>`; a trigger on `trader_games` update compares old and new `game->'feats'`, awards any trophy whose feat crossed its goal (`award_trophy`, once) and calls `game_progress_changed` so achievements tick. Later stages only insert `achievement_measures`, `achievement_types`, `trophy_types` and `trader_feat_rules` rows.

## Set A: Fleet and Frontier

### A.1 Hangar, ship types, four new ships, paint shop

- **Hangar** (`Game.hangar`): every ship bought is kept with its own gear, pods, tank, hull and specials instead of being traded in. "Swap ship" at any shipyard planet (tech 4+) is free; cargo must fit the new ship's holds, otherwise the swap is refused with how many to sell. Selling a ship from the Hangar gives the old trade-in value. The flown ship stays in `t` (so every rule that reads `t.ship` keeps working); the others are stored in `hangar: StoredShip[]`.
- **Types** (`SHIPS[i].type`): Scout, Hauler, Fighter, Sneak, All-rounder, shown as a badge and four bars (Cargo, Fight, Speed, Sneak) on the shipyard and Hangar. Existing ships: Flea Scout, Gnat Fighter, Firefly All-rounder, Bumblebee All-rounder, Beetle Hauler, Termite Hauler.
- **New ships** (added at the end of `SHIPS`, so saved ship numbers don't change):
  - Dragonfly (Scout): 12 holds, 0/0 slots, tank 24, hull 60, fuel half price, +2 jumps a day, flee 80, 1,800 cr, tech 5.
  - Stag Beetle (Fighter): 30 holds, 2 weapons / 1 shield, hull 180, laser shots +25%, flee 30, 6,500 cr, tech 6.
  - Moth (Sneak): 25 holds, 0 weapons / 1 shield, hull 70, encounters with pirates and customs halved, flee 70, 4,000 cr, tech 5.
  - Queen Ant (Hauler): 100 holds, 1 / 2, hull 260, fuel 2 per jump, a bigger pirate target (+1 tier chance), 25,000 cr, tech 7.
- **"Best ship" hint** on quests and the bounty board (a type badge).
- **Paint shop** (`Game.looks`): paint colours, stripe, name on the side (checked with the Forge's naughty-word list), engine trail (plain, rainbow, sparkle, flame). Shown in junk runs, dogfights and the Ship tab. Prices 100 to 800 cr.
- **Feats:** `ships_owned`, `paints`. Achievements: Fleet of 3, Fleet of 6, Every ship (10). Trophy: **Fleet Admiral** (own all 10 ships).
- **Art:** 4 ship paintings (top-down, like `art/paint/ships/`), Hangar backdrop, 5 type badges, paint-shop card.

### A.2 Captain ranks, crew, ship pets

- **Ranks** (`feats` based, worked out by `rankOf(g)`): 10 ranks from Cadet to Admiral of the Stars, from rank points: 1 per profitable jump, 3 per pirate beaten, 10 per quest, 5 per wreck searched, etc. Each rank shows a badge on the HUD and adds a hat or badge for the captain picture. Rank gates late-game things (A.3 pirates from rank 4, Queen Cutlass rank 6, set B from rank 8).
- **Crew** (`Game.crew`): hire at a planet's bar (tech 3+), up to 3: Gunner (+1 banked charge), Engineer (repairs half price), Pilot (+15 flee), Trader (+1% on sales), Navigator (+1 jump a day). Wage paid each new day; can't pay, they leave. Names and faces from a list of 20.
- **Ship pets** (`Game.pets`, `Game.pet`): 8 pets (space cat, robot puppy, glow jellyfish, ...) found rarely in junk runs, wrecks, nebulas, or after rank-ups. The chosen pet rides on the bridge and cheers on wins. Small perk each (cosmetic, plus one tiny bonus like +1 crate).
- **Feats:** `rank`, `crew_hired`, `pets`. Achievements: Lieutenant (rank 4), Commander (rank 7), Admiral (rank 10), Full crew, 4 pets, All 8 pets. Trophies: **Admiral of the Stars**, **Pet Collector**.
- **Art:** 10 rank badges, 20 crew faces (5 jobs x 4), 8 pets.

### A.3 New pirates: Minefield Mo, Phantom ship, Pirate armada, Star navy patrol

- New fight styles in `shared/trader/flight.ts` beside `zigzag`, `sniper`, `swarm`: `mines` (mines drift into lanes; a banked shot clears one; a hit is a normal shot), `phantom` (the ship can only be hit while it shows; a right answer keeps it showing longer), `armada` (2 scrappy pirates then a raider, one fight with three health bars and a breather question between waves).
- Minefield Mo and the Phantom join the bounty board's weekly picks and also turn up as rare tier-1/2 pirates from rank 4. Armadas: 1 pirate roll in 8 at pirate-haven planets from rank 4.
- **Star navy patrol:** carrying banned goods into a Star navy planet can start a chase (the existing flee chase, roles swapped): outrun it to keep the goods, or pay the fine as now.
- **Feats:** `mines_cleared`, `phantoms`, `armadas`, `patrols_escaped`. Achievements for each (1 and 10). Trophy: **Armada Breaker** (beat 10 armadas).
- **Art:** Mo's ship, mine, Phantom ship, armada flagship, patrol cruiser, wanted posters.

### A.4 Bosses: Queen Cutlass and the Space Kraken

- **Queen Cutlass:** Rust-Beard's big sister. A "Wanted: Queen Cutlass" card appears after quest 20 (Vega) and rank 6. Three-phase fight like Rust-Beard's (shield ring, drone swarm, giant cannon), gentle (nothing taken on a loss). Reward 5,000 cr and her Cutlass laser (a Military laser that never needs a slot).
- **Space Kraken:** lives in the far corners of the chart (planets furthest from the start). 1 jump in 25 there from rank 5. Tentacles grab the ship: each right answer (or banked charge) pries one off; 6 tentacles. Win: a Kraken pearl (sells for 2,000 cr, or keep it for the relic shelf). Lose: knocked, nothing taken.
- **Feats:** `cutlass`, `kraken`. Achievements: Cutlass beaten, Kraken tamer (1), Kraken master (5). Trophies: **Queen Cutlass**, **Kraken Tamer**.
- **Art:** Cutlass portrait, her ship, 3 phase looks; Kraken (body + tentacle), pearl.

### A.5 The map: wormholes, nebula fog, the Pirate cove

- **Wormholes:** 2 pairs on the chart, placed from the week's seed (`galaxy.ts`), moved each Monday. Jumping to one lands you at its twin; no fuel, still a jump.
- **Nebula fog:** 3 coloured nebula patches cover parts of the chart (fixed per galaxy). Planets inside show as "?" until visited (uses `Game.visited`). Nebula jumps have a small chance of a pet, relic or lost ship (A.6).
- **Pirate cove:** a hidden planet that appears on your chart once you learn the password (beat any wanted pirate, or Minefield Mo). Buys and sells every good, including banned ones, prices swing ±40% each day; no customs; pirates never attack you on the way in.
- **Feats:** `wormholes`, `nebula_planets`, `cove_trades`. Achievements: Wormhole hopper (10), Fog explorer (every nebula planet), Cove regular (20 trades).
- **Art:** wormhole swirl, 3 nebula textures, cove planet painting.

### A.6 Wrecks, asteroid mining, tractor beam, cloaking device, alien relics

- **Derelict wrecks** (1 jump in 15, more in nebulas): pick up to 3 rooms (cargo bay, bridge, engine room, crew cabins). Each room is one question: right finds loot (goods, credits, a relic, rarely a pet); wrong finds nothing. One room in five has a sleeping robot that wakes up (a quick gentle fight).
- **Asteroid mining** (rocky/mineral planets, once a day each): a drilling run; each right answer in a row drills deeper (Ore, then Crystals worth more, then a rare Star diamond relic). Stop any time.
- **Tractor beam** (Gear shop, 900 cr, tech 6): +1 crate in junk runs, picks up a beaten pirate's dropped cargo (a share of their loot).
- **Cloaking device** (Gear shop, 2,500 cr, tech 7): once a day, skip one pirate or customs encounter (a button on the encounter). Kept, recharges each day.
- **Alien relics:** 24 relics, each with a painting and a two-line mystery story, on a "Relic shelf" in the Ship tab. Found in wrecks, mining, nebulas, junk runs, the Kraken.
- **Feats:** `wrecks_searched`, `mined`, `relics`, `cloaks`. Achievements: Salvager (10 rooms), Miner (25 drills), Relics 6 / 12 / 24. Trophy: **Relic Hunter** (all 24).
- **Art:** wreck scene + 4 rooms, drill scene, tractor beam and cloak icons, 24 relics.

### A.7 Events: galaxy news events, a star going nova, planet under siege

- **Weekly galaxy event** (one a week from the school's week seed, in the news ticker): Gold rush (Ore up), Solar flare (lasers -20%, shields +20%), Space festival (Fireworks and Lollies wanted), Fuel shortage (fuel x2), Pirate holiday (no pirates), Trade fair (+5% on all sales).
- **Star going nova:** once a fortnight a star starts a 5-day countdown. Its planets pay x2 to x3 for Medicine, Food and Water; on day 5 it is evacuated and closed until Monday (anyone there is moved to the nearest planet).
- **Planet under siege:** a planet is blockaded for 2 days (school-wide, from the seed). Jumping there means a pirate fight; each win at the siege counts for the school (shared count in `trader_news` / school market table). Break the siege (school total 15 wins) and everyone who helped gets a reward crate.
- **Feats:** `nova_runs`, `sieges`. Achievements: Nova rescuer (10 deliveries), Siege breaker (helped 3).
- **Art:** 6 event banners, nova star, siege blockade.

### A.8 Forge: star whales, silly pack, Forge visitors

- **Star whales** (Forge life piece, 4,000 cr): a pod of 3 whales swimming round the system in the 3D view; pick a colour.
- **Silly pack** (Forge pieces, `silly: true` with a "why it couldn't be real" fact): Cheese moon, Pizza planet, Rubber-duck asteroid belt, Party-hat planet (a ring kind), Sunglasses sun.
- **Forge visitors:** each new day, a finished system earns a fee: 1% of its built value, up to 500 cr a day, paid on the first jump of the day with a "12 tourists visited" line.
- **Feats:** `whales`, `silly`, `visitor_credits`. Achievements: Whale watcher, Silly builder (all 5), Tourist trap (10,000 cr from visitors).
- **Art:** whale model texture, 5 silly textures, Forge picker cards.

### A.9 Cargo gifts

- Once a day, send a small crate (up to 5 units of one good from your hold) to a classmate. It waits in their "Gifts" box at the next planet they dock; they tap to open. Nothing can be lost; banned goods can't be sent.
- New table `trader_gifts` (from, to, good, qty, sent, opened), RLS, class-only, made and opened through the trader function. Names shown as each pupil's hub name.
- **Feats:** `gifts_sent`, `gifts_opened`. Achievements: Generous (10 sent). Trophy: **Star Santa** (50 sent).

## Set B: the Alien Invasion (late game)

**Unlock:** rank 8 (A.2), Rust-Beard beaten, and a Hauler or Fighter worth 6,000 cr+ in the Hangar. Then the signal starts. Pupils who haven't unlocked it see nothing change. All invasion state is in `Game.invasion` and is per pupil (no whole-school parts: James said No to those).

### B.1 The signal, Decode the message, Arrival day, red alert, invasion news

- Crackly signal on the bridge, then a 5-step "Decode" quest with a new scientist character (no extra maths, like quests 11-20): find signal fragments in a wreck, a nebula, the Pirate cove, a telescope planet and the Kraken's corner. Each step shows more of the alien picture.
- **Arrival day:** a cut scene (the chart cracks open with a purple rift, music changes, Galaxy News breaks in). After it: red alert bar, new music track, sirens when aliens are near, purple space dust.
- **Invasion news:** news lines about the pupil's own war (freed planets, sightings), read by Bella.
- Feats/achievements: Signal found, Decoder. Trophy: **First Contact**.

### B.2 Aliens, wave one: Zorblet drones, Abductor saucers, Watcher probes, Mimics

- Drones (swarm fight of 5 to 8 small ships, each right answer zaps one), Abductors (tractor-beam race to keep a cargo pod), Watcher probes (follow you on the chart; destroy within 3 jumps or a mothership comes), Mimics (a trader deal with a tell; spot it to catch them).
- Feats/achievements: drones zapped (50, 500), pods saved, probes destroyed, mimics spotted.

### B.3 Occupied planets, Hive motherships, war prices, planet defence grids

- 6 planets in the pupil's galaxy turn purple (occupied): market closed, neighbours' prices swing (war prices: Medicine, Machines, Food x2 near the front).
- A mothership over each: break 4 shield panels over several visits (a fight each), then free the planet: its market reopens with a Thank-you sale.
- Defence grid (2,000 cr) on a freed planet stops it being taken again; it shows your name on your chart.
- Feats/achievements: planets freed (1, 6), grids built. Trophy: **Liberator** (all 6 freed).

### B.4 The Rift, alien goods, the Glim, universal translator, resistance base, refugee convoys

- The Rift: 8 new alien planets past a rift at the chart's edge, with odd rules (fuel-eating gravity, hourly markets).
- Alien goods: Star jelly, Glowstones, Plasma cells, sold only by friendly aliens, worth a lot in human space.
- Universal translator (gear) lets you talk to the Glim (friendly alien race); help them and one joins your crew.
- Resistance base: hidden hub with an alien-tech shop and an alien bounty board.
- Refugee convoys: escort 3 to 5 slow ships through a drone attack; each one safe pays and is thanked on the news.
- Feats/achievements: Rift explorer, Glim friend, convoys (1, 10).

### B.5 Alien tech, Sonic cannon, crystal walkers, captured alien ship, codex, Alien Forge pack, Defend your Forge

- Alien tech salvage: parts from beaten aliens; 3 matching parts build Plasma cannon, Phase shield or Warp jump.
- Sonic cannon (gear): breaks crystal walkers (laser-proof aliens) and drone swarms, weak against pirates.
- Captured alien ship: a new Hangar type "Alien" (glowing, fast, can't land at Star navy planets).
- Alien codex: scan each alien kind (painting, made-up fact, real space fact).
- Alien Forge pack: hive planet, alien moon, crystal spires, sun defence grid, captured mothership in orbit.
- Defend your Forge: now and then aliens attack your system; built tech fights back (a short fight).
- Feats/achievements: alien tech built, codex full. Trophies: **Xenologist** (codex), **Alien Ace** (captured ship).

### B.6 The alien homeworld, the Hive Queen, Peace or victory, invasion medals

- Homeworld at the far end of the Rift, shielded until all three alien-tech pieces are built.
- The Hive Queen: four-phase fight (shield shell, drone swarm, tractor beam, final rage), gentle loss.
- Ending choice: Peace (aliens become traders, alien shops open everywhere) or Victory (the Rift closes, a victory parade). Both good; either can be chosen again later from the Glim.
- Medals: Defender of the Galaxy trophy, a Galaxy Defender captain title, invasion medal set.

## Order and size

A.1 to A.9, then B.1 to B.6: fifteen PRs. Set B needs A.1 (Hangar for the alien ship), A.2 (rank gate), A.3 styles (swarm/mines reused), A.5 map pieces and A.6 wrecks.
