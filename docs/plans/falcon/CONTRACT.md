# Falcon Flight: build contract (for the thread and helpers building it)

Read first: `docs/FALCON-PLAN.md` (what the game is), `docs/game-guide/README.md` (rules + checklist), and the example game
**Neon Jump**, which Falcon Flight copies almost file for file: `shared/neonjump/`, `supabase/functions/neonjump/`,
`src/games/neonjump/`, `preview/neonjump/` (if present), `supabase/migrations/20261129144003_neonjump.sql`,
`docs/plans/neonjump/CONTRACT.md`. A pure deterministic engine, a server module with a `Services` interface that both the Deno
function and an in-memory preview implement, way A maths, one new wave a day.

Id `falcon`, name **Falcon Flight**, helper character **Kea** (the hangar mechanic, a kea parrot), enemy fleet **the Scrap
Swarm**, CSS prefix `.ff-`, card group `'easy-maths'`. Migration `supabase/migrations/20261217151112_falcon.sql`.

## Files and owners

| Area | Files | Owner |
|---|---|---|
| Rules | `shared/falcon/` config.ts, waves.ts, engine.ts, gear.ts, bot.ts, collection.ts, maths.ts, server.ts, memoryServices.ts, falcon.test.ts; `scripts/falcon-sim.mjs` | helper A |
| Server + DB | `supabase/functions/falcon/` handler.ts, entry.ts, handler.test.ts; the migration; `supabase/tests/database/falcon.test.sql`; `src/games/falcon/backend.ts` | helper B |
| Screens | `src/games/falcon/` (all but backend.ts), `preview` support (`vite.game-preview.config.ts` PREVIEW=falcon if the pattern needs a line) | helper C |
| Shared one-liners, docs, voice, merge | registry test, unlimited, Games switch list, SkillMap, package.json, privacy, news | main thread |

Never touch shared code from a helper (`shared/maths/`, `src/maths/`, `src/components/`, `src/styles.css`, `shared/kit/`,
`src/kit/`, `supabase/functions/_shared/`, other games). Never commit `supabase/functions/falcon/index.ts`.

## Determinism (critical)

The browser plays a flight live; the server replays the same inputs with `replayFlight` and must get the same result on
Safari/iPad and in Deno. So the engine uses only `+ - * /`, `Math.sqrt`, `Math.floor/round/ceil/abs/min/max/sign`, and
integer maths. **No `Math.sin/cos/tan/atan2/exp/log/pow`, no `Math.random`, no `Date`.** Angles come from a literal table
`DIRS` (64 unit vectors written as number literals in `config.ts`, index 0 = straight down, clockwise) or from normalising a
vector with `Math.sqrt`. Randomness, if any, comes from a seeded integer generator (a 32-bit xorshift written with `| 0` and
`>>> 0`) seeded from the wave, never from the run seed (the wave must be the same every time so pupils can learn it).

## Engine (shared/falcon)

- Fixed step 1/60 s. Field units: the playfield is `FIELD_W = 9` wide by `FIELD_H = 16` tall; x grows right, y grows **down**,
  (0,0) top-left. The camera scrolls the ground at `SCROLL_SPEED` units/s (world distance `scroll = t * SCROLL_SPEED`); the plane
  and everything airborne live in screen coordinates; ground things have a world y and are drawn at `y = scrollTop - worldY`
  style maths (whatever is cleanest: say it in the file header).
- **Input** per step: the plane's target point and the bomb button. Encoded as one integer
  `mask = qx | (qy << 8) | (bomb ? 1 << 16 : 0) | (touching ? 1 << 17 : 0)` where `qx = round(x * 8)` (0..72) and
  `qy = round(y * 8)` (0..128). `touching = 0` means "no target: keep still" (keys are turned into a moving target by the browser).
  The plane flies toward the target at most `PLANE_SPEED` units/s, clamped inside the field with a margin. Bomb fires on the
  step the bit turns on (edge), if a bomb is in stock. Inputs sent as changes: `encodeInputs(masks: number[]) -> string`
  (`step:mask` pairs in base 36, comma separated), `decodeInputs(text) -> number[] | null` (null if malformed or longer than
  `MAX_FLIGHT_STEPS` = 6 minutes or the text is over 400 KB).
