# Open source games we can reuse as maths games

Research done 18-19 Dec 2026 NZ in the old account (thread "Find reusable open source games"). Two deep GitHub searches: 816 + 750 repos screened, 50 + 34 cloned and read, 15 + 20 scored. Old pages (old account only): first 15 https://claude.ai/artifact/LbQrX2XkxsJPHr11jh3SvU, second 20 https://claude.ai/artifact/1XwYtWLXDh5Je4gEY4QMG2, checklist doc https://claude.ai/artifact/YY3PCaV5oH6abe7fqTy7tz. This file holds everything from them.

## Must pass (every game)

- MIT, BSD, Apache or CC0 covering code AND art AND music (OFL fonts fine). CC BY art is out (credit burden), fan art is out.
- Runs in a browser, JS/TS, on iPads and laptops (touch matters).
- No ads, analytics, tracking, online servers, open chat. A switch that turns them off is OK only if our build sends nothing.
- Suits primary kids (ages 5-12) and is fun on its own; maths comes from ladder questions dropped into the loop.
- Not already in Games Hub, and not a copy of a famous game.

## Score (out of 20)

Checklist 10 lines (1 yes, 0.5 partly) + Games Hub fit /5 counted twice (kid appeal, iPad touch, how naturally maths fits, low overlap with our games, port size).

The 10 checklist lines, from James's doc "What the perfect reusable open source game has":
1. LICENSE file and CREDITS.md (every outside asset with author, source, licence; no unclear assets)
2. README with screenshot, demo link and run in 3 commands
3. Folder map and "How to change it" (add a level, change questions, swap art)
4. Engine apart from content, content in data files (JSON/config)
5. Event hooks (question asked, answer given, level done, game over) and one start function like `startGame(container, options)`
6. All art/sound in one assets folder, sizes listed, sources kept (layers, prompts)
7. All on-screen text in one file
8. Static build, a few tests for rules that matter, CI on PRs
9. No tracking; saves go through one swappable save function
10. Works embedded (page element or iframe), host can mute, accessible (text size, colour-blind safe, pause)

## Already built from open source (in `src/games/`)

Citty (`citty`, r4nt/citty), Snack Hole (`snack`), Hearthlight (Class Live `hearth`), KleptoKitty (`klepto`), Paper Boat (`boat`, heybono/paper-boat), Solis Isle (only its sky clock, into Sky Isles), plus earlier ports: Cozy Island (`cozy`), Tiny Town (`tinytown`, Little City), Harvest Hollow (`hollow`), Reel Bay (`reel`, Tidewater), Cinderwatch (`cinderwatch`), Deepglow (`deepglow`, wyrdloom), Bolt Brawlers (`brawl`, neon-fist), Boost Ball (`boostball`, KICKOFF), Marble Rush upgrade (Marble Loco). Each has a note in `memory/` and a `docs/<ID>-PLAN.md`. Keep each port's licence and a "Based on X by Y" credit.

## List 1 (18 Dec 2026), best first

| # | Game | Repo | Score | Maths idea | Watch out |
|---|---|---|---|---|---|
| 1 | Citty | r4nt/citty | 17 | Maths gates on gems, Spark asks a ladder question | BUILT |
| 2 | Snack Hole | SamadiPour/snack-hole-game | 15.5 | Swallow only props that answer (multiples of 4…) | BUILT; swap the little people it swallows |
| 3 | Pocket Maine | jamesccupps/PocketMaine | 15 | Fares and change, weight limits, distance/time before each LOAD | One HTML file, no tests; reskin to NZ ports |
| 4 | Capybara Afternoon | gridlocdev/capybara-afternoon-game | 15 | Telling time, "how long until…" (Y1-4) | Small, docs; bundle Google Fonts |
| 5 | Moon Garden | gibeontool/moon-garden | 15 | Grid coordinates, patterns, fractions of water | One HTML file, tests, no CI; easy first port |
| 6 | Penguin Idle | Atsukio/penguin-idle | 15 | x1/x10/x100 buys = place value, golden fish question | Overlaps Potion Shop (idle) |
| 7 | Hearthlight | Hearthlight/hearthlight.github.io | 15 | Party Mode as Class Live, answers charge specials | BUILT; turn off relay visit counts |
| 8 | Bee Garden | arnicas/bee-garden-game | 14 | Nectar jar fractions, trips to 1 L | iPad landscape only; 72 tests |
| 9 | Storm Passage | heldeneye/storm-passage | 13 | Sail to the right-answer buoy, compass bearings | Make no-lightning the default |
| 10 | Regolith (Moon Rover) | winchxyz/moon-rover | 13 | Coordinates, distance, battery %, bearings (Y5-8) | Eerie, older pupils |
| 11 | Lumi and the Longest Night | Zem0m0/lumi-longest-night | 12.5 | Light the flower with the answer (Y1-3) | One file, no docs |
| 12 | Cozy Island Match | JGreene510/Cozy-Island-Match | 11.5 | Match tiles making 10/100, equivalent fractions | No tests/docs |
| 13 | KleptoKitty | eoinmcg/kleptokitty | 11.5 | Safe codes from maths | BUILT; reskinned away from stealing |
| 14 | Hose Rodeo | oddurs/hose-rodeo | 10.5 | Tank litres, spread rules | No touch controls |
| 15 | Cube Composer | sharkdp/cube-composer | 9 | Function machines (Y7-8) | PureScript, no touch |

