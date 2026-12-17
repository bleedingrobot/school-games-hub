# Bolt Brawlers: build contract (for the thread and helpers building it)

Read first: `docs/BRAWL-PLAN.md` (what the game is), `docs/game-guide/README.md` (rules + checklist), and the example game
**Falcon Flight**, which Bolt Brawlers copies almost file for file: `docs/FALCON-PLAN.md`, `docs/plans/falcon/CONTRACT.md`,
`shared/falcon/`, `supabase/functions/falcon/`, `src/games/falcon/`, `supabase/migrations/20261217151112_falcon.sql`.
A pure deterministic engine, a server module with a `Services` interface that both the Deno function and an in-memory preview
implement, way A maths, one new rival a day.

The fight engine is **ported from neon-fist** (MIT). Its source is unpacked at `/tmp/neon-fist-src/` (`public/index.html` has
the engine: `InputBuffer`, `Fighter`, `Projectiles`, `updateFlow`, `cpuMask`, `resolveCombat`, `simulate`; `public/data/*.json`
has frame data, physics, rules; `docs/ENGINEERING.md` explains it). Keep the credit header at the top of every ported file:
`// Adapted from neon-fist (https://github.com/developerrutu/neon-fist), MIT licence © 2026 Rutu (developerrutu). See NEON-FIST-LICENSE.txt.`

Id `brawl`, name **Bolt Brawlers**, helper character **Sprocket Sue** (garage mechanic robot), currency **bolts**, CSS prefix
`.bb-`, card group `'easy-maths'`. Migration `supabase/migrations/20261218001930_brawl.sql`.

## Files and owners

| Area | Files | Owner |
|---|---|---|
| Rules | `shared/brawl/` config.ts, moves.ts (frame data from fighter.neon.json as TS literals), rivals.ts, engine.ts, cpu.ts, bot.ts, garage.ts, collection.ts, maths.ts, server.ts, memoryServices.ts, brawl.test.ts | helper A |
| Server + DB | `supabase/functions/brawl/` handler.ts, entry.ts, handler.test.ts; the migration; `supabase/tests/database/brawl.test.sql`; `src/games/brawl/backend.ts`, `serverBackend.ts` | helper B |
| Screens | `src/games/brawl/` (all but backend.ts / serverBackend.ts) | helper C |
| Shared one-liners, docs, voice, merge | registry test, unlimited, games switch list, SkillMap, package.json, privacy, news | main thread |

Never touch shared code from a helper (`shared/maths/`, `src/maths/`, `src/components/`, `src/styles.css`, `shared/kit/`,
`src/kit/`, `supabase/functions/_shared/`, other games). Never commit `supabase/functions/brawl/index.ts`.

## Determinism (critical)

The browser plays a fight live; the server replays the same inputs with `replayFight` and must get the same result on
Safari/iPad and in Deno. The engine uses only `+ - * /`, `Math.sqrt`, `Math.floor/round/ceil/abs/min/max/sign`. **No
`Math.sin/cos/tan/atan2/exp/log/pow`, no `Math.random`, no `Date`, no iteration over object keys whose order could differ.**
Randomness (the computer rival) comes from a seeded 32-bit xorshift (`| 0`, `>>> 0`) carried **in the state**, seeded from the
fight seed (an integer the server makes). All state is a plain JSON-able object (no classes holding hidden state), so
`stateKey(s)` can hash it. Particles, camera zoom, screen shake, sounds are **drawing only** (screens), never in the state.

## Engine (shared/brawl/engine.ts)

- Fixed step 1/60 s. Stage units as neon-fist (floor y, stage width; keep its numbers). Two fighters: index 0 = the pupil,
  index 1 = the rival (driven by `cpu.ts` inside `stepFight`, from the state's rng).
- **Input mask** per step (pupil only): bits `LEFT 1, RIGHT 2, UP 4, DOWN 8, PUNCH 16, KICK 32, BLOCK 64, SPECIAL 128,
  SUPER 256` (absolute directions). `encodeInputs(masks: number[]) -> string` (`step:mask` changes in base 36, comma
  separated), `decodeInputs(text) -> number[] | null` (null if malformed, longer than `MAX_FIGHT_STEPS` (6 min) or over 200 KB).
- **No motion inputs:** SPECIAL alone = Spark Ball (neon-fist fireball), UP+SPECIAL = Rocket Uppercut (uppercut), DOWN+SPECIAL
  = Spin Kick (spinKick), each only if owned in the loadout (else plain Spark Ball). Keep neon-fist's cancels (normal into
  special), damage scaling, hit stop, guard rules (high/low/overhead), juggle gravity, input buffer, KO, rounds, timer.
