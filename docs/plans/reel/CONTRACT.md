# Reel Bay: build contract (for the thread and helpers building it)

Read first: `docs/REEL-PLAN.md` (what the game is), `docs/game-guide/README.md` (rules + checklist), and the example game
**Falcon Flight**, which Reel Bay copies file for file wherever it can: `shared/falcon/`, `supabase/functions/falcon/`,
`src/games/falcon/`, `preview/falcon/`, `supabase/migrations/20261217151112_falcon.sql` (+ `_falcon_pulse`), and
`docs/plans/falcon/CONTRACT.md`. The fishing rules port Tidewater's (MIT; notice in `shared/reel/TIDEWATER-LICENSE.md`): its
source is cloned at `/tmp/ext/tidewater/src/game/` (`Bites.js`, `CatchMinigame.js`, `FishTable.js`, `Gear.js`, `GameState.js`,
`Guide.js`, `CatchDisplay.js`, `FishStand.js`, `Chandlery.js`). Each ported file starts with a comment naming its Tidewater
source and "MIT, see TIDEWATER-LICENSE.md".

Id `reel`, name **Reel Bay**, guide **Gus the gull**, fish buyer **Aunty Moana** (fish stand), shopkeeper **Tama** (tackle
shed), CSS prefix `.rb-`, card group `'easy-maths'`. Migration `supabase/migrations/20261218035237_reel.sql`.

## Files and owners

| Area | Files | Owner |
|---|---|---|
| Rules | `shared/reel/` config.ts, rng.ts, fish.ts, bites.ts, fight.ts, gear.ts, collection.ts, maths.ts, server.ts, memoryServices.ts, bot.ts, reel.test.ts; `scripts/reel-sim.mjs` | helper A |
| Server + DB | `supabase/functions/reel/` handler.ts, entry.ts, handler.test.ts; the migration; `supabase/tests/database/reel.test.sql`; `src/games/reel/backend.ts`, `serverBackend.ts` | helper B |
| Screens | `src/games/reel/` (all but backend.ts / serverBackend.ts), `preview/reel/` | helper C |
| Shared one-liners, docs, voice clips, art config, merge | registry test, Games switch list, SkillMap, package.json, privacy, news, `docs/reel-art/` | main thread |

Never touch shared code from a helper (`shared/maths/`, `src/maths/`, `src/components/`, `src/styles.css`, `shared/kit/`,
`src/kit/`, `supabase/functions/_shared/`, other games). Never commit `supabase/functions/reel/index.ts`.

## Determinism (critical)

The browser plays each fight live; the server replays the same inputs and must get the same result on Safari/iPad and in Deno.
So `fight.ts`, `bites.ts` and `rng.ts` use only `+ - * /`, `Math.sqrt`, `Math.floor/round/ceil/abs/min/max`, and integers.
**No `Math.sin/cos/exp/log/pow`, no `Math.random`, no `Date`.** Tidewater's `1 - Math.exp(-dt * k)` smoothing becomes a literal
per fixed step (`dt = 1/30`): `k=6 → 0.18126924692201818`, `k=2.2 → 0.07070942796880797`, `k=3 → 0.09516258196404048`.
Its `Math.pow(x, 0.55)` becomes `Math.sqrt(x)`, `Math.pow(x, 0.35)` becomes `Math.sqrt(Math.sqrt(x))`, its weight skew
`Math.pow(r, 2.2)` becomes `r * r * (0.6 + 0.4 * r)`. Random numbers from `rng.ts`: `hashSeed(text) -> uint32` (FNV-1a) and
`makeRng(seed: number) -> () => number` (xorshift32 with `| 0` / `>>> 0`, returns `[0, 1)` as `(x >>> 0) / 4294967296`).
Display-only maths (fish length in cm, wave drawing) may use anything.

## Rules (shared/reel)