- **Guns fire automatically** every step by the loadout's rates: twin guns (level 1 to 4), one special (spread / homing / laser,
  levels 1 to 3, or none), wingmates (0 to 2). Plus this flight's power-ups from crates (+1 gun level up to 5 for the rest of the
  flight). Numbers in `gear.ts` / `config.ts`.
- **Enemies** come from `waves.ts`: each wave is a list of spawns `{ at: seconds, kind, x, path, count?, gap? }` plus ground
  objects `{ worldY, kind, x }`. Kinds: `drone` (straight down), `zig` (zigzag), `diver` (dives at where the plane was when it
  spawned), `shooter` (stops, fires aimed shots), `tank` (ground, rolls slowly, fires aimed shots), `boat` (ground/water),
  `turret` (ground, fans of shots), `mine` (drifts, bursts into a ring of 8 when hit or after a time), `carrier` (big, slow,
  launches drones), `crate` (supply crate: harmless, drifts down, shot open). Each kind has hp, size, stars dropped, fire
  pattern, in config. Bosses: `crab` (wave 4), `moa` (wave 8), `king` (wave 12) with parts (each part has hp and its own
  pattern; the core is hittable once the guns are gone; the king has 3 phases). The scroll stops when the boss arrives.
- **Enemy shots** are round, speed from config (×`GENTLE_SHOT` = 0.7 in gentle mode), damage `SHOT_DAMAGE` (halved in gentle).
  Touching an enemy body costs `RAM_DAMAGE` and pops small enemies. After a hit the plane is safe for `HIT_SAFE_STEPS`.