- Rounds: `ROUND_SECONDS = 60`, best of 3 (`WINS_NEEDED = 2`, up to 3 rounds; a timed-out round goes to more power left (as a %), an exact
  tie gives nobody the round; after 3 rounds the one with more round wins takes the match, a tie goes to the rival).
- **Loadout** changes the pupil: `maxHp` (armour), damage multiplier (core), meter gain multiplier (charger), owned specials.
  Rival stats from `rivals.ts`: hp, damage mult, speed mult, cpu style numbers, whether it uses Super.
- **Gentle mode:** rival damage × `GENTLE_DAMAGE = 0.6`, cpu reaction slower / blocks less (numbers in config).
- **First fight** (`opts.firstFight`): pupil hp never drops below 20; rival 1 is very easy anyway.
- **Super:** meter (0..100) fills on hits dealt and taken (neon-fist meter, × charger). When the pupil presses SUPER (edge) with
  a full meter, in the fight phase, not mid-move/stun: the engine sets `s.pendingSuper = { index }` (index = 0,1,2… order of
  Super asks this fight) and emits a `super-ask` event; `stepFight` must **not** be called again until `resolveSuper(s, right)`.
  `right` true: the pupil does the Super move (a big unblockable rush, `SUPER_DAMAGE = 30` × core, flashy events
  `super-go`/`super-hit`), meter to 0. `right` false: meter to 50, event `super-miss`. With maths off every Super counts as right.
  Asks beyond the kept question slots (`SUPER_SLOTS = 6`) count as right. Rivals with `usesSuper` do a Super when their meter
  is full (no question), at most `superPerFight` times.
- Outcome: `'won' | 'lost'`; `finished` when the match ends. Stats in the state: `roundsWon`, `roundsLost`, `hitsLanded`,
  `bestCombo`, `supersLanded`, `flawlessRounds`, `hpLeftPct` (of the final round), `boltsGot` (= `BOLTS.hit` per hit landed +
  `BOLTS.win` + `BOLTS.round` per round won + `BOLTS.super` per Super landed; scaled by rival tier in config).
- Medal: bronze for a win, silver for 2-0, gold for 2-0 with `hpLeftPct >= 50` and not gentle. Lost: none.
- Exports (keep stable): `newFight(rivalNo, loadout, opts{gentle, maths, firstFight, seed}) -> FightState`,
  `stepFight(s, mask) -> FightEvent[]`, `resolveSuper(s, right)`, `replayFight(rivalNo, loadout, masks, superRight: boolean[],
  opts) -> { valid, state, steps }`, `medalFor(s) -> Medal | null`, `encodeInputs`, `decodeInputs`, `stateKey(s)`, plus what
  screens need to draw: each fighter's x, y, face, anim name + frame, hp, maxHp, meter, current move key and move frame, state
  (idle/walk/jump/crouch/block/hit/ko/…), hitbox/hurtboxes (debug), projectiles, phase ('intro'|'fight'|'ko'|'roundEnd'|
  'matchEnd'), round, timer, hitstop. Events: `'hit' | 'block' | 'whiff' | 'special' | 'projectile' | 'ko' | 'round-start' |
  'round-end' | 'super-ask' | 'super-go' | 'super-hit' | 'super-miss' | 'rival-super' | 'match-end' | 'jump' | 'land'`, each
  with x, y, damage, combo, who.
- **Bot** (`bot.ts`): a simple player that walks in, punches, blocks when the rival attacks, and presses SUPER when full.
  Tests fail unless the bot **wins** against every rival in gentle mode with the starting loadout, and against rivals 1 to 4 in
  normal mode with the starting loadout, and against all 12 in normal mode with a full loadout — with every Super right and
  with every Super wrong. Keep rivals 1 to 3 easy for 8-year-olds.
- `stepFight` must be fast: the server replays up to 6 minutes (21,600 steps) in a few ms.

## Garage (garage.ts, collection.ts)