### config.ts
`STEPS_PER_SECOND = 30`; `MAX_FIGHT_STEPS = 30 * 90`; `POINTS = { trip: 2, newSpecies: 1 }`; `POINT_TRIPS_A_DAY = 8`;
`SPOTS` (ids `'wharf' | 'beach' | 'rocks' | 'harbour' | 'deep'`, each `{ id, name, needs: null | 'dinghy' | 'launch' |
'firstTrip', habitat: { shallows, reef, pier, bay, deep } }`: wharf `{pier:1, shallows:0.6}`, beach `{shallows:1, bay:0.4}`,
rocks `{reef:1, shallows:0.2}` (needs one finished trip), harbour `{bay:1, pier:0.2}` (dinghy), deep `{deep:1, bay:0.2}` (launch));
`TIMES` (`'morning' | 'day' | 'evening' | 'night'`, night needs the lantern) and an activity table
`ACTIVITY[pref][time]` with literal numbers from Tidewater's `activity()` at hours 6.5 / 12 / 18.5 / 22
(`day: [0.6, 1, 0.45, 0.25]`, `dawnDusk: [1, 0.4, 1, 0.3]`, `night: [0.3, 0.15, 0.85, 1]`, `any: [1, 0.8, 1, 0.8]`);
the fight numbers (band, snap seconds, slack seconds, catch distance, `GENTLE` changes: band `[0.15, 0.95]`, never snaps);
`FIRST_TRIP` (wharf, morning, casts 4, every bite a small fish).

### fish.ts (ported FishTable)
`FISH: Record<FishId, { name, reo?: string, kg: [min, max], price (coins per kg), fight 0..1, stamina (s), time: 'day' |
'dawnDusk' | 'night' | 'any', rarity 0..1, habitat: Partial<Record<Habitat, number>>, lw: [a, b] }>` for the 22 catches in the
plan (ids: `sprat, spotty, mullet, kahawai, snapper, gurnard, flounder, trevally, kingfish, bluecod, parore, moki, wrasse,
butterfish, johndory, tarakihi, hapuku, bluenose, conger, octopus, albacore, gumboot`). Sensible NZ sizes (kingfish 4 to 30,
hāpuku 5 to 40, snapper 0.4 to 8, gumboot fixed 1 kg, price 0, fight 0.05). `FISH_IDS`; `fishCoins(id, grams)` (integer, at
least 1 except the gumboot; trophy-size bonus as Tidewater); `fishLengthCm(id, grams)` (display); `sizeMedal(id, grams) ->
'bronze' | 'silver' | 'gold'` (silver ≥ 50% of the way up its range, gold ≥ 85%); `isGiant(id, grams)` (hāpuku or kingfish ≥ 85%).

