# Toon Flap: two new expansions (plan)

*James, 17 Dec 2026 NZ: "also plan 2 new toon flap expansions". Nothing is built until James OKs it. His Yes/No picks are on the idea page https://claude.ai/artifact/6UUAgRmCEd9XgatpdJCxZ7 (artifact db, collection `votes`, one doc per idea id: `{vote: yes|no|"", comment, at}`). Build only the Yes cards.*

**James's picks (17 Dec 2026, 11:49 AM NZ):** everything in Expansion 1 YES. Expansion 2 YES: Boss flights, Weekly Cup, Flyer Workshop, Matariki Sky, Easter Egg Sky, 10 achievements, Boss Belt + Toon Cup. NO: Race your ghost, Class ghost, Daily Toon Challenge (drop their achievements; replace with others).

**Build notes (World 2, PR after #1316):** levels use `n` 12-21 (n 11 is Christmas Coast) with `label` 11-20; `TRAIL` = LEVELS + LEVELS2, `trailPlace(n)` gives 1-20. World 2 records live in `progress.world2` so World 1 SQL measures stay unchanged. New features each only draw randoms on their own levels (World 1 courses and medals unchanged). Live answer-gap check is the server `gap` action. Migration `20261217121022_toonflap_world2.sql`: 10 achievements + Golden Reel (steps) + Director's Cut (picture).

**Build notes (Expansion 2):** bosses are BOSS_LEVELS (n 24-27, ids boss-grumble/-crow/-ink/-baron), off the trail, open once their `after` level is finished; their 'ghost' zones are drawn as the boss's throws; hits = right answer gaps (maths off: gaps flown through), 3 win, 5 wins unlock the boss's flyer; records in `progress.bosses`. Matariki Sky (n 22, June-July) and Easter Egg Sky (n 23, April) are SEASONAL_LEVELS with `pickup` (stars, eggs) on the presents rules. Workshop looks are `picks.looks` (shared/toonflap/workshop.ts). Weekly Cup (shared/toonflap/cup.ts): 3 of World 1's first 5 levels by week, any non-Gentle finish Mon to Fri 3 pm counts, tables toonflap_cup / _cup_medals / _cup_weeks, Toon Cups given by `toonflap_cup_awards` when anyone opens the Cup after Friday 3 pm. Migration `20261217122302_toonflap_showdowns.sql`: 10 achievements, Boss Belt + Toon Cup (steps). Ghost ideas replaced by Boss Brawler, Boss Buddy, Cup Racer and Egg Hunter.

Rules carried over from [TOON-FLAP-PLAN.md](../../TOON-FLAP-PLAN.md) and [TOON-FLAP-ART-PLAN.md](../../TOON-FLAP-ART-PLAN.md):

- Each world borrows a cartoon **style only**, never characters, names, logos or famous props. Painting prompts describe the style and never name a show; no show screenshots or show-trained LoRAs.
- Flyers and trails are looks only: same hit box, same physics. The server replays every flight, so every new flying thing goes in `shared/toonflap/` (engine + `levels.ts` + replay) and the sim (`npm run toonflap:sim`) sets the medal times.
- Maths stays way A: checks and answer gaps from the pupil's own ladder (`makeFocusPack`), right answers earn no points. Points stay inside the hub's 40 a day.
- Every new piece of content gets achievements and a trophy (James's standing rule).
- Art is painted on JamesGaming via Remote Control: one try per picture first, then repaint only the weak ones; fetch the files ourselves.

## Expansion 1: Toon Studios (levels 11 to 20)

A second trail that opens after Cosmic Storm (level 10), still one new level per NZ day. The map gets a second page ("World 2") reached from the nest at the end of World 1.

| Level | id | Name | Style (for the art plan; prompts describe, never name) | New flying thing (`Feature`) | Flyer |
|---|---|---|---|---|---|
| 11 | `reel` | Old Reel | 1930s black-and-white rubber-hose cartoon, film scratches, flicker | `springs`: bounce pads on the ground give a big lift | Tin Can Copter |
| 12 | `pages` | Funny Pages | Sunday newspaper comic strip, halftone dots, panel borders | `portals`: fly into a panel frame, come out of another at a new height | Paper Kite |
| 13 | `candy` | Candy Kingdom | bright pastel noodle-limb cartoon, candy hills | `breathe`: the gap slowly opens and closes | Gummy Balloon |
| 14 | `woods` | Mystery Woods | moody autumn mystery-town cartoon at dusk | `fog`: walls show only close; fireflies mark the next gap | Lantern Owl |
| 15 | `popart` | Pop Art City | comic-book halftone, colour misprints, POW bursts | `flip`: zones where gravity turns upside down | Hero Pigeon |
| 16 | `rhyme` | Rhyme Hills | curly rhyming-storybook look, striped trees | `spin`: windmill walls with a turning gap | Unicycle Bird |
| 17 | `meadow` | Cloud Meadow | soft watercolour countryside film, huge clouds | `updraft`: warm air columns lift you gently | Leaf Glider |
| 18 | `pixel` | Pixel Peaks | 8-bit retro video game, chunky pixels | `keys`: grab a key to open a gate wall, or take its tiny gap | Pixel Dragon |
| 19 | `bricks` | Brick Town | shiny plastic toy-brick world | `smash`: the right answer gap bursts the wall into bricks (bigger tailwind) | Brick Biplane |
| 20 | `showdown` | Saturday Showdown | bold flat 2000s action cartoon | `chase`: a goofy storm cloud chases all level; bumps let it close in, right answers push it back (looks and time only, it never ends the run) | Super Toaster |

- **Data:** `n` 11 is Christmas Coast's world number, so World 2 levels take `n` 12 to 21 (`world` art folders 12-21) and a new `trail: 2` field with `step` 1-10 for what pupils see ("Level 11"). `levelOpen` opens level 11 after Cosmic Storm, and one new level a day as now.
- **Difficulty:** World 2 starts a little gentler than Cosmic Storm (gap 4.2 at level 11) and climbs to gap 3.4 by level 20; each level's new thing is alone on its first appearance and mixed in later. The sim must show every level beatable and the gold times.
- **Flyers:** 10 finishes each (`UNLOCK_RUNS`), shiny on gold. Secret **Silver Screen Star** for gold on all 10 World 2 levels.
- **Trails:** Film strip (finish all of World 2), Ink splats (30 checks right in World 2), Comic POW stars (gold on Pop Art City), Pixel blocks (gold on Pixel Peaks), Candy sprinkles (15 clean flights in World 2).
- **Achievements (10, kept at New Season):** Second Reel (finish 11), Studio Tour (5 World 2 levels), That's a Wrap (finish 20), Spring Loaded (100 spring bounces), Portal Hopper (30 portals), Upside Down (clean flight on Pop Art City), Out of the Fog (clean flight on Mystery Woods), Studio Gold (gold on 5 World 2 levels), Hangar Two (5 World 2 flyers), Director's Cut (gold on all 20).
- **Trophies:** **Golden Reel** in steps (bronze: finish all 10 World 2 levels; silver: 5 golds; gold: 10 golds) and a **Director's Cut** picture trophy for gold on all 20 (next to the Rainbow Toon). Awarded from `toonflap_progress` like `toonflap-rainbow` (trigger in `20261112002000_trophies_games_2.sql`).
- **Points:** as World 1 (finish 2, first finish 5, new gold 3).
- **Art:** per level a back, middle and wall set + flyer (idle and up poses) = about 50 pictures, plus 5 trails, Silver Screen Star, 3 trophy steps, Director's Cut picture, World 2 map page. About 62.
- **Voice:** Bella lines for each new thing and unlock (about 30 clips).

### Stages

1. Rules + sim: 10 new `Feature`s in the engine and replay, World 2 levels as data, medal times, tests.
2. Screens: World 2 map page, drawn stand-ins for each new thing, Hangar and How to play.
3. Server + migration: accept levels 12-21, unlocks, achievements, trophies, DB test.
4. Art via Remote Control, then go live.

## Expansion 2: Showdowns and rivals

New ways to play the levels pupils already have.

| Idea | id | What |
|---|---|---|
| Boss flights | `boss` | Grumble Cloud (after level 5), Robo Crow (after 10), Ink Blob (after 15, needs World 2), Big Balloon Baron (after 20, needs World 2). Boss flies ahead throwing slow things to dodge; flying the right answer gap hits it; 3 hits wins. Bumps cost time, never the fight. A boss's flyer after 5 wins. |
| Race your ghost | `ghost` | Your best flight on that level flies beside you, see-through. Uses `toonflap_runs` flights the server already keeps (best run's flaps replayed in the browser). Hangar switch. |
| Class ghost | `cghost` | Race the class's fastest flight on that level, first name shown by the board naming rules. Class only. |
| Daily Toon Challenge | `daily` | One level + one twist per NZ day for the whole school (mirror, tiny gaps, strong wind, all answer gaps, double checks), from a date seed. Points once a day; school board of the day. |
| Weekly Cup | `cup` | Same 3 levels Monday to Friday as one run; class board; Friday 3 pm the top 3 get Cup medals; resets Monday. |
| Flyer Workshop | `shop` | Colour, hat and sticker for any unlocked flyer, from achievements, bosses and cups. Looks only. Pupils' drawings can become stickers. |
| Matariki Sky | `matariki` | Seasonal level mid June to July (new `SEASONAL_LEVELS` entry): winter night sky, Matariki stars to collect (3 = revive potion). Wording checked with care for te ao Māori; te reo and English. |
| Easter Egg Sky | `easter` | Seasonal level in April: chocolate egg walls, hidden eggs to collect. |

- **Achievements (10, kept at New Season):** Boss Buster, Boss Hunter (all 4), Untouchable (a boss with no bumps), Ghost Buster (beat your own ghost 10 times), Class Ace (become the class ghost), Daily Flapper (10 Daily Challenges), Challenge Streak (5 days in a row), Cup Podium (top 3 in a Weekly Cup), Workshop Wizard (dress up 3 flyers), Star Catcher (all stars on Matariki Sky).
- **Trophies:** **Boss Belt** in steps (bronze 1 boss, silver all 4, gold all 4 with no bumps) and **Toon Cup** (bronze/silver/gold for 3rd/2nd/1st in a Weekly Cup, season trophy).
- **Server:** boss runs are levels with a `boss` feature (same start / answer / finish and replay). Ghosts read a new `toonflap_ghost(level, scope)` (own or class best flaps). Daily and Cup are seeded by NZ date/week, boards like Sky Dash's (`season_fn` clears Cup boards at New Season).
- **Art:** 4 bosses (idle, hurt, defeated), 4 boss flyers, 2 seasonal worlds (3 layers each) + their flyers and trails, about 20 hats and stickers, Boss Belt (3) and Toon Cup (3) trophies. About 50.

### Stages

1. Ghosts (own, then class): no new art, quickest win.
2. Daily Challenge and Weekly Cup with boards.
3. Boss flights (engine feature + sim + bosses' art).
4. Flyer Workshop.
5. Seasonal levels (Easter for April 2027, Matariki for June 2027).

## Order

If James says Yes to both, build Expansion 1 first (it gives Ink Blob and the Baron their worlds), but ghosts can ship any time as they touch no art.

## Open questions for James

1. ~~Which cards are Yes~~ answered 17 Dec (above).
2. Any World 2 style he'd swap for a pupils' favourite (as the first 10 levels did).