- `Loadout { armour: 1..4, core: 1..3, charger: 1..3, specials: { uppercut: boolean, spin: boolean }, paint: string, top: string|null }`.
- Parts and prices exactly as the plan's section 3 (`PARTS` list with id, name, kind, levels and price per level). Selling gives
  `floor(price / 2)` of the top level owned (free levels sell for 0; Spark Ball can't be sold). Paints and tops are owned lists;
  fitting a paint/top is free.
- `Progress { rivals: Record<"1".."12", { wins, losses, medal, bestHp, firstWinDay }>, bolts (to spend), boltsTotal, wins,
  supersLanded, flawless, bestCombo, champions, guideDone, gear: { armour, core, charger, uppercut, spin, paints: string[],
  tops: string[], paint, top }, boltsBanked: { day, n }, ask? }`. The database's achievement counts read these JSON names:
  keep them.
- **One new rival a day** (copy Falcon's `waveOpen` / `opensTomorrow` exactly, with `turnsToday` for double days).
- Bolts from rematches capped at `BOLTS_A_DAY = 500` a day (first wins always pay in full).
- Points: `POINTS = { finish: 2, firstWin: 5, newGold: 3 }`, `POINT_RUNS_A_DAY = 10`, `RUNS_A_DAY` as Falcon.
- `nextStep(p, today, unlimited?)`: one sentence, one action ("Fight rival 3: Sprocket", "Buy Rocket Uppercut for 250 bolts",
  "Gold on Clank needs a 2-0 win with half your power left").

## Server (shared/brawl/server.ts, `handleBrawl(services, player, body)`)

Same shape as Falcon's `handleFalcon` (read it and copy): `load`, `start {rival, gentle}` -> `{ seed, rival, gentle, maths,
loadout, supers: PublicQuestion[] (SUPER_SLOTS), firstFight }`, `answer {seed, slot, value, ms}` -> `{ correct, answer }`,
`finish {seed, inputs}` -> `{ valid, outcome, medal, bolts, boltsBanked, roundsWon, roundsLost, hitsLanded, bestCombo,
supersLanded, supers: boolean[], unlocks, progress }`, `shop {ask:partId}|{answer, ms}|{sell:partId}|{fit:{paint?|top?}}`,
`guide`. `BrawlServices` mirrors `FalconServices`. Settings: `enabled`, `maths` (`brawl_maths` via `parseMathsSwitch`),
`gentle` (class), `unlimited`, `double` (`turnDay(row, 'brawl')`). `memoryServices.ts` as Falcon's.

## Database (one migration, `20261218001930_brawl.sql`)

Copy `20261217151112_falcon.sql` (and the later falcon migrations for anything newer: `ls supabase/migrations | grep falcon`)
and change names: `brawl_saves`, `brawl_runs` (`loadout jsonb`, `outcome text`, `rounds_won int`, `rounds_lost int`, `hits int`,
`bolts int`, `supers_right int`, `hp_left int`), functions `brawl_*` as Falcon's; class settings columns `brawl_enabled boolean
not null default true`, `brawl_maths text not null default 'on'`, `brawl_gentle boolean not null default false`,
`teacher_set_brawl()`; `hub_games` row, measures and the 10 achievements (plan 5), two `trophy_types` (`bolt-brawlers-belt`,
`golden-gloves`) with the trigger, `teacher_progress_other_games` block (copy the **newest** body), unlimited support (newest
`teacher_set_unlimited_today` body + `'brawl'`), `century_turns_games()` if Falcon re-made it (newest body + brawl), pulse if
needed, revoke/grant block. Check every shared function body you copy is the newest
(`grep -l "function public.<name>" supabase/migrations/*.sql | tail -1`) — other threads tonight may have added newer ones.

## Screens (src/games/brawl)

Full window (`.bb-window`), Canvas 2D renderer. **Drawn stand-in art** in code: chunky cartoon toy robots (boxy body, round
head with a visor, big gloves, antenna; pupil robot in its paint colour, each rival its own colour/shape from `rivals.ts`),
neon arena backdrops per league (Rookie Yard: scrapyard at sunset; Neon City: rooftop at night with signs; Sky Tower: arena
above the clouds), replaced by paintings when present (`art/paint/…` listed in `docs/brawl-art/config.json`, optional like
Falcon's). Screens: Ladder (tower of 12 rivals over 3 leagues, opens-tomorrow, next-step line, ⌂ Hub + sound, Garage button),
Garage (robot preview, parts cards, prices, Buy → QuestionModal → bought; Sell; paint/top pickers; Fight!), Versus intro,
Fight (stage 16:9 filling the window, HUD: power bars, Super bar, timer, round dots; touch pad: left D-pad, right Punch/Kick/
Block/Special + big SUPER; keys per plan 6; pause; Super → QuestionModal with the fight paused), Results (medal, bolts
count-up, stats, Next rival / Garage / Ladder / Try again), How to play (numbers from config), guided first fight with
**Sprocket Sue** (`guide.ts`), first-time tips, pause when hidden, reduced motion. `GameMusic` with `game-brawl.mp3` if present.
`voiceLines.ts` from `words.ts` (copy Falcon's). Web Audio sounds via `sharedAudio()` (copy falcon `sfx.ts` style; neon-fist's
synth sounds are a good source: punches, kicks, KO).