### bites.ts (ported Bites)
`pickFish(spot, time, rng) -> FishId` (weighted like Tidewater: habitat match × rarity × activity); `rollGrams(id, rng)`
(integer grams, skewed small); `planTrip(seed: string, spot, time, casts, firstTrip) -> Bite[]` where
`Bite = { fish: FishId, grams: number, waitSteps: number, fightSeed: number }`, all from `makeRng(hashSeed(seed))`.
`waitSteps` (how long the float bobs before the bite, 2 to 6 s) is only for show. `chances(spot, time) -> {fish, share}[]`
(the fish finder's list, sorted).

### fight.ts (ported CatchMinigame)
`Gear stats` in, deterministic out:
- `newFight(bite, stats: { lineKg, reelSpeed, band: [lo, hi] }, opts: { gentle, safe }) -> FightState` (`safe`: the guided first
  fish can never snap or escape). Start distance 15 m. `power`, `staminaMax` as Tidewater with the sqrt swaps.
- `stepFight(s, reeling: boolean) -> 'fighting' | 'caught' | 'snapped' | 'escaped'` (one 1/30 s step; surges from
  `makeRng(bite.fightSeed)`). FightState exposes `tension` (0..1+, 1 = breaking point), `distance`, `stamina` (0..1),
  `surge` (0..1), `band`, `steps`, `state`, plus `events` of the last step (`'surge' | 'jump' | 'snap' | 'escape' | 'caught'`)
  for sounds and splashes.
- `encodeInputs(reels: boolean[]) -> string` (the steps where reeling changes, base 36, comma separated, starting "not
  reeling") and `decodeInputs(text) -> boolean[] | null` (null if malformed or longer than `MAX_FIGHT_STEPS`).
- `replayFight(bite, stats, opts, inputs: boolean[]) -> { outcome: 'caught' | 'snapped' | 'escaped' | 'unfinished', steps }`
  (steps past the end of the inputs count as "not reeling" until `MAX_FIGHT_STEPS`; past that: `'escaped'`).

### gear.ts (ported Gear)
`GEAR` items exactly as the plan's section 2 table: `line` (lineKg 5/10/20/40), `reel` (reelSpeed 1.1/1.6/2.2), `rod` (band
`[0.3, 0.85]`, `[0.25, 0.88]`, `[0.2, 0.92]`), `bait` (casts 6/8/10), `boat` (0 none, 1 dinghy, 2 launch), `lantern` (0/1),
`finder` (0/1), each with `levels: [{ cost, label }]`. `gearStats(g)`, `nextLevel(g, item)`, `priceOf(g, item)`.

### collection.ts
`Progress { coins, coinsTotal, fish (caught, all time), trips, log: Record<FishId, { n, bestG, medal }>, gear: { line, reel, rod,
bait, boat, lantern, finder }, night, gumboot, big, giant, golds, guideDone, ask?: { item, question, at }, pointTrips: { day, n },
lastSpot, lastTime }`. These JSON names are read by the database's counts: keep them. `emptyProgress()`, `readProgress(raw)`
(fills missing fields), `publicProgress(p)` (no `ask.question.answer`), `spotOpen(p, spot)`, `timeOpen(p, time)`,
`addTrip(p, results, today) -> { progress, newSpecies: FishId[], records: FishId[], coins, points }`, `buyItem / priceOf`,
`nextStep(p) -> string` (one sentence, one action: "Go fishing at the Wharf", "Buy the Dinghy for 250 coins to fish the
Harbour", "Fish at night with the lantern to find the conger eel").

### maths.ts, server.ts, memoryServices.ts (copy Falcon's)
`handleReel(services, player, body)`. Actions (`body.type`):
- `load` -> `{ enabled, maths, gentle, progress, today, nextStep, pointTripsLeft }`
- `start { spot, time }` -> `{ seed, spot, time, maths, gentle, stats, bites: Bite[] (fish shown only after a right answer is
  fine: send them all; the browser needs fish + grams + fightSeed to play the fight), questions: PublicQuestion[], firstTrip }`.
  Refuses a closed spot or time. One question per cast slot (`casts` from the bait box), kept server side (Falcon's
  `makeRunQuestions`).
- `answer { seed, slot, value, ms }` -> `{ correct, answer }`: marks once, records (`once = ${seed}:${slot}`).
- `finish { seed, fights: string[] }` (one encoded input string per cast slot, `''` when no fight) -> `{ valid, results:
  { slot, fish, grams, outcome: 'caught' | 'snapped' | 'escaped' | 'missed', coins }[], coins, newSpecies, records, points,
  progress }`. For each slot: a right answer (or maths off) → replay the fight; anything else → `'missed'`. Refuses a finish
  faster than the fights' real time allows (sum of steps / 30 s × 0.8 since `start`). Saves the trip, sells the bin (coins),
  points for the day's first `POINT_TRIPS_A_DAY` trips, calls `progressChanged`.
- `shop {ask: item}` / `{answer: value, ms}` exactly like Falcon (maths off: buys straight away).
- `guide` -> `{ progress }`.
`ReelServices`: `now, random, settings, load, maths, start, run, claim, finish, saveProgress, recordAnswers, awardPoints,
progressChanged` (Falcon's minus what reel doesn't need). Settings: `enabled` (`reel_enabled`), `maths`
(`reel_maths` through `parseMathsSwitch`), `gentle` (`reel_gentle`).

### bot.ts + tests
`botReel(state) -> boolean` (reel when tension is below the band's middle, ease off in a surge). Tests (≤ 8, `docs/TESTING.md`):
every fish at its spot with starting gear in gentle mode is caught by the bot; the guided first trip always catches; a
kingfish of 25 kg snaps 5 kg line under the bot; replay == live (same inputs, same outcome); encode/decode round trip;
the server: right answer hooks, wrong misses, finish twice counts once, too-fast finish refused, every ladder skill markable
(copy Falcon's).

## Database (one migration, `20261218035237_reel.sql`)

Copy `20261217151112_falcon.sql` (+ the falcon pulse migration if the trips need it) and change names: `reel_saves`,
`reel_trips` (seed, spot, time, questions jsonb, answers, results jsonb, coins int, fish int, started_at, finished_at),
functions `reel_load`, `reel_start`, `reel_run`, `reel_claim`, `reel_finish`, `reel_save_progress`; class settings columns
`reel_enabled boolean not null default true`, `reel_maths text not null default 'on'`, `reel_gentle boolean not null default
false`, `teacher_set_reel()`; `hub_games` row (switch, counts from `reel_saves.progress`: the plan's measures, rules, players,
last_played, keep_achievements true), measures and the 10 achievements (plan 4.5), two `trophy_types` (`reel-master`
"Master Angler", `reel-giant` "Giant Catch") with the trigger, `teacher_progress_other_games` block (copy the **newest** body:
fish log count). No unlimited/turns hooks (no daily limit). Revoke/grant block. Check every shared function body you copy is
the newest (`grep -l "function public.<name>" supabase/migrations/*.sql | tail -1`).

## Screens (src/games/reel)

**Full window from the first screen** (`.rb-window` covers the hub bar, paintings edge to edge, own ⌂ Hub and sound buttons:
`docs/game-guide/3-files-and-clashes.md` "Full window"). Canvas 2D for the fishing scene; drawn stand-in art (bright storybook
NZ bay: turquoise water with moving waves, golden sand, grey-brown rocks, wooden wharf, pōhutukawa, sky tinted by time of
day, stars at night), replaced by paintings when present (`art/paint/…` listed in `docs/reel-art/config.json`, optional like
Falcon's `art.ts`).

- **Dock** (home): the whole bay as one picture with the 5 spots as big tappable signs (locked ones say what opens them), a
  time picker (4 big buttons, night locked without the lantern), coins, "Fish log n/22", Tackle shed, Gus with the next-step
  line, ⌂ Hub + 🎵 + How to play.
- **Fishing**: side view filling the window: sky, the spot's shore in front, water from about 40% down, the rod from the
  bottom right, the line as a curve that bends more with tension, the float bobbing. Steps: **cast** (hold anywhere or Space:
  a power arc fills and empties; let go: swish, the float flies out, plop), **wait** (float bobs, small nibbles, 2 to 6 s),
  **bite** (float dives, "Bite!" → `QuestionModal` titled "Strike!"), **fight** (hold anywhere / Space / the big REEL button
  to reel: tension bar with the green band, line-out metres, fish stamina, the fish's shadow and splashes, rod bending, surge
  warning "Ease off!"), **catch card** (picture or silhouette stand-in, name + te reo, cm, kg, coins, New fish!/New record!,
  size medal). Casts left as small bait icons. After the last cast: Aunty Moana's fish stand.
- **Fish stand** (trip end): each fish slides onto the counter, coins count up (coins sound), new species, records,
  `<AchievementPop games={['reel']} …/>` and `<TrophyWonLine games={['reel']} …/>`, buttons "Fish again" / "Dock".
- **Tackle shed**: gear cards with level, price, Buy → question (QuestionModal) → bought; fish finder list when owned.
- **Fish log**: 22 cards, unseen ones as dark silhouettes with "?", seen ones with count, best size and medal.
- **How to play** (numbers from config), guided first go with **Gus** (`guide.ts`), first-time tips, pause when hidden,
  reduced motion respected, keys (Space to cast and reel).
- Sounds from `src/games/reel/sounds/*.mp3` (Tidewater CC0, credits in that folder; slice table in `sounds.ts`) through
  `sharedAudio()` (never `new AudioContext()`), `GameMusic` with `game-reel.mp3` if present. `voiceLines.ts` from `words.ts`
  (copy Falcon).
- Screen sizes: phone upright (390×844), iPad (1024×768 and 820×1180) and laptop (1366×768): nothing scrolls sideways.