Ruled out (list 1): Merge Attic and Pillar Valley (ad SDKs), Kids World (live stock APIs), Swingverse (live radio, outside calls), Fernreach (open chat), Ashfolk (disaster god game, huge), Stardust Isles and StarKnightt games (need a graphics card), Cinderbelt (CC BY art, overlaps Star Trader), CubeCity/Mykonos (overlap Tiny Town/Cozy), Duskcreel/Tideline (overlap Reel Bay), Ball Fall (overlaps Marble Rush), Crossy Road/Breakout/Snake clones, BS3D (C#), Glowbit/Night Nabbers/Keikoku Camp (no source licence).

## List 2 (19 Dec 2026), best first

| # | Game | Repo | Score | Maths idea | Watch out |
|---|---|---|---|---|---|
| 1 | Brick Mart | brepre109/brick-mart | 17 | Pay with coins + change, count bricks by colour (Y1-3) | Sets in one catalogue file; tablet-ready |
| 2 | OpenCoaster | tilework-tech/opencoaster | 17 | Ticket prices, budget, queue times, ride stats (Y4-8) | Huge, 571 tests; PostHog only with its key (leave unset) |
| 3 | Deep Salvage | oryn-dev/babylonjs-submarine-game | 15.5 | Negative depths, sonar distance, cargo weight, prices | ASSETS.md is excellent; GSAP has its own licence |
| 4 | Pixel Princess Platformer | VTvito/pixel-princess-platformer | 15.5 | Answer coins, checkpoint questions, quick-fire boss | Remove online leaderboard |
| 5 | One More Machine | diablo-1029/OneMoreMachine | 15 | Rates and ratios (Y5-8) | Phones cramped |
| 6 | Little Lantern | gridlocdev/little-lantern-game | 15 | Journal page tasks: count, time, measure | Small fishing overlap with Reel Bay |
| 7 | Animal Detective | 5hun/detective-game | 15 | Find which animals' maths claims are true | Swap its sound effects (not open licence) |
| 8 | PetriPals | jessicasogge/petripals | 14.5 | Doubling growth, mm zones (Y3-6) | 47 tests |
| 9 | Tumbleworks | coreyus1/tumbleworks | 13.5 | Fill cups: 3 red + 4 blue, make 12 from 2s and 5s | No top-level LICENSE file: check first |
| 10 | Hippo Pond Zoo | keng14/hippo-pond-zoo | 13.5 | Feed the hippo its number (Y1-2) | Thai first, translate |
| 11 | Weezy3D | matthewod11-stack/games-weezy3d | 13.5 | Numbered star tokens in order, counting (ages 4-8) | No touch; reskin the maker's child's character |
| 12 | Shadow Game | Haseeb35/Shadow-Game | 13.5 | Shadow holds the answer switch | Tiny, no deps |
| 13 | Windward | huangyi1979/windward | 13.5 | Buy low/sell high, journey times | Overlaps Star Trader |
| 14 | Tangram | IonicaBizau/tangram | 12.5 | Shapes, fractions of the square | Needs touch dragging |
| 15 | Lantern Lane: Spot the Seven | js2005happy/lantern-lane-spot-seven | 12 | Maths differences (clock time, price, 5 vs 6 boats) | Small, new |
| 16 | Lantern Pier | kittisora/lantern-pier | 12 | Prices, profit, stock, forecast chart (Y4-6) | No touch |
| 17 | Country Defense | bunlongheng/country-defense | 12 | Tower costs, groups | Overlaps Cinderwatch; Next.js |
| 18 | Paper Boat | heybono/paper-boat | 11.5 | Steer into the answer lane | BUILT (`boat`) |
| 19 | Memory Garden | matt-bentley/MemoryGarden | 11.5 | Dig at C4, count and sort | Built on one family's photos; new content |
| 20 | Solis Isle | AaronSanthosh/solis-isle | 11 | Café order word problems | Only sky clock used (Sky Isles) |

Ruled out (list 2): Hatch Garden (Peppa fan art), Race-Off (analytics), Kart Royale (Mario Kart-like), Dog Squad (Firebase), Windsurf Simulator (Google Analytics), Dustbot Dash/Snackerpillar (Pac-Man/Snake), Tostik Town (no source), Shift Buddies/Build a Boat/Roundcraft (PC only), Hehku (little room for maths), many look-alike make.fun contest games.

## List 3 (20 Dec 2026), new finds

Wider search 20 Dec 2026 NZ (thread "Pick five new games for Games Hub"): ~210 repos screened, 10 cloned. All MIT; scores use the same /20.

| # | Game | Repo | Score | Maths idea | Watch out |
|---|---|---|---|---|---|
| 1 | Squirm | farzinmirzaie/squirm | 16.5 | Worm must reach the burrow at an exact length: snacks become +3, -2, x2 tiles, so every patch is an add/subtract puzzle (Y2-8); par moves | Three.js, all models and sounds in code, solver + generator + daily; remove the two-phone race (Nostr relays) |
| 2 | Merry's Big Escape | ucdev-io/merrys-big-escape | 15.5 | Neighbours' Lost & Found jobs as word problems, count/measure/money errands, shop prices | Huge 3D; CC0 sounds (CREDITS.md), MIT emoji; LAN Dog Park server optional (leave off); reskin pinching food from shops |
| 3 | Yarn Planet | makerjackie/yarn-planet | 15 | Thread length = measuring (m, estimate), lasso loops round sheep = perimeter/area (Y4-8) | Online presence + /api/threads worker: turn off; Chinese/English, all art in code |
| 4 | Starlight | bilzz1326/starlight | 14 | One-tap launch to the planet with the answer; quiz slot already exists in data.js (Y1-4) | Supabase leaderboard + accounts: strip; overlaps our space games |
| 5 | Clackworks | mati-sme/clackworks | 13.5 | Idle marble machine: x10/x100 buys, rates per second, place value | Overlaps Marble Rush and Potion Shop (idle); kid-safe, OFL fonts, good phone tests |
| 6 | What Would You Do? | jpeckenpaugh/wwyd-livive-net | 13 | Day plan from wake-up to bedtime = telling time, durations (Y1-3) | Overlaps Capybara Afternoon idea; small, CI, canvas art in code |

Ruled out (list 3): Pixelquarium (gacha packs, predator fish kill), Klarbase (analytics + sign-in server), Coop & Company (tiny, personal gift game, Chinese), Emerald Bayou (53 MB, little maths room), StarKnightt games (graphics card), anything quiz-only (Math Sprint etc: no game loop).

### Picks put to James (20 Dec 2026)

James: "stop trying to build the maths into the games, it's just going to use the ladder". Pick for fun, engagement and variety; maths is always ladder questions dropped into the loop (the "Maths idea" columns above are old thinking).

Re-picked for fun: Merry's Big Escape, OpenCoaster, Deep Salvage, Squirm, Yarn Planet. Runners-up: Pixel Princess Platformer, Starlight, Brick Mart, Pocket Maine.

## List 4 (20 Dec 2026), genres the hub is missing

Search 20 Dec 2026 NZ (thread "Find five more games for Games Hub"): ~250 repos screened by genre gap (golf, pinball, rhythm, stacking, survivors, pets, sokoban, physics building), 20 cloned and read. All MIT, no file over 25 MB (Cloudflare Pages limit). Picked for fun and variety only; maths is ladder questions on top (questions grant upgrades, extra balls, cards). Sizes are what the game itself ships, not the repo.

| # | Game | Repo | Score | Genre | Size | Strip / watch out |
|---|---|---|---|---|---|---|
| 1 | Blocky Survivors | dudusotero/blocky-survivors | 16 | Survivors-style arena (auto-attack robots vs blocks, pick 1 of 3 cards each level) | ~2 MB | Art made with PixelLab, theme with ACE-Step, all MIT with CREDITS.md; CI + tests; remove the title-screen GitHub links; Phaser |
| 2 | Pocket Links | ctbot000/pocket-links | 15.5 | 3D mini golf, 9 holes, drag to putt | ~0.8 MB | No network, no build; three.js vendored (MIT); skip docs/ screenshots |
| 3 | Menagerie | fidgetbot/menagerie | 15 | Phone-first 3D animal stacking (rotate, pop, stack) | ~3.5 MB | Animals made in Blender by script (own work); ceramic/pop sounds are Stable Audio outputs: swap for our own to be safe; leave out assets/previews (big PNGs) |
| 4 | PULSEGRID | ctbot000/rhythm-game | 14.5 | 4-lane rhythm game, tap lanes | ~0.2 MB | No audio files at all (music synthesised, charts from the music); neon look: reskin brighter, add Easy for Y1-3 |
| 5 | CatDuck Pinball | bindy/makefun-pinball-20261209 | 14 | Pond pinball (lily-pad bumpers, C-A-T and D-U-C-K lights) | ~0.1 MB | Mouse-only flippers: switch to pointer events for iPads; drop out/ make.fun files |

All five being built (James 20 Dec 2026: "build them all, pocket links can just be called mini golf").

Runners-up: Quimbleshaw (marcusquinn/quimbleshaw, 14.5, hat-stacking party platformer vs 3 labelled bots, MIT code and art, OFL font; swap the lit keg for something not a bomb, drop the SEO site pages), Lantern Night Pinball (cookie1122357/makefun-pinball-lantern-night, 13.5, already pointer/touch), Crane Tower Builder (Bot-Dot-Net/crane-tower-builder, 13, swinging-crane stacking, three.js), Hollowlight (vishnu2007dev/hollowlight, 13, survivors, all art in code; strip Cloudflare Insights + share links), Sweet Stack (cvkissing-tech/Cake-Stack--Sweet-Rush, 12.5, cake stacking, check its assets).

Ruled out (list 4): Rhythmism (music by emex, licence not stated), Krepagotchi (PHP server), DigiCritter and FreeGameStore minigolf (store SDK + platform analytics + Google Fonts), Mini Golf Mania (Firebase saves, 74 MB), SokoBun (Pokémon-based sprites), SHIP IT Pinball (adult vibe-coding theme), Finger Dancer (song charts, Chinese only), most make.fun flight entries (no licence file, overlap Falcon Flight).

## List 5 (20 Dec 2026), more missing genres

Second search the same day (James: "find another 5 games, use that same prompt"): ~350 more repos screened (air hockey, bowling, basketball, push puzzles, hidden object, spot the difference, mazes, party games, cozy builders), 14 cloned. All MIT, no file over 25 MB. Skips everything built or in progress, including the five List 4 games.

| # | Game | Repo | Score | Genre | Size | Strip / watch out |
|---|---|---|---|---|---|---|
| 1 | Whisker Trap | jcackowski/whisker-trap | 16 | iPad-first pixel puzzle-chase: a mouse pushes crates to trap cats, cats turn to cheese | ~0.5 MB | Strip Google Tag Manager/Analytics (`public/gtm-init.js`, `src/analytics.ts`; only fires on its own domain but remove it); inspired by Rodent's Revenge with its own name, art, levels and sounds |
| 2 | Magic Attic | BeastX889/magic-attic | 15.5 | Hidden objects in 6 cosy rooms, pinch to zoom, picture/shadow/word lists | ~0.3 MB | Everything drawn in code, sound and music synthesised; no build; make the timer gentle for Y1-3 |
| 3 | Little Lines | draphael123/little-lines | 15 | Cosy 3D railway builder: lay track and stations and hamlets grow around them | ~1 MB | React Three Fiber; all sound made in code (AUDIO_CREDITS.md); some overlap with Tiny Town (building), check iPad speed |
| 4 | Atelier Air Hockey | builtbysai/atelier-air-hockey | 14.5 | Air hockey vs 3 computer rivals or 2 players on one screen, 10 themed tables | ~4.5 MB | Remove online play (Trystero over Nostr relays: `src/net.js`, `src/net-server.js`, vendor) and its service worker; brighten the "after dark" tables |
| 5 | Quimbleshaw | marcusquinn/quimbleshaw | 14.5 | Hat-stacking party platformer vs 3 labelled bots, 3-minute rounds | ~5 MB | MIT code and art, OFL font; swap the lit keg for something that isn't a bomb; drop the SEO site pages |

Runners-up: Little Loop (mattias800/little-loop, 15, nine-tile 3D push-stone puzzles, no services, very tidy; same push-puzzle genre as Whisker Trap), Twin Atlas (wsaddede/twin-atlas-spot-the-difference, 13.5, 14 canvas scenes; Lantern Lane on List 2 is similar), Whimsy Hollow (sonnymay/whimsy-hollow, 13.5, gorgeous painted hidden-object scenes but ~135 MB of art with no credits file; Magic Attic is leaner), Hoops '88 (CarlosSardo/hoops88, 12, tiny retro basketball shots), Rainbow Strike Bowling (laurenarandall/rainbow-strike-bowling, 12, kid bowling; FreeGameStore base, Google Fonts).

Ruled out (list 5): Puck Around (Swift iOS app), Gem Hunters (Godot desktop, gamepads), Clovercroft (analytics + save server), Fetch Maze (thin, Google Fonts), the many make.fun spot-the-difference look-alikes, Pixelquarium (already ruled out).

## Train list (21 Dec 2026 NZ, to replace Little Lines)

James took Little Lines off and asked for another train building game. Same search (about 200 repos from 20 GitHub searches, 16 cloned). He picked **Rail Builder** after screenshots (built: docs/RAILS-PLAN.md).

| # | Game | Repo | Score | Genre | Watch out |
|---|---|---|---|---|---|
| 1 | Rail Builder | SimonSoliloquy/railbuilder | 16 | Tap the ground to build a station; track and a train follow; endless low-poly 3D map | MIT or Apache; plain JS + three.js; no services. Built |
| 2 | Train Track Builder 3D | rsamwilson2323-cloud/train-track-builder | 15 | Toy train set: snap straights, curves, bridges, slopes, run the train | three.js WebGPU (falls back to WebGL), heavy; HDRs from polyhaven (CC0, self-host); Google Fonts |
| 3 | Switchyard | ctkrug/switchyard | 14 | Shunting puzzle: throw switches to send each wagon to its siding, par moves | MIT; live demo was down 21 Dec |

Runners-up: The Signal Box (namdev-muse/signal-box, signalling puzzle, three from a CDN), Full Steam Quest (nicholaskmurphy/full-steam-quest, drive a train, has its own questions), tinytrains (lukacslacko, modern editor), Rail Rush (multiplayeragent/rail-rush, lay track ahead of a train; close to Unrailed, strip its multiplayer SDK).

Ruled out: Linevale/micro-subway (art CC BY-NC-SA, Mini Metro genre copy), Terepasztal (about 1 GB, deep tycoon), Railyard (3 levels, mouse only), Magnate of the Iron Road (Railroad Tycoon tribute), Plarail Meme (toy brand, self-described buggy), Train of Thought (needs live Wikipedia), Kingdoms Railway (no touch).

## List 6 (20 Dec 2026), more missing genres

Third search the same day (James: "find 5 more, same search and scoring"): ~300 repos screened by genre gap (draw-a-machine physics, moon lander, skate/BMX, slingshot, fruit slicing, sort puzzles, sledding, kart racing, bubble shooter, dress-up, cooking, nonograms), 19 cloned. All MIT code with art and sound made in code or by the author, no file over 25 MB. Skips everything built, in progress or on lists 1-5. Picked for fun and variety only; maths is ladder questions on top.

| # | Game | Repo | Score | Genre | Size | Strip / watch out |
|---|---|---|---|---|---|---|
| 1 | Doodle Drive | pratyushshivam/doodle-drive | 16.5 | Draw any vehicle with a finger, press Go, real physics drives it over hills to the flag (square wheels work, badly) | ~0.2 MB (67 kB script gz) | planck.js (MIT), all sound WebAudio; CI + tests, saves in one localStorage file; skip the `assets/` README gifs (18 MB); drop the share-a-picture card |
| 2 | Moon Touchdown | 499apps/game-moon-touchdown | 16 | Fly a lander down to six real Moon sites and touch down softly; a Help button flies the engine for younger pupils | ~1.8 MB | NASA LOLA heights (public domain), everything else drawn in code, LICENSES.md lists every package; no tracking; skip `docs/` (26 MB); make Help the default for Y1-3 |
| 3 | Fruit Slice Party | kevinalliswell/fruit-slice-party | 15 | Swipe to slice flying fruit, juice splashes, 3 speeds | ~0.3 MB | Hand-drawn canvas fruit, WebAudio sound, CI + tests, made for kids; keep the bombs (James 20 Dec 2026: "Don't take out bombs"); own name and art, not a copy of the famous one |
| 4 | Skateboard Halfpipe | locorida/skateboard-halfpipe | 15 | Pump for speed, spin, flip and grab in a halfpipe, street park and BMX yard (skateboard, scooter or BMX) | ~0.1 MB | One 1,100-line JS file, 3D with no library, touch buttons and a `window.Halfpipe` API already; German is the default text, set English; check iPad speed |
| 5 | Cranky Coop | john-c-houser-tech/cranky-coop | 14.5 | Slingshot physics: fling hens with powers at raccoons hiding in barn forts | ~0.25 MB | Matter.js loads from cdnjs: bundle it (MIT); art and sound all in code; soften a couple of the jokes ("Assault with a deadly poultry!"); keep it looking our own, not like the famous bird game |

Runners-up: Water Sort (Evgeny-/water-sort, 14, pour 3D water until each bottle holds one colour, Easy to Very hard; swap its `click.wav`, no source given), Mini Racing (jhammant/miniracing, 14, tiny cars, boats and helicopters racing round a house, solo vs 7 bots; strip the server and online rooms; overlaps Circuit Racer), One-Stroke Bell (shinystar09/one-stroke-bell, 12, draw a bridge so a marble rings the bell; tiny, Chinese UI; close to Doodle Drive), Bubble Shooter (BodhiProtocol/bubble-shooter, 12, kid mode with no losing; mouse-only aim, add pointer events), Starter Kit Racing (mrdoob/Starter-Kit-Racing, 11.5, Kenney CC0 cars; a starter, overlaps Circuit Racer).

Ruled out (list 6): SledRun (art "all rights reserved", not MIT), Dolly Dress-Up (voice recorded from Microsoft's neural TTS, licence unclear; ages 3-6), Tibu (block building for 4-year-olds), Sizzle & Serve and Orange Bay Racing (keyboard only; overlap Order Up! and Circuit Racer), Dropline and Fallline (keyboard/gamepad only), Afterglow Ridge (built as an SSX copy), many make.fun kart and kite entries.

## List 7 (20 Dec 2026), more missing genres

Fourth search (James: "find 5 more games, same process as last time"): ~320 repos screened by genre gap (Rube Goldberg, colony/cozy exploration, rugby, match-3, basketball, Lemmings-likes, escape rooms, solitaire, mahjong, surfing, hill climb, dominoes), 16 cloned. All MIT code with art and sound made in code, no file over 25 MB. Skips everything built or on lists 1-6. Picked for fun and variety only; maths is ladder questions on top.

| # | Game | Repo | Score | Genre | Size | Strip / watch out |
|---|---|---|---|---|---|---|
| 1 | Crayon Contraptions | winchxyz/crayon-contraptions | 16.5 | Draw crayon ramps and parts to build Rube Goldberg machines: 100 levels in 10 worlds, 7 crayons with their own physics, a boss each world | ~0.6 MB | planck.js (MIT), WebAudio sound, no build; Google Fonts (Cabin Sketch, Patrick Hand, OFL): bundle them; skip `media/` demo gif; some feel shared with Doodle Drive (drawing + physics), but it is a puzzle, not a driver |
| 2 | Hivebound | zernonia/hivebound | 16 | Cozy 3D bee game: fly hex to hex, gather nectar, befriend wild bees, build the hive for the Queen, explore past the mist | ~1.5 MB | Everything made in code, synth music; strip the PostHog plugin (`utils/analytics.ts`, only connects on its own site) and Google Fonts; Nuxt + TresJS, port the scene into our React shell; on-screen hex pad for touch already |
| 3 | Rugby Goal Kick | n30dyn4m1c/rugbygoalkick | 15.5 | 3D conversion kicking: pick your tee spot, read the wind, kick between the posts; Match, Practice, Pressure and Daily modes | ~0.5 MB | All geometry, sound and music in code, self-hosted font; touch, left-handed layout; reskin the Papua New Guinea ground to a Kiwi park, switch league to union scoring if wanted |
| 4 | Musical Match Saga | hannahro15/Musical-Match-Saga | 15 | Match-3: swap instruments into rows, 20 levels with goals, moves and timers | ~0.4 MB | No analytics (privacy page says so); Unicode emoji tiles (system emoji, look varies by device: paint our own tiles); Pacifico font OFL; make the timer gentle for Y1-3 |
| 5 | Snowdrift Valley | zaydm2/test-penguin-game | 14.5 | Cozy 3D Christmas penguin valley: belly-slide a chute, scarf-glide, roll giant snowballs, ice fish, brew cocoa, find 15 hidden gifts | ~1 MB | Three.js, touch joystick; strip Google Fonts; the author's first project ("test build"), so expect tidy-up; some overlap with Cozy Island (cozy wander) |

Runners-up: Vibe Basketball (mike007jd/vibebasketball, 14, 1v1 street ball and a 3-point contest, all in code; keyboard only, needs touch controls), Mah (ffalt/mah, 14, mahjong solitaire with 84 layouts, no tracking; Angular, check tile art licence), Lemmicorns (DerBenniBanni/lemmicorns_js13k_2026, 13.5, Lemmings-like with unicorns and rainbows in 13 kB; touch is fiddly), Four Walls (ctbot000/room-escape-game, 13.5, four escape rooms drawn in code; no touch yet), Driftlings (emmettl/driftlings, 13, 2.5D Lemmings-like with a solver; no touch).

Ruled out (list 7): Hills Riding (ad manager, a Hill Climb Racing copy), Breakloom (live forecast and map data, 24 MB), Lineworld (sad theme about a missing owner), Red Cyan Ringmaster (remake of an older game, keyboard only), All Fives Dominoes (adult trash-talk lines), Legend of Elara (a Zelda copy), Doodle Cricket (Google Doodle copies).

## List 8 (21 Dec 2026 NZ), more missing genres

Fifth search (James: "find 5 more games to build"): ~600 repos screened by genre gap (frisbee, paper planes, claw machine, jigsaw, hot-air balloon, skiing, billiards, aquarium, virtual pet, tennis, bowling, tower defence, tilt maze, cake stacking), 23 cloned. Skips everything built or on lists 1-7 and the train list. Picked for fun and variety only; maths is ladder questions on top. Screenshots: project files `games-list-8/`.

| # | Game | Repo | Score | Genre | Size | Strip / watch out |
|---|---|---|---|---|---|---|
| 1 | Disc Dogs | BillBaggs/disc-dogs | 16.5 | Dogs vs cats ultimate frisbee: tap a dog to throw, you become whoever catches it; wind, zoomies, pickups, first to 3 | ~4 MB | MIT code, LittleJS (MIT), dog and cat art LuizMelo packs CC0, sounds CC0 (licence files in `art/`); touch already; no tracking; Game Off 2026 entry |
| 2 | Paper Plane | pratyushshivam/paper-plane | 16 | Pull back, throw a paper plane out of a window, hold to lift the nose, ride warm air over a hand-drawn town; three throws, a new sky each day | ~0.5 MB to ship (skip `assets/` README pictures) | Same author as Doodle Drive; MIT, no runtime dependencies, CI + tests, no network calls; drop the share card |
| 3 | Claw Machine 3D | neciszhang/claw3d | 15.5 | 3D arcade claw machine with real physics: steer, drop, hope the grip holds; toy album, achievements, pity catch after two slips | ~3 MB | MIT, React 19 + three + Rapier; toy and claw models (`public/models/*.glb`) have no source listed, so make our own toys (paint them); drop `shareCard`; coins are play coins only |
| 4 | Snap Safari | ansuofficial/snap-safari | 15 | Kids jigsaw: build an animal (elephant, giraffe, rabbit, bird, butterfly, fish), then it comes alive and runs off; 6/12/20 pieces | ~0.5 MB | One HTML file, MIT, drag or tap-tap; strip Google Fonts (Nunito, OFL: bundle it); short, so add more animals; best for Y1-4 |
| 5 | Hot Air | thesigns/HotAir | 15 | Calm 3D balloon flight: burn and vent only, every height has its own wind, fly as far as the gas lasts and land softly; Netherlands, Tuscany, Switzerland, AI rival balloons | ~0.5 MB | MIT, all models built from code in Blender (`tools/blender/models.py`), synth sound; strip Google Fonts; portrait on phones; some overlap with Moon Touchdown (soft landing) |

Built from list 8: Claw Machine (`claw`, 21 Dec 2026, docs/CLAW-PLAN.md).

Runners-up: Kapadokya Balonu (galbenyosef/kapadokya-balonu, 14, balloon wind puzzle over Cappadocia; strip CrazyGames/Poki/Playgama SDK hooks, characters are Leonardo AI pictures, run with `?noassets` or paint ours; close to Hot Air), Rime & Run (intrepion/kata-inspired-by-skifree-codex-dot, 14, downhill skiing with slalom and freestyle, original art; a SkiFree-style chase, so drop the Rimehorn), Puzzle Atlas (paysondong/puzzle-atlas, 14, landmark jigsaws 16-64 pieces; turn off "use your own photo"), Bankshot (xgoat-tbh/bankshot, 12, bank-shot billiards puzzle; strip online ranked race), Pixelquarium (jjochum-code/Pixelquarium, 12, aquarium idle; gacha packs, German text, no touch).

Ruled out (list 8): Krepagotchi (pet explodes, creeper look, PHP server), Capriccio (grown-up theme, WASD), Tennis-Game-3D (Wii Sports copy), ChickenHop (Crossy Road remake), Wobble Beach (358 MB, online server), Desk Defense (19 MB, LLM agent panel), Cake Stack Sweet Rush (fork of a 2018 company game, tracking in `dist/`).

## List 9 (21 Dec 2026 NZ), more missing genres

James 21 Dec 2026: "I'm not hot on these, find me some really fun ones". Not building list 9; see list 10.

Sixth search (James: "can you find 5 more?"): ~550 repos screened by genre gap (colouring, roller coasters, parking puzzles, darts, karts for little ones, ice cream stands, light puzzles, skee-ball, snowball fights, curling, penalty kicks, dinosaur digs), 25 cloned. Skips everything built or on lists 1-8 and the train list. Picked for fun and variety only; maths is ladder questions on top. Screenshots: project files `games-list-9/`.

| # | Game | Repo | Score | Genre | Size | Strip / watch out |
|---|---|---|---|---|---|---|
| 1 | 3D Colouring | 499apps/game-coloring | 16 | Colour pictures on a glossy 3D easel in a playroom: tap to fill, sparkle and rainbow brushes, gallery; nine pictures drawn in code | ~2.7 MB | Same maker as Moon Touchdown; MIT, LICENSES.md, "collects nothing, no network calls" promise; touch, stylus, no reading needed; add more pictures (ours painted) |
| 2 | Screamliner | mattgwagner/screamliner | 16 | Lay roller-coaster track piece by piece, fill the train, ride it from the second car; 16 rider jobs in four parks (fair, Moon, sea, North Pole); screams = excitement score | ~1.1 MB | MIT, three.js vendored, no image or audio files; drop the share codes and `server.ts` (static only); tone "haunted" down to a night fair; touch is light, check iPad; same genre as OpenCoaster (list 2, unbuilt) |
| 3 | Twinkle Karts | gustavoamigo/twinkle-karts | 15.5 | Rainbow kart racing for ages 6-8: bunny, kitten, unicorn or puppy racers, sparkle stars, boost pads; nobody loses, everyone gets a medal | ~0.9 MB | MIT, three vendored, touch buttons already; overlaps Circuit Racer, but this is the junior racer |
| 4 | Toytown Traffic Jam | mcj8089/toytown-traffic-jam | 15 | Cozy 3D sliding parking puzzle: slide toy cars aside so the red car can drive out; 20 levels over four seasons | ~3.3 MB | MIT, all cars and scenery built in code; music (`bgm_main.mp3`) and season backdrops have no source listed: replace (ACE-Step, paint); strip the pipygames QR and share card; Chinese text to English |
| 5 | Dart Room | crispierry/dart-room | 15 | 3D darts: Count Up, 301 and Cricket, solo, pass-and-play or vs three CPU levels; flick to throw | ~3 MB | MIT, Next.js + three, local fonts, no backend; port the scene into our React shell; made for a classroom lesson so already school-safe; real darts, so keep it a "dart board", nothing sharp aimed at people |

Runners-up: Webline (rickliev/webline, 14.5, one-button jumping spider climbing an endless web; tests, mobile-first), Prism (rahulatrkm/prism, 14.5, calm mirror and light puzzle, one file), Scoopaloo (royashbrook/scoopaloo, 14.5, phone-first ice cream stand rush; overlaps Order Up!), Ice Mori-Mori (tanuu5/ice-morimori, 14, 3D robot ice cream stacking, Japanese text), Curling Duel (hunter-xue/curling-duel, 13, flick stones to knock the other side off; Chinese, 2-player only).

Ruled out (list 9): Snowcrust (pizza place named as a mafia joke, 25 MB), Dino Dig (Multiplayer Agent SDK, ages 2-5), Otterpuck (online server, 79 MB), Hop Bot (party server, Google Fonts everywhere), Bobber Run (relay server; overlaps Reel Bay), Snowball Fight xiaochong (mouse only, remake of a Chinese web game), Wild Alley (first-person WASD, unfinished), River Crossing (one puzzle, 21 MB), Paleodig (keyboard, needs a server), Pocket Pitch Clash and Penalty Shootout (desktop only; overlap Boost Ball and Rugby Goal Kick).

## List 10 (21 Dec 2026 NZ), really fun ones

James turned list 9 down as not fun enough, so this search went for action, chaos and replay value that kids beg for (monster rampage, obstacle-course races, boss fights, obbies with build mode, car stunts): ~400 repos screened, 15 cloned. Ranked on fun first, then the usual must-pass rules. Screenshots: project files `games-list-10/`.

| # | Game | Repo | Fun | Genre | Size | Strip / watch out |
|---|---|---|---|---|---|---|
| 1 | Kaiju Dokan | tanuu5/kaiju-dokan | 17 | Be a giant monster and stomp a sunset city floor by floor: tail swipes, magma breath, smash 40% in 4 minutes, then keep rampaging for score; tanks and helicopters fight back | ~1.2 MB | MIT, three.js + TS, all graphics, sound and music made in code; touch controls already; Japanese text to English; no people shown, keep it buildings and cartoon vehicles only |
| 2 | Wobble Rush 3D | code-yeongyu/wobble-rush-3d | 16.5 | Toy-like 3D obstacle-course race against AI wobblers: sweeper bars, hop chains, bumper fields, narrow bridges, finish gate | ~1 MB to ship (skip `docs/media`) | MIT, original art (not Fall Guys assets); keyboard only, add a touch joystick and jump button; online lobby runs on a Durable Object, strip it at first (could come back later on our Cloudflare); strip Google Fonts |
| 3 | Battle Tank Arena | Bot-Dot-Net/battle-tank-arena | 16 | Phone twin-stick tank survival: 50 stages, a boss every stage, gems level you up, pick 1 of 3 magic skills, mystery boxes | ~0.35 MB | MIT, everything drawn in code, no tracking; touch sticks fixed in v1.1; some overlap with Blocky Survivors (level-up skills), but it is boss-driven arena play |
| 4 | Parkour Universe | IsaacOlmstead/Parkour-Universe | 15.5 | 3D parkour obby: seeded levels, worlds, inverted gravity, storm winds, daily challenges and a Build Mode to make your own courses | ~0.2 MB (one HTML file; skip screenshots) | MIT; three and cannon load from unpkg, so bundle them; the look is plain boxes, so it needs our painted skies and skins; touch joystick already |
| 5 | Roadster Flip | thefhiter/roadster-flip | 15 | Car stunts: drive up a J-ramp on suction, ride the ceiling upside down, let go, flip and land on thrusters; or jump five parked cars | ~0.5 MB to ship | MIT, three vendored, procedural car, tests; strip Google Fonts; short loop, so add more ramps and stunts as unlocks |

Runners-up: Steel Curfew (jochiang/steel-curfew, Brotato-like mech shooter in a falling-down city, touch-first, deep replay; overlaps Blocky Survivors), Stardust Drifter (zzuli-ljz/stardust-drifter, run around tiny planets collecting stardust; calm, Chinese text), GRAVITYARD (errnex, build-and-break physics sandbox; desktop only), Golf Cart Riot (grizzlypeaksoftware, crash a cart and launch the dummy; tracking in main.js), Slop Zoo Cannon (jiahao6635, fire food at zoo animals; Chinese, 5 levels).

Ruled out (list 10): Dragon Skies (247 MB, desktop keys), Wobble Rush (aayushman-singh copy, keyboard only), Ember & Fern (short prototype), Kaiju Racer (Mario Kart copy), tank games copying Battle City or World of Tanks.

## List 11 (22 Dec 2026 NZ), more really fun ones

James liked list 10 and asked for five more, picked the same way: fun and replay value first. ~350 repos screened (demolition derby, dogfights, monster trucks, wizard duels, giant robots, dinosaurs, sumo, kids platformers), 13 cloned. Skips everything built or on lists 1-10. Screenshots: project files `games-list-11/`.

| # | Game | Repo | Fun | Genre | Size | Strip / watch out |
|---|---|---|---|---|---|---|
| 1 | Demolition Derby | kjregan120/demolition-derby | 17 | 3D smash-up: race a figure 8 whose straights cross, or be the last car running in the Bowl; cars dent, glass cracks, wings tear off, radiators steam | ~4 MB | MIT, Three.js + Rapier, five car models built from Python scripts (ASSETS.md, MIT); phone controls already (slide to steer, GAS/BRAKE); strip Google Fonts; no drivers shown, keep it cars only |
| 2 | Skybreak Protocol | Larryzpl123/Skybreak--Protocol | 16.5 | Build your own plane from blocks in a hangar, then dogfight endless waves; 5 enemy types, 10 power-ups, a boss every 5 waves, 16 sample planes, flight training | ~3 MB | MIT, three.js; `music/theme.mp3` has no source: make our own (ACE-Step); drop the "My songs" folder player and `server.py` save file (use our save); tilt steering on phones |
| 3 | Monster Skyway | yanivalfasykeelusa/james-monster-skyway | 16 | Monster trucks for younger drivers: squash toy cars, turbo, turn into a flying robot, loops and canyon jumps, race four rivals or cruise, grow a garage of giant wheels | ~3 MB to ship (skip docs screenshots) | MIT, original trucks, sounds and scenery; iPad first; tests; drop the family story pages; best for Y1-4 |
| 4 | Wand Duel | Matdata-eu/game-wizard-duel | 15.5 | Wizard duels: pick one of six wizards, step, cast, shield on time and fire your super spell; Starter and Expert modes, bot on 3 levels or 2 players on one device | ~0.3 MB | MIT, PWA; strip Google Fonts; swap the Latin call-outs for plain English; our own wizard names (not from famous books) |
| 5 | Magic Star Adventure | ambuj90/magic-star-adventure-threejs | 15.5 | Bright 3D platformer for ages 5-10: pick Explorer, Bunny, Fox or Robot, hop floating islands, collect stars and gems across five worlds to the giant star | ~0.5 MB to ship | MIT, three.js + Vite, heroes built from shapes in code; touch controls already; add more worlds over time |

Runners-up: Rift Titans (rsissons/rift-titans, touch-first giant robot vs monsters; the robot and monster models and all sounds have no source, AI textures, so would need new models), Furball (TheRealAlexxx/furball, quick phone dogfights, all in code; close to Skybreak), Smashup Derby (btfranklin/smashup, 2D derby career; close to Demolition Derby), Dino Chaser (arnavgmallan/dino-chaser, play a T-Rex on a volcano island; 27 MB), Mini Sumo (Jolly-Panda-Works/mini-sumo, push friends out of the ring; needs its server, 91 MB).

Ruled out (list 11): drcollect/demolition-derby (desktop only, based on a PlayStation game), Paintball Hero (first-person shooting), Shatter City and Aftershock (rocket launchers), Naidan Slingshot and Angry Bird Pro (Angry Birds copies), Chrome-Dino-3D (copy).

## List 12 (22 Dec 2026 NZ), more really fun ones

Fun-first again (lists 10 and 11 landed well). ~380 repos screened (platform fighters, beat 'em ups, toy armies, marble races, table tennis, castle sieges, arena brawlers, BMX, hoverboards), 15 cloned. Skips everything built or on lists 1-11. Screenshots: project files `games-list-12/`.

James 22 Dec 2026: build all five, but only once the list 11 builds are all live.

| # | Game | Repo | Fun | Genre | Size | Strip / watch out |
|---|---|---|---|---|---|---|
| 1 | Avatars Battleverse | QuestGalaxy/Avatars-Battleverse | 17 | 3D platform fighter: pick Volt, Fury, Aero, Ion or Blaze and knock up to seven bots off floating arenas (higher damage, further they fly); 10-world campaign, arena events, couch mode | ~70 MB runtime (models, audio): trim | MIT covers the code only: the README keeps all rights to the heroes, arenas, music and voices. Built as **Sky Bashers** (id `bashers`) with our own engine, heroes, art and music; nothing copied |
| 2 | Clay Brigade | storybook808/Clay-Brigade | 16.5 | Toy-army gate shooter: run the road, shoot through power-up gates to grow from one soldier to a squad, a tank and an army; dodge strikes, beat bosses, storm the Fortress Gate; 4 stages + Endless Siege | ~3 MB game (skip `art/` sources) | MIT; portrait-first for iPad, touch; music came from Google's Lyria AI, so replace with ACE-Step; sprites are AI-made, repaint; keep it toy soldiers | **Built, live 22 Dec 2026: docs/CLAY-PLAN.md.**
| 3 | Fists of Fluff | frostburn/firsts-of-fluff | 16 | Teddy-bear beat 'em up: five stages in a city of living toys, punch-kick combos, grabs and throws, breakable furniture, toy bosses | ~5 MB | MIT, one HTML file, multitouch; artwork AI-made for the game (repaint); Anton font OFL; REWRITE the story (now a nightclub protection racket): make it a toy-rescue adventure |
| 4 | Hyper Ping Pong | danjitosaka/hyper-ping-pong | 15.5 | 3D table tennis with real spin: four AI levels, first-to-11 matches and rally mode, three game speeds | ~0.7 MB | MIT, one HTML file, no texture, model or audio files; check touch swing on iPad; a new sport for the hub |
| 5 | Marble Mist | nearbycoder/marble-mist | 15.5 | Race your marble against ten AI marbles down floating obstacle courses: ramps, funnels, spinners, stompers, ice; 44 courses over four levels | ~3 MB to ship (skip `media/`) | MIT; KEEP Bet mode (James 22 Dec 2026: "Dont take out betting"; play coins only); WebGL2; some overlap with Marble Loco, but this is a race |

Runners-up: Super Bash Folds (blancmathis/Super_Bash_Folds, platform fighter with fighter and stage packs; close to Battleverse), Plastic War Chaos (neatlabs-ai/plastic-war-chaos, toy-soldier sandbox where you drop dragons and a giant cat paw; mostly to watch, brand name to strip), Ruta Neón (Dio77799/neon-coast-brawler, neon platform brawler, all in code; Spanish), Circuit Knight (foxgray1101-ship-it/circuit-knight, three 8-bit bosses; short), Star Arena (algorithm-start/star-arena, 3v3 star-grab brawler; some hero names belong to another game).

Ruled out (list 12): Stick Havoc (needs its server), Psandis Castle (28 MB, keyboard only), Treasure Quest (no touch), Hoverboard time trial (no touch), BMX Beach Jam (California Games copy), Block-Ops (shooter), SpyKiller (Spy Hunter remake).

## List 13 (22 Dec 2026 NZ), more really fun ones

Fun-first again. ~360 repos screened (bomb mazes, combat racing, karts with items, monster taming, ski jumping, voxel cities, gravity flips, fish-eat-fish, theme parks), 15 cloned. Skips everything built or on lists 1-12. Screenshots: project files `games-list-13/`.

James 22 Dec 2026: build Overdrive Riot, Slime Tamer, Extreme Ski Jumping and Block City Pizza Dash after list 12 is live. Not Boom Bye.

| # | Game | Repo | Fun | Genre | Size | Strip / watch out |
|---|---|---|---|---|---|---|
| 1 | Boom Bye | trainoasis/boom-bye | 17 | Bomb-maze party game for 2-8: drop bombs, break blocks, grab power-ups, last one standing; vs bots, online rooms, or Big Screen mode with phones as d-pad controllers (like Class Live) | ~1 MB | MIT, tests; its rooms run on a small Node socket server: start with Vs bots, then move rooms onto our Cloudflare Durable Objects (Class Live style); own look, not the famous bomb game's characters |
| 2 | Overdrive Riot | 0xInsiderhq/overdrive-riot | 16.5 | Combat racing on four planets (desert, neon city, ice moon, lava jump): three car classes, rivals that shoot back and drop mines, championship with prize money and a garage of upgrades | ~0.2 MB (skip `media/`) | MIT, everything drawn and played in code; phone controls (drag to steer, fire/mine/nitro buttons); strip Google Fonts; soft "blaster" shots, no gore |
| 3 | Slime Tamer | ywchen0711/slime-tamer | 16 | Collect, raise and fuse 200 cartoon 3D slimes; turn-based 3v3 battles through nine Wobble Gates; ranch, shop, Slime Book | ~0.6 MB | MIT, slimes generated in code (`slimes/gen.js`); three.js from jsDelivr, bundle it; Chinese + English text, keep English; some overlap with Maths Monsters (collecting), but this is a full RPG |
| 4 | Extreme Ski Jumping | djancz/extreme-ski-jumping | 16 | 3D ski jumping from a 20 m rookie slope to a silly 5 km leap into the abyss; career, tournaments, replays and ghosts | ~2.4 MB | MIT, all procedural, ATTRIBUTIONS.md says no outside assets; strip the multiplayer server (keep single player); check touch on iPad; drop FIS hill names |
| 5 | Block City Pizza Dash | tbanks1212/voxel-city | 15.5 | Drive a go-kart round a blocky city, build anything with coloured blocks, race to deliver pizza before 90 seconds run out | ~1.4 MB | MIT, three vendored, tests; made kid-friendly ("no violence, just pizza"); add more jobs and city areas over time |

Runners-up: Turbo Kartel (micoli/turbo-kartel, kart racing with items, 11 drivers, bots; crime theme and P2P voice chat to strip), Riga Downhill (rioffe/riga-downhill, build and paint a plywood go-kart, race the park hills; one file), Gravity Flip (the-vivekkumar/Gravity-Flip, 50 levels, 8 characters), Boostline (phanindra798/Flying-Car-Game, highway stunt runner with flips), Emberwild (zerochance1907/emberwild, creature-bonding RPG; close to Slime Tamer).

Ruled out (list 13): LifeSeedLab (Supabase backend, 45 MB), plants-vs-zombies clones, pam.io (slither copy), Coasterworks (RollerCoaster Tycoon spirit; coasters already offered twice), DinoPark (first-person survival), Bomb Maze Battle (Onceworlds platform SDK).

## List 14 (22 Dec 2026 NZ), more really fun ones

Fun-first again. ~370 repos screened (boats, trials bikes, snowmobiles, draw-your-own racetracks, agar-style biters, dungeon action, rockets, jelly toys, gliders), 15 cloned. Skips everything built or on lists 1-13 (Boom Bye was turned down). Screenshots: project files `games-list-14/`.

James 22 Dec 2026: build all five after list 13 is live; call BITE.io just "Bite".

| # | Game | Repo | Fun | Genre | Size | Strip / watch out |
|---|---|---|---|---|---|---|
| 1 | Wave Riders | developmentation/wave-riders | 17 | Boat racing for 5-8 year olds on a real moving ocean: jet ski, speedboat, sailboat or pontoon round islands, storms with giant swells and waterspouts, plus a submarine race through canyon hoops | ~3 MB to ship (skip `docs/media`) | MIT, three.js, built on emollick's ABYSSAL ocean (MIT); touch wheel and pedals already; strip Google Fonts; keep the race front end, the ocean explorer page optional |
| 2 | Blob Knight | zixygit/blob-knight | 16.5 | Action dungeon crawler: a blob with a sword in one hand and a crossbow, staff or boomerang in the other, ten depths, bombs, turrets, classes, perks and artifacts | ~1 MB | MIT, vanilla canvas, all drawn in code; touch joystick and button cluster already; drop the Tauri desktop shell |
| 3 | Pelico Mania | Bukati/pelico-mania | 16 | Trials bike physics: a pelican on a springy bike rides 56 stages across six coastal biomes; flap the wings for extra lift | ~0.15 MB | MIT, one JS file; no touch yet, add gas, brake and lean buttons; strip Google Fonts; inspired by an old trials game, but its own pelican, levels and look |
| 4 | Hyperforge | rickey1990/HoverForgeV1 | 16 | Draw your own 3D racetrack (banks, loops, jumps), then race hover pilots on it against AI across planets; also a Draw & Drive car version | ~1 MB to ship (skip screenshots) | MIT, one HTML file each; touch, keyboard and controller; save tracks to our own save instead of JSON files |
| 5 | BITE.io | antropos17/kus-io | 15.5 | Soft candy blobs on a chocolate tray bite chunks off each other (from behind is best), chew and grow, against bot candies | ~2 MB to ship (skip `android/`) | MIT, touch; English version at `/en`; drop the studio splash screen and the Russian-only bits; bots only, no online |

Runners-up: Polar Cup (ee0pdt/polar-cup, snowmobile kart racer with split-screen, all procedural; no touch yet), Starforge (pwill0217/starforge, build a rocket and fly past the Kármán line), Jelly Zoo (Sunil56224972/jellycuties, squish and toss soft felt animals; a toy more than a game), Tiny Planet Moto (Peace4Luv/tiny-planet-moto, dirt bike looping a tiny planet; short), Hot Fuse Arena (bitoftech/hot-fuse-arena, 3D hot-potato bomb game on Cloudflare Workers; online only, no touch).

Ruled out (list 14): Lowtrace (71 MB), Combat Lander (overlaps Moon Touchdown, online), Slice Runner 2099 (thin endless runner), Jousting (WebGPU only, no touch), Dirt Bike Rampage and Dustline (thin; Pelico Mania does it better).

## List 15 (22 Dec 2026 NZ), more really fun ones

Fun-first again. ~330 repos screened (tornadoes, disasters, UFOs, wizard defence, domino chains, toy builders, monkeys, snowboards, sheep), 12 cloned. Skips everything built or on lists 1-14. Screenshots: project files `games-list-15/`.

**James 22 Dec 2026 NZ: build all five, after list 14 is live. Hover to Abduct is renamed **Saucer Snatch**.**

| # | Game | Repo | Fun | Genre | Size | Strip / watch out |
|---|---|---|---|---|---|---|
| 1 | Tornado Simulator: Storm County | oryn-dev/babylonjs-tornado-simulator | 17.5 | BE the tornado: start as a thin rope over a farm, grow from EF0 to EF5 and rip a whole county apart in three minutes; trees, cars, silos, warehouses; Surge burst; sandbox mode | ~6 MB | Same maker as Deep Salvage; MIT, ASSETS.md lists everything (CC0 Poly Haven textures and OpenGameArt sounds, own models and music, Montserrat OFL); Babylon.js (Apache) and GSAP (free standard licence); touch already; keep it buildings and vehicles, no people; drop the Oryn name and logo |
| 2 | Spellbound Orbit | goodstuff2/spellbound-orbit | 16.5 | Roguelite tower defence in space: a ring of 8 wizards orbits Earth and blasts the void with huge spells (Meteor Storm, Blizzard, Black Hole, Summon Dragon), familiars, 30 waves, bosses, relics | ~0.8 MB | MIT, pixel art and music all made in code, Press Start 2P OFL; rename the Necromancer and "Soul Harvest"; check touch (it uses hover to grab runes, add tap) |
| 3 | Toybox Crew | BeniaminDan/toybox-crew | 16 | Tiny hard-hat builders stack blocks into towers, castles, pyramids and domino runs; poke them, pick them up and throw them, and they get cross and throw one back; or help them build | ~3.5 MB | MIT, tap and drag; check `talk.js` (builder chatter) for any network calls; a toy with a lot of laughs |
| 4 | Domino Topple | ronpicard/domino-topple | 15.5 | 3D chain reactions: lay rows of dominoes with your finger plus ramps, levers, marbles and springs between a trigger and a goal on tabletops in a study, garage and playroom, then press GO | ~0.7 MB | MIT, React Three Fiber, works on phones; the satisfying crash at the end is the fun part |
| 5 | Hover to Abduct | IsaacSuo/hover-to-abduct | 15 | Fly a UFO over a farm and beam up everything underneath (cows, pumpkins, tractors) to hit the target in 60 seconds | ~4 MB | MIT, models built in Blender from a script; keyboard only now (made for a tilt controller), so add touch steering and phone tilt; swap the Halloween farm for all-year |

Runners-up: Monkey See, Monkey Pew (jbisaccia-9/monkey-no-fly-zone, a winged monkey dodges fighter jets and throws bananas; military theme, 43 MB), Snowman (ABHINAND-005/snowman, endless snowboard downhill with tricks and nitro; close to Extreme Ski Jumping), Into the Storm (kevin98coder, chase tornadoes; tiny), Tidebound Foundry (namdev-muse, brass domino puzzle; close to Domino Topple), Little Flock (songkeys/little-flock, cozy sheep farming; needs its server).

Ruled out (list 15): AfterShock (missile and nuclear disasters on a city of people), Orbitfall (thin), Bad Piggies Rebooted (copy of a famous game), Santa's Toy Factory (needs a robot).

## List 16 (22 Dec 2026 NZ), more really fun ones

Fun-first. ~200 repos screened (bumper cars, catapults, boss rush, snowball fights, rescue helicopters, superheroes, soccer, rockets, sumo), 13 cloned. Skips everything built or on lists 1-15. Screenshots: project files `games-list-16/`.

**James 22 Dec 2026 NZ: build all but Fruit Fling (too close to Cranky Coop), after list 15 is live.**

| # | Game | Repo | Fun | Genre | Size | Strip / watch out |
|---|---|---|---|---|---|---|
| 1 | Bumper Car Battle | onceworlds-games/bumper-car-battle | 17 | Party chaos: up to 10 bumper cars on a round rink over water, boost to ram everyone off, the floor shrinks; bots fill the seats | ~2 MB | MIT, Canvas 2D + Web Audio, no build, no network; touch stick + Boost button already; replace the `window.onceworlds` platform hooks with its own stub (stub.js); 4 badges become our trophies |
| 2 | Fruit Fling | buildatscale-tv/fruit-fling | 16.5 | Catapult physics: fling fruit at wobbly forts, splat the sour Gloops, chain FIZZ crates for Mega Splats; 48 levels in 6 worlds, endless tower defence mode, upgrades, boosts, 36 trophies | ~6 MB | MIT, all art, sound and physics made in code, zero dependencies, plays on iPad and phones; drop the fly.io server and service worker; same family as Cranky Coop (slingshot), but far more content |
| 3 | Valor Party: Boss Rush | kennyyytu0328/Game_ValorPartyBossRush | 16 | Pick 5 heroes, read the boss's tells and tap shield, heal and interrupt at the right moment; dragons and giants across 7 chapters, stars, skill upgrades | ~8 MB | MIT, made for kids 10-15 on landscape phones; strip the PeerJS co-op (src/net) and the Chinese language pack; heroes look a bit grown-up fantasy, keep the bosses as creatures |
| 4 | Snowball Siege | grummpy/SnowballSiege | 15.5 | Four penguins in four snow forts: hold to pack a snowball, release to lob it, repair your walls, last fort standing wins; bots fill empty forts | ~2 MB | MIT; drop the Python launcher (plain static); add touch (hold-and-release throw, repair button) since it is keyboard and gamepad now; one-device 2-4 player mode is a bonus |
| 5 | Ember Rescue | fitriwln197-ctrl/ember-rescue | 15 | Fly a rescue helicopter down a canyon: winch up stranded people, scoop river water and drop it on ridge fires, land on the lit pad at night; combos and missions | ~1 MB | MIT, all drawn and synthesised in code, no network; keyboard only, so add touch sticks for bank/climb plus a Drop button; make.fun badges in the README only |

Runners-up: Emberwatch Canyon Rescue (Alhazard29, close twin of Ember Rescue), Volcano Cup (gshop0164-commits, 5v5 soccer with power-ups; plain look, no touch), Snowball Effect (lcbasu, one-tap chain reaction; calm, about three minutes long), Moon Miner (yydemo, rocket to the Moon and a rover; game money is pretend NFTs), Nova City (technicalnihilist-lgtm, open-world hero and driving; 15 MB, donation links).

Ruled out (list 16): Shade Verse (web-swinging hero built against a Spider-Man reference), gooniesGame (343 MB, whips), Turkey Bowling (analytics), Dragon Ball Hero (famous series), Shoplifter (stealing theme).

## List 17 (22 Dec 2026 NZ), more really fun ones

Fun-first. ~460 repos screened (mechs, water fights, dinosaurs, pirates, heists, digging, snowboards, pinball, drift racing, jetpacks), 17 cloned. Skips everything built or on lists 1-16. Read from code and READMEs, not played yet. Screenshots: project files `games-list-17/`.

**James 22 Dec 2026 NZ: build all but Water Blasters, after list 16 is live. See "Art and sound licence check" below for what to repaint.**

| # | Game | Repo | Fun | Genre | Size | Strip / watch out |
|---|---|---|---|---|---|---|
| 1 | Barrelwing | lukifer23/Barrelwing-The-Great-Sky-Heist | 17 | Squirrel action platformer: run, flap, smash barrels and beat the Storm Baron dragon; 12 stages, 9 Sky Trials, Sky Sprint, plus Barrel Brawl (platform fighting against the computer) | ~11 MB | MIT, CREDITS.md lists CC0 art and music (Ansimuz, Kenney, Juhani Junkala) and OFL fonts; touch code present, no network or tracking; skip the android/ and handheld/ folders; author calls it a development build, so play every stage; check the ladder-and-barrel towers don't look like Donkey Kong |
| 2 | Pom Patrol | Mangodude1/pom-patrol | 16.5 | 3D tower defence: fluffy Pomeranians (Barker, Sniper, Zoomie, Snow, Alpha) guard their den from waves of cats, 30 rounds, two upgrade paths each | ~0.4 MB game (35 MB repo, mostly dev files) | MIT, all models and sounds made in code; bundle three.js (unpkg now) and self-host Lilita One and Nunito (OFL); drop the terms and privacy gate; some touch code, check it on a phone |
| 3 | Rocket Cars (Tryskoauta) | jrajsky/tryskoauta | 16 | Race cars with two rocket thrusters and no wheels through a volcano, ice cave, mine and floating island; 6 tracks, 4 rivals, exploding barrels, dents | ~4.5 MB | MIT, one HTML file, English built in, touch joystick; art made with PixelLab (AI); self-host the Google font; needs a new English name; may be hard at first, so soften the overheating for juniors |
| 4 | Water Blasters (Gun Splash) | gomidoji/gun-splash | 15.5 | 3v3 water-pistol fight with bots: hold the middle zone, refill at puddles, three water blasters, 4 stages plus a secret one | ~5 MB | MIT, zero dependencies, touch already; all text is Japanese, so translate it; rename to drop "gun"; drop the 3D box page and server; self-host fonts |
| 5 | Iron Stride | rsissons/iron-stride | 15 | Walk a giant mech through a valley, lasers and lock-on missiles, enemy mechs, a convoy and the Warlord; made by a grandad for his grandson | ~3.7 MB | MIT, three.js bundled, touch-first for tablets, no network; only one mission and plain looks, so it needs more missions and mech upgrades; make every enemy a robot |

Runners-up: Powder Line (jeiel85, 3D snowboard tricks with easy mode; Korean text, close to Extreme Ski Jumping), Code Skater (TheChyeahhh, 3D skate parks; close to Skateboard Halfpipe, best on a controller), Hash Driller (botbtcfun, digging; crypto theme and server), Return to Sender (yh594774855, haunted post office glaive action), Skyward Flight (Arcazero, bush plane; keyboard), Forklifts & Funiculars (3 levels, slow puzzle).

Ruled out (list 17): Dyno Theft Auto (car stealing, police and a famous-game name), Bomb the House (sub machine gun and police), Hamster City (heists, crypto, Supabase), Yakar Gol (separate TRADEMARKS.md, online server), Leafy Ninja (portfolio site, live online players), Paleodig (server, slow).

## List 18 (22 Dec 2026 NZ), ten live two-player games

James: "find 10 more games. I would like these to be 2 player ones, not on same device (or we recode them so they aren't)... I want kids to always use their ladder questions." Code, READMEs and licences were read; **none was played**.

**How every one works here (same design for all ten)**

- **Two devices, our own rooms.** Challenges come from the Lobby's "Play a friend" (`docs/plans/play-anyone/PLAN.md`). Fast games run in a Cloudflare Durable Object room in `cloudflare/classlive-edge`, like Iron Thunder's `IronRace`. No outside servers, accounts or public matchmaking.
- **Own ladder.** Each player gets questions from their own maths ladder, so a Year 2 and a Year 6 are even. Questions are added on top, never designed into the game.
- **Nobody waits.** Both players answer at the same moment (between rounds, in a short shared break), or the answer fills only that player's own power and the match carries on.
- **Slow wifi.** The room keeps the score; small messages; a player who drops can come back, and a computer player takes over meanwhile. With no friend online, the computer player is there from the start.
- **No typed chat.** Preset cheers and pictures only. Take out name boxes and room-code sharing.

| # | Game | Repo | Type | A match | Why a rematch | Two-device job | Art, sound, watch out |
|---|---|---|---|---|---|---|---|
| 1 | Capy Duel | `benjaminys04/capyduel` | Battle | Two capybaras spar on a small island: knock the other out or into the water. Quick best-of rounds | Very short rounds, splashy knock-outs, two fighter types | **Small.** Already online on Cloudflare Durable Objects with touch. Needs a proper computer player (only a training dummy now) | All drawn in code. Swap weapons for soft ones (check at build) |
| 2 | Delivery Dash | `aranlucas/delivery-dash` | Racing | Taxis race through a 3D seaside city: three pick-ups and drop-offs, or eight gates. Drift, boost, hop, flip | Stunts, shortcuts and four modes | **Medium.** Already online on Durable Objects for up to 8. Needs touch controls and a computer driver | Models are built by the repo's own recipes. Repaint `public/rush.webp` and the cover. Shares the delivery idea with Block City Pizza Dash, so lead with races and stunts. 12 MB, check school iPads |
| 3 | Maze Duel | `buihuynhhung/maze-duel` | Chase race | Both race through a fresh maze for three keys, then the gate, with traps and items | New maze every time, last-second gate dashes | **Medium.** Already online with computer players (3 levels) and reconnect, but on Socket.IO: move to our rooms | Text is Vietnamese: translate. Repaint the one cover picture |
| 4 | Boundshot | `jgarrison929/boundshot-public` | Aim and blast | Little tanks lob shots over hills in the wind; the ground gets blown away | Six tanks, new hills, near misses | **Small to medium.** Already online 1v1 with computer player, rematch and touch. Move to our rooms | Drawn in code. Strip the Postgres analytics. Both should aim at once, so nobody waits for a turn (rule change) |
| 5 | Blobby Beach Volley | `ctbot000/blobby-beach-volley` | Sport | Two blobs, one beach ball: bump, set, smash | Anyone can play in ten seconds; long silly rallies | **Medium.** One keyboard now. Small code with its own physics; has computer players (3 levels) and a touch pad | Drawn in code |
| 6 | Dodgeball Duel | `multiplayeragent/dodgeball-duel` | Team sport | Each child leads a team, computer team-mates fill the seats: throw, dodge, catch | Fast knock-outs and comebacks | **Medium.** Already online, but through the author's own service: strip that SDK and use our rooms | One HTML file, plain art: paint proper players and a court |
| 7 | Penalty Shootout | `oxkryn23-art/arcade-games` | Mind game | Both secretly pick left, centre or right, then the kick plays out. Swap ends | Pure bluffing: "I knew you'd go left!" | **Small to medium.** Already online with a computer player. Best of the ten on bad wifi: one tap a round | Take the penalty game only (drop the gun "Shootout"). Repaint stadium, fans and players (AI-made there). Sounds CC0 |
| 8 | Two-player escape (needs a name) | `YangLiu68/it-takes-two` | Teaming up | Two friends run a 3D obstacle world: hold the plate, fire the cannon, pull each other across. 30 levels, 10 escape rooms, a prank park | Harder levels, and only teamwork gets you through | **Large.** Already two devices with touch, own small Node server to move. A computer helper is the hard part, as levels need both players | MUST rename (a famous game has this name). Drop the Horror nights. Quaternius CC0 characters, OFL font |
| 9 | Sea battle (NavalGame) | `Isma-L154/NavalGame` | Hunt and guess | Hide your fleet, then hunt the other one on 3D tables | A new hiding place each time; big sinking moments | **Small to medium.** Already Cloudflare Durable Objects (server in Python: rewrite in ours), computer player, two-minute reconnect, rematch | Drawn in code. Both fire at once each round, so nobody waits (rule change). Keep our own name, not the board game's |
| 10 | Doodle Dash | `chillshreyansh-netizen/doodle-dash` | Drawing race | Both draw the same word at once; first one the robot recognises wins the round | Terrible drawings and robot guesses are funny | **Small.** Take turns on one device now: only words, times and finished pictures need sending. Computer player: a timed rival | Guessing runs on the device. 36 words, so add variety. Credit Google Quick, Draw! (CC BY 4.0). Drawings are only shown to the friend and never saved. Name is near Doodle Drive |

All ten repos have an MIT licence. Pictures: project files `games-list-18/`. Capy Duel and Blobby Beach Volley have no pictures in their repos.

**Runners-up:** Pitch Duel (`Matdata-eu/game-football-duel`, 1v1 football with powers; near Boost Ball, one device), Signal Foundry (`LucasLee1234/Multi-Player-Game-with-AI`, two robots power each other's gates; only six rooms, no computer partner), Wyrfl (`schmarante/wyrfl`, cube-building race), Arena Maze (`mrpia/arena-maze`, monster maze for two, one keyboard), Golf Racer (`narbrgh/golfracer`, near Mini Golf, no README), CraterClub (`MrPerryAI/CraterClub`, artillery like Boundshot), Smash Rally (`rajinsyed`, badminton, near Hyper Ping Pong), city-pool-2d (`Refineder`).

**James (22 Dec 2026 NZ): "Build them".** All ten, after list 17, easiest first: Capy Duel, Doodle Dash, Penalty Shootout, Boundshot, Sea Battle, Maze Duel, Blobby Beach Volley, Dodgeball Duel, Delivery Dash, then Two-Player Escape. The first build makes the live match room (Lobby challenge, Cloudflare room, computer player stepping in) as shared code, and the other nine reuse it, so get that one live before the rest start.

**Ruled out:** Crown Clash and trying-a-game (Clash Royale copies), Squaretris (Tetris copy), Sky07 (pictures not under MIT), LumaRush (Porsche model), Qup RTS (art not included), and the shooters, horror and gore ones.

## List 19 (22 Dec 2026 NZ), eight co-op games for two devices

James: "Can you search for co-op ones". Two pupils on the same team, each on their own device and their own ladder. The shared design at the top of List 18 applies to all of these (Lobby challenges, our own Cloudflare rooms, nobody waits, computer partner steps in, no typed chat). Code, READMEs and licences were read; **none was played**. All eight repos have an MIT licence.

| # | Game | Repo | A match | Why again | Two-device job | Art, sound, watch out |
|---|---|---|---|---|---|---|
| 1 | Toot Together | `pratikpakhale/toottogether` | Hippos share one rubber raft and steer it down a wild river by tooting. Toot the same way together for a rainbow boost | Very silly; eight rivers, medals, funny awards for who crashed the raft | **Medium.** Already online with touch, reconnect and a tested autopilot to turn into the computer partner. Move its Node server to our rooms | All drawn and synthesised in code. Remove typed chat, analytics and `/hippocam`. Last rivers are long and hard: shorten. Drop awards that blame |
| 2 | Kitchen Sync | `tylerbond13/kitchen-sync` | Two chefs share a kitchen: grab, chop, cook, plate and serve before orders run out | 14 levels in three worlds, three stars each, kitchen upgrades | **Medium.** Already online and made for phones; orders slow down for one or two chefs. Needs a computer chef | About 700 MB repo: take the code only and paint our own food and kitchen. **Do not use** `soundboard-clips` (film and TV clips) or its generated pictures. Keep our look away from Overcooked's |
| 3 | Egg Attack | `aikkuypers2005/Egg-Attack` | Two T-rexes guard the egg: hunt for food, feed the baby, fight off raptor bosses | Four growth stages, boss waves, different T-rex types | **Small to medium.** Already online with touch, and the computer takes over when a player leaves. The game stops if the host leaves: our rooms fix that | Pixel art made by the repo; check hits look soft (no red bits). Music is CC BY (Kevin MacLeod): use our own |
| 4 | Kuma & Tora | `ChoiKanghee/two-paws` | A big bear and a small tiger get each other through: one stomps, one double jumps and dashes, and they carry each other | 20 levels in four worlds, after 8 training levels | **Medium.** Already two devices with touch and a small Node server. One-player mode swaps between animals, so a computer partner is the hard part | Vietnamese text: translate. Drawn in code apart from the brand pictures, which we repaint |
| 5 | Malina | `aablinov/malina` | Blocky heroes build towers and fight off waves to save the raspberry bush | Many weapons, towers and maps; loot | **Large.** Already online with prediction and scales to the number of players. Its server keeps accounts and history: strip to our rooms | All code-made. Start with Bush Defence only, leaving the big island. Avoid looking like Minecraft Dungeons. Heavy 3D: test on school iPads. Pom Patrol and Spellbound Orbit are also tower defence |
| 6 | Tandem Drift | `Deekshant661/tandem-drift` | Two kids drive one car: one steers, one does the pedals | Pure giggling chaos, swap seats, beat your lap time | **Medium.** Already online with 30-second reconnect. Needs touch buttons, a computer co-driver and more tracks | Kenney CC0 models (listed in its CREDITS). Looks plain: needs a brighter world |
| 7 | Tied Together | `jamesdam/tied-together` | A tall one and a small one are joined by a rope: boost, dangle and drag each other to the flag | Made for kids; falls are funny. Has a level editor for later | **Medium to large.** One keyboard now, and a shared rope over the internet needs the room to run the physics. Needs a computer partner | Only nine levels: make more. Pictures and sound are code-made. No typed names on shared levels |
| 8 | Carrot Heist | `yuxinyu0409-cell/carrot-heist` | Two rabbits race the clock to carry carrots home while bandits chase them. A versus mode too | Quick rounds, dash home with a full basket or play safe | **Medium.** One device with touch now, small code. Computer rabbit is simple | Chinese text: translate. Pictures are AI-made: repaint. Swap thrown knives and bombs for something softer |

Pictures: project files `games-list-19/`. Tied Together and Kitchen Sync have no gameplay picture we could use.

**Runners-up:** Singularity (`anantamlab/singularity`, share one wobbly body, needs 3 or 5 players), Rift Pair (`cesar-pz/rift-pair`, portals, six levels), MushiCapsi (`neelima2899/mushicapsi`, five chapters, one keyboard), js_thrustvector (`pemmyz`, two rockets carry one bomb), Hotdog-Geist (`karma-works`, ghost catching with a computer partner), Pothole Patrol (`edwinjboycott-cmyk`, repair trucks with a computer partner), Precarious (carry a sofa, one level), Cogfab (factory building), LAN TD (tower defence for 16), Orbit Relay, Cheese Toast.

**James (22 Dec 2026 NZ): build all eight**, after list 18: Toot Together, Egg Attack, Kitchen Sync, Kuma & Tora, Tandem Drift, Carrot Heist, Tied Together, then Malina. They reuse list 18's shared match room.

**Ruled out:** Meltdown and Bomb Squad (only work by talking out loud), Storm Hunters (same idea as Tornado Simulator), picopark-online (Pico Park copy), Merry Sling (one device, Christmas only), Harvest Hollow (already in the hub), and the horror, shooter and Decentraland-only ones.

## Art and sound licence check (22 Dec 2026 NZ), queued games in lists 13-17

Why: Avatars Battleverse (list 12) had an MIT LICENSE file but its README keeps all rights to the heroes, arenas, music and voices, and list 12 missed it. An MIT file is not enough: read the README's licence section, any CREDITS/ASSETS/NOTICE file, and look for media files and base64 pictures inside the code. The 22 queued games below were checked that way on their current code. None keeps its art or sound back the way Avatars does.

**Replace before going live (the rest of the game is fine):**

| Game | List | What to make ourselves | Why |
|---|---|---|---|
| Hyperforge | 14 | The 10 pilot portraits (one picture inside `index.html`) | No source given, and two look like famous characters (a masked turtle, an orange dragon) |
| Bite | 14 | Drop the Dopaminica splash video, its sound and the "O" logo in the bitten corner | The studio's own branding; the licence line names only the code, the art it draws and the screenshots. Bite sounds are fine (made with earshot, MIT, from public domain recordings) |
| Saucer Snatch | 15 | The Halloween kit models inside `world.glb` (we are swapping the Halloween farm anyway) | The README says the kit's shop page does not repeat the CC0 in its file. Quaternius farm buildings are credited as CC0; the UFO, duck pilot and animals are the author's own |
| Valor Party: Boss Rush | 16 | The title painting `assets/title-bg*.webp` and icons | No source given; heroes, bosses, textures and music are made in code |
| Snowball Siege | 16 | `assets/cover.jpg` (title backdrop) and `icon.jpg` | No source given; everything in play is drawn and synthesised in code |
| Iron Stride | 17 | Sky, ground and armour textures in `tex/`, and the icon | README says "Code is MIT licensed" and that the textures came from AI image tools, so the pictures are not clearly covered |
| Barrelwing | 17 | Safest to repaint the Sideview Fantasy art: Storm Baron, lane drake, bird, wisp, Clover, Reed, slashes, weather backgrounds, gems | CREDITS says CC0, but the pack also carries an older "Patreon supporters only" notice. The artist's page says "free to use in whatever you want"; its licence field could not be read from here. The other art, music and sounds are listed as CC0 |

**Covered as they are:** Overdrive Riot, Slime Tamer, Extreme Ski Jumping, Block City Pizza Dash (13); Wave Riders (Kenney boats CC0, rest in code), Blob Knight, Pelico Mania (14); Tornado Simulator (ASSETS.md: CC0 or own work; GSAP on its own free licence), Spellbound Orbit, Toybox Crew, Domino Topple (15); Bumper Car Battle, Ember Rescue (16); Pom Patrol (all made in code), Rocket Cars (pixel art made with PixelLab, whose terms let the maker use and share it for any purpose) (17). Fonts are separate: self-host the OFL ones.

## MMO / RPG (PARKED by James 19 Dec 2026: don't build or offer unless he asks)

- Framework pick: RSamaium/RPG-JS (MIT); `samples/cloudflare-mmorpg` runs rooms on Cloudflare Durable Objects, like Class Live. No art, we paint.
- James's call: "I think we will just design our own game", "with rpg js". So our own design on RPG-JS; adi555j/codequest-rpg (MIT, RPG-JS v5 quiz RPG, JSON packs) only as a reference.
- Runner-up: tech-leads-club/nj-mmo (MIT, Colyseus, CC0 KayKit/Quaternius models; has open chat).
- Ruled out: Kaetram/BrowserQuest (MPL + CC-BY-SA art), Biomes (huge, CC BY music), Reldens (Firebase, PvP, chat), Unfinished Hand (Rust+Postgres+Redis).
- Kids rule: chat off, or preset phrases only.

## How the search was done (repeatable)

- GitHub search API works from the cloud container (`gh api -X GET search/repositories -f q='topic:game license:mit language:typescript pushed:>2026-06-01'`, also `license:cc0-1.0`, JS, keywords like cozy, puzzle, idle, platformer, threejs, phaser, littlejs). The `repos/{owner}/{repo}` API is blocked for repos outside the session's scope, but `git clone --depth 1 https://github.com/<owner>/<repo>` works.
- For each clone: read LICENSE + CREDITS/ASSETS, README, grep for `fetch(`, `analytics`, `posthog`, `gtag`, `firebase`, `ads`, websocket URLs; check touch controls; open the live demo.
- Skip anything overlapping a built game, and check `src/games/` first.
- Port process: follow `docs/game-guide/README.md` (plan file, branch, migration number, shared files, tests ≤5 per new game, art plan, switch-on PR).