- **Shield** starts at the loadout's max. At 0 the flight ends: outcome `'limped'`. On the pupil's very first flight
  (`ctx.firstFlight`) the shield never drops below 30 (the guided first go can't fail). Wave 1 has no enemy shots for 20 s.
- **Crates:** when a crate's hp reaches 0 the engine emits a `crate` event with `{ index, prize }` (index = crate order of
  opening, 0, 1, 2 …; prize from the wave's spawn: `'guns' | 'shield' | 'bomb'`). The prize is applied **on the same step** from
  `ctx.crateRight[index]`: `true` gives the prize, `false` gives `CRATE_CONSOLATION` stars, `undefined` means "not answered yet":
  the live browser must not step again until it has the answer (it pauses, asks, sets `crateRight[index]`, then calls
  `applyCrate(state, index, right)` and continues). Simplest shape: `stepFlight` returns events and leaves the crate pending in
  `state.pendingCrate`; `resolveCrate(course, state, right)` applies it; `replayFlight` calls `resolveCrate` right away with the
  server's marks. With maths off every crate counts as right. Crates beyond the kept question slots count as right too.
- **Bombs:** clear all enemy shots, deal `BOMB_DAMAGE` to everything on screen, white flash. Stock from the loadout plus
  crates; `bombsUsed` counted.
- **Stars:** each popped enemy drops its stars, collected automatically (they fly to the plane; the count is added when
  popped, the flying is only drawing). `starsGot` counts them, plus crate consolation stars.
- **Clear:** the scroll reaches the wave's `length` and (boss waves) the boss is beaten, then a 2 s fly-off: outcome `'cleared'`.
- **Score / medal:** `popped` and `poppable` (every enemy that appeared, not crates, not boss parts) → `popRate`. Medal: bronze
  for cleared, silver if `popRate >= 0.6`, gold if `popRate >= 0.85` and shield at the end ≥ half of max and not gentle mode.
  Limped home: no medal.
- Exports (keep stable): `buildCourse(waveDef, gentle) -> Course`, `newFlight(course, loadout, opts) -> FlightState`,
  `stepFlight(course, s, mask, ctx) -> FlightEvent[]`, `resolveCrate(course, s, right)`, `replayFlight(course, loadout,
  masks, crateRight, opts) -> { valid, state, steps }`, `medalFor(state, course) -> Medal | null`, `encodeInputs`,
  `decodeInputs`, `stateKey(s)`, and drawing helpers the screens need (enemy positions, shots, boss parts, scroll). Event
  types include `'shot' | 'hit' | 'pop' | 'star' | 'crate' | 'bomb' | 'plane-hit' | 'boss-in' | 'boss-part' | 'boss-down' |
  'clear' | 'limp'`, each with the data the screens need for effects (x, y, kind, amount).
- **Bot** (`bot.ts`): a greedy dodger that steers to stay under enemies while avoiding shots (look-ahead of a few steps). Tests
  fail unless every wave is **cleared** by the bot with the **starting loadout** in gentle mode and with a mid loadout
  (guns 3, spread 2, shield 2) in normal mode, with every crate right and with every crate wrong. Keep waves fair for 9-year-olds:
  the bot should clear wave 1 to 3 with the starting loadout in normal mode too.
- `scripts/falcon-sim.mjs` (optional, copy neonjump-sim): flies the bot through all waves and prints stars, pop rate, shield.

## Gear and hangar (gear.ts, collection.ts)

- `Loadout { guns: 1..4, special: 'spread'|'homing'|'laser'|null, specialLevel: 0..3, shield: 1..4, bombs: 0..3, wingmates: 0..2 }`.
- Items and prices exactly as the plan's section 3 table (`GEAR` list with id, name, slot, levels and price per level). Owned
  specials are kept per weapon (`owned: { spread: 0..3, homing: 0..3, laser: 0..3 }`), one fitted at a time; fitting is free.
  Selling gives `floor(price / 2)` for the top level of that item. Bombs are bought one at a time (max 3 in stock) and used up.
- `Progress { waves: Record<"1".."12", { clears, best: popRate, medal, bestStars }>, stars (to spend), starsTotal, popped,
  crates, bombsUsed, flawless, guideDone, firstClearDay: Record<id, nzDate>, gear: { guns, shield, wingmates, owned, fitted,
  bombs }, starsBanked: { day, n } }`. These JSON names are read by the database's achievement counts: keep them.
- **One new wave a day** (copy Neon Jump `levelOpen` / `opensTomorrow` exactly, with `turnsToday` for double days).
- Stars from replays capped at `STARS_A_DAY = 600` a day (first clears always pay in full).
- Points: `POINTS = { finish: 2, firstClear: 5, newGold: 3 }`, `POINT_RUNS_A_DAY = 10`, `RUNS_A_DAY = 10` (copy Neon Jump).
- `nextStep(p, today, unlimited?)`: one sentence, one action ("Buy Twin guns level 2 for 150 stars", "Fly wave 3: Harbour Run",
  "Gold on Beach Patrol needs 85% of the Swarm popped").

## Server (shared/falcon/server.ts, `handleFalcon(services, player, body)`)

Actions (`body.type`):
- `load` -> `{ enabled, maths, unlimited, double?, progress, today, opensTomorrow, nextStep, pointRunsLeft, goesLeft, starsLeftToday }`
- `start {wave, gentle}` -> `{ seed, wave, gentle, maths, loadout, crates: PublicQuestion[], firstFlight }`: a fresh seed,
  the loadout from the saved gear (kept with the run), one question per crate slot (`maxCrates(course)`) from the focus pack
  (copy Neon Jump `makeRunQuestions`: `makeSpacePack` + `pickSpaceQuestion`, every one markable), kept server side.
- `answer {seed, slot, value, ms}` -> `{ correct, answer, again? }`: marks a crate slot once, records it
  (`recordAnswers(player, `${seed}:${slot}`, …)`).
- `finish {seed, inputs}` -> `{ valid, outcome, medal, stars, starsBanked, popped, poppable, crates: boolean[], shieldLeft,
  bombsUsed, unlocks, progress }`: replays with the kept marks (unanswered crate slots count as wrong), must not be faster than
  real time allows, saves with the new progress (stars capped for replays), gives points for the day's first point runs (only
  for `cleared`; a limp home is saved as a go with no points), calls `progressChanged`.
