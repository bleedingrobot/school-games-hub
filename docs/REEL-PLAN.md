# Reel Bay: plan

*James, 17 Dec 2026 NZ: "read https://github.com/dgreenheck/tidewater carefully, use it to plan and build a fishing game, read
the new game guide". Then: "It's open source, we can directly use bits of it". Tidewater (MIT, © 2026 DRG Software Solutions
LLC) is a WebGPU island fishing game. Its 3D engine (FFT ocean, sky, terrain) is far too heavy for school Chromebooks, iPads and
phones, so Reel Bay keeps its **fishing rules** and redraws them as a bright 2D painted game: where fish live and when they
bite (`Bites.js`), the line-tension fight (`CatchMinigame.js`), fish sizes and prices (`FishTable.js`), gear upgrades
(`Gear.js`), the catch card, the fish log with records, the fish stand and the tackle shop, and its CC0 sound recordings.
Ported code keeps the MIT notice (`shared/reel/TIDEWATER-LICENSE.md`); the fish, places, people, art and maths are our own.*

Id `reel`, CSS prefix `.rb-`, card group `'easy-maths'`, Years 3 to 6, older-pupil route (copies Falcon Flight, which copies
Neon Jump). Build contract: [plans/reel/CONTRACT.md](plans/reel/CONTRACT.md). Migration number: `20261218035237`.