- `shop`:
  - `{ask: itemId}` -> a question for that purchase (maths on and the item affordable): `{ ask: PublicQuestion, item }`. Kept
    in the save (`progress.ask = { item, question, at }`), replacing any older ask. With maths off, buys straight away.
  - `{answer: value, ms}` -> `{ correct, answer, progress }`: right buys the asked item (price checked again), wrong just
    clears the ask. Records the answer (`once = ask.at + item`).
  - `{sell: itemId}`, `{fit: special}` -> `{ progress }`.
- `guide` -> `{ progress }` (guideDone = true).

`FalconServices` mirrors `NeonJumpServices`: `now, random, settings, load, maths, runsToday, start, run, claim, finish, saveProgress,
recordAnswers, awardPoints, progressChanged`. Settings: `enabled`, `maths` (from `falcon_maths` via `parseMathsSwitch`),
`gentle` (class "gentle for all"), `unlimited`, `double` (through `turnDay(row, 'falcon')`). `memoryServices.ts` keeps it all in a
plain object for the preview and tests (copy Neon Jump's).

## Database (one migration, `20261217151112_falcon.sql`)

Copy `20261129144003_neonjump.sql` and change names: `falcon_saves`, `falcon_runs` (plus `loadout jsonb`, `outcome text`,
`popped int`, `poppable int`, `stars int`, `crates_right int`, `shield_left int`), functions `falcon_load`, `falcon_runs_today`,
`falcon_start`, `falcon_run`, `falcon_claim`, `falcon_finish`, `falcon_save_progress`, `my_falcon()` if Neon Jump has the
equivalent; class settings columns `falcon_enabled boolean not null default true`, `falcon_maths text not null default 'on'`,
`falcon_gentle boolean not null default false`, `teacher_set_falcon()`; `hub_games` row (switch, counts, rules, players,
last_played, keep_achievements true), measures and the 12 achievements (plan 5), two `trophy_types` (`falcon-flight`, `golden-falcon`)
with the trigger, `teacher_progress_other_games` block (copy the **newest** body), `unlimited` support
(`teacher_set_unlimited_today` newest body + `'falcon'`), revoke/grant block. Check every shared function body you copy is the
newest (`grep -l "function public.<name>" supabase/migrations/*.sql | tail -1`).

## Screens (src/games/falcon)

Full window (`.ff-window`), Canvas 2D renderer: drawn stand-in art (bright storybook islands from above: sea, sand, bush,
mountains; a cute orange falcon plane; purple round Swarm robots with visors; yellow crates), replaced by paintings when present
(`art/paint/…` listed in `docs/falcon-art/config.json`, optional like Neon Jump's). Playfield 9:16 centred; on wide screens side
panels with shield bar, stars, bombs, weapon. Screens: Map (flight path with 12 waves over 3 sectors, opens-tomorrow, next-step line,
⌂ Hub + sound), Hangar (gear cards, prices, Buy → QuestionModal → bought; Sell; Fit; Take off), Play (HUD, pause, crate →
QuestionModal, boss title card, bomb button), Results (medal, stars count-up, popped %, crates, Next wave / Hangar / Map), How to
play (numbers from config), guided first go with **Kea** (`guide.ts`), first-time tips, touch drag (offset so the plane sits
above the finger), mouse, keys (arrows/WASD, B or Shift bomb, P/Esc pause). Pause when hidden. Reduced motion respected.
`GameMusic` with `game-falcon.mp3` if present. `voiceLines.ts` from `words.ts` (copy Neon Jump).