**Status:** LIVE and on for pupils 18 Dec 2026 NZ (PR #1367, switch-on PR follows it).

**Music and sounds for each area (James, 22 Dec 2026 NZ: "different ones for each area, very chill relaxing vibes"):** every
spot has its own slow track (`src/games/classlive/music/game-reel-<spot>.mp3`, ACE-Step, recipes in `MAKING.json`); the dock,
shed and fish stand keep `game-reel`. Under it, `src/games/reel/ambience.ts` plays quiet nature sounds by spot, time of day
and weather (follows the Sound switch; the music follows 🎵). A new spot needs a track and a row in its `SPOTS`. The sound
files are made by `scripts/reel-sounds.py`; credits in `src/games/reel/sounds/CREDITS.md`.

## The short version

- **Go fishing at five spots around a New Zealand bay:** the Wharf, the Beach, the Rocks, the Harbour (needs the dinghy) and
  the Deep (needs the launch). Pick a time: Morning, Day, Evening or Night (needs the lantern). Different fish live in
  different water and bite best at different times, so the fish log fills up as you explore.
- **A trip is one bait box** (6 casts at first). Each cast: hold to wind up, let go to cast, watch the float. When a fish
  **bites**, the game pauses for one maths question in the shared pop-up (Help me included). Right: **"Fish on!"**. Wrong: the
  fish steals the bait and the right answer shows with its reason.
- **The fight** (from Tidewater): hold to reel. Keep the line's tension in the green band so the fish tires. Too tight for too
  long and the line snaps; too slack for too long and the fish throws the hook. Every few seconds it surges: ease off.
- **Catch card:** the fish's picture, name (English and te reo where there is one), length in cm, weight in kg, coins, and
  "New fish!" or "New record!". It goes in the chilly bin.
- **Aunty Moana's fish stand** buys the bin at the end of the trip. **Tama's tackle shed** sells better line, reel, rod, a
  bigger bait box, the dinghy and launch, a lantern and a fish finder. Each purchase asks one question first (like Falcon's hangar).
- **Gus the gull** is the guide: the guided first go, the next-step line and tips.
- **Server in charge:** fish, sizes and fight rules are pure and replayable in `shared/reel/`; the server makes and marks
  every question and replays every fight before saving fish, coins or records.

## 1. The bay and its fish

| Spot | Opens with | Water (Tidewater's habitat) |
|---|---|---|
| Wharf | start | pier + shallows |
| Beach | start | shallows + bay (surf casting) |
| Rocks | start (after the first trip) | reef |
| Harbour | Dinghy | bay |
| The Deep | Launch | deep |

22 catches, each with a kg range, coins per kg, fight, stamina, best time and rarity (numbers in `shared/reel/fish.ts`):
sprat, spotty, yellow-eyed mullet (aua), kahawai, snapper (tāmure), red gurnard (kumukumu), sand flounder (pātiki),
trevally (araara), yellowtail kingfish (haku), blue cod (rāwaru), parore, red moki, banded wrasse (paketi), butterfish
(mararī), John dory (kuparu), tarakihi, hāpuku, bluenose, conger eel (kōiro), octopus (wheke), albacore tuna, and an old
gumboot (a joke catch: no coins, an achievement).

## 2. Gear (Tama's tackle shed)

| Item | Levels (price in coins) | What it does |
|---|---|---|
| Line | 5 kg (free), 10 kg (60), 20 kg (200), 40 kg (500) | how hard a fish can pull before the line snaps |
| Reel | Old (free), Smooth (90), Fast (320) | how quickly you wind line in |
| Rod | Hand-me-down (free), Fibreglass (80), Carbon (280) | a wider green band |
| Bait box | 6 casts (free), 8 casts (120), 10 casts (400) | casts per trip |
| Boat | none, Dinghy (250), Launch (800) | Harbour, then the Deep |
| Lantern | 150 | night fishing |
| Fish finder | 200 | shows which fish are biting at this spot and time |

## 3. Maths (way A, docs/game-guide/4-maths.md)

- One question per **bite** (the strike) from the pupil's own focus, made and kept by the server when the trip starts (one per
  cast slot), shown in `QuestionModal`. Only the first answer counts. Right hooks the fish; wrong loses the bait (the cast is
  used) and shows the answer.
- One question per **purchase** in the tackle shed (Falcon's hangar ask/answer).
- Teacher maths switch `reel_maths` (`on`/`choose`/`off` through `parseMathsSwitch`). Off: every bite hooks.
- The maths is the move: no fish without the right answer. Every ladder skill is markable (test copies Falcon's).

## 4. Design answers (docs/game-guide/1-design.md)

1. **Big goal:** fill the **fish log** (all 22) and land a giant (a hāpuku or kingfish at 85% of its top weight). Done takes
   about 3 to 4 weeks at 3 to 4 sessions a week (gear for the Deep costs ~1,500 coins; a trip earns 40 to 150). After: gold
   size medals for every fish (bronze any size, silver half way up its range, gold 85% up).
2. **Season game?** No: nothing piles up into power over classmates. Kept for good.
3. **How much play a day?** No limit (practice). Hub points for the first 8 trips a day (2 for a trip, +1 per new fish
   species), inside the shared 40 a day. No Unlimited-today hook needed.
4. **Progress bars:** the fish log count (n of 22) on the dock screen, size medals per fish.
5. **Achievements** (kept through New Season):

| Name | How (pupil words) | Tier | Measure |
|---|---|---|---|
| First Catch | Catch your first fish. | 1 | `reel_fish` ≥ 1 |
| Bucket Full | Catch 25 fish. | 1 | `reel_fish` ≥ 25 |
| Old Salt | Catch 150 fish. | 2 | `reel_fish` ≥ 150 |
| Fish Spotter | Get 6 kinds of fish in your fish log. | 1 | `reel_species` ≥ 6 |
| Fish Expert | Get 14 kinds of fish in your fish log. | 2 | `reel_species` ≥ 14 |
| Night Owl | Catch a fish at night. | 2 | `reel_night` ≥ 1 |
| Gumboot! | Reel in the old gumboot. | 1 | `reel_gumboot` ≥ 1 |
| Big One | Land a fish of 10 kg or more. | 2 | `reel_big` ≥ 1 |
| Deep Sea Captain | Buy the launch. | 2 | `reel_launch` ≥ 1 |
| Gold Medal Fisher | Get 5 gold size medals. | 3 | `reel_golds` ≥ 5 |

   Trophies: **Master Angler** (every fish in the log) and **Giant Catch** (a hāpuku or kingfish at 85% of its top weight).
6. **Home card:** a wooden wharf at golden hour over a turquoise NZ bay, a red-and-white float, a kahawai leaping, a gull on a
   post, pōhutukawa on the headland.
7. **Guide for new players (Gus the gull):** the first trip at the Wharf is guided (hold, let go, wait, answer, reel), its
   first fish is small and can't snap the line. Next-step line ("Sell your 4 fish at Aunty Moana's", "Buy the Dinghy for 250
   coins to fish the Harbour"), first-time tips, Replay the guide.
8. **Learning design:** maths as the move at every bite; help from the shared pop-up (Help me, show why). Answers recorded with
   `recordMathsAnswers`. Nothing ranks maths.

**Also:** a trip is 3 to 5 minutes, so 2 to 4 trips fit a lesson. Solo. Teacher: switch, maths switch, "gentle for all"
(wider green band, the line never snaps), Progress tab "Other games" column: fish log count.

## 5. Server, data and cost

Requests per trip: `start` + one `answer` per bite (≤ 10) + `finish` (+ a few shop calls). A class of 30 playing 3 trips a
lesson ≈ 1,100 calls a lesson; ~25,000 a month per class, well inside the limits. Tables `reel_saves`, `reel_trips`,
`reel_questions` (pupils can't read). Points through `add_game_points`; Pulse: one `scored_games` row per finished trip.

## 6. Stages

1. Rules + server + database + screens with drawn stand-in art, guided first go, voice, tests → merged, live, switched on.
2. Paintings (backdrops for 5 spots × time-of-day tint, 22 fish portraits, Aunty Moana, Tama, Gus, home card) on JamesGaming.
3. Music (ACE-Step) and painted touches.
