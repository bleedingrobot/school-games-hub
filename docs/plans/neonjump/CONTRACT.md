# Neon Jump: build contract (for the threads and helpers building it)

Read first: `docs/NEONJUMP-PLAN.md` (what the game is), `docs/game-guide/README.md` (rules + checklist), and the example
game **Toon Flap** (`shared/toonflap/`, `supabase/functions/toonflap/`, `src/games/toonflap/`, `preview/toonflap/`,
`supabase/migrations/*toonflap*.sql`, `src/data/toonflap.ts`, `src/pages/TeacherToonFlap.tsx`). Neon Jump copies Toon
Flap's shape almost file for file: a pure deterministic engine, a server module with a `Services` interface that both the
Deno function and an in-memory preview implement, way A maths, one new level a day, medals by time.

Id `neonjump`, name **Neon Jump**, robot hero **Bit Bot**, CSS prefix `.nj-`, card group `'easy-maths'`.

## Files and owners

| Area | Files | Owner |
|---|---|---|
| Rules | `shared/neonjump/` config.ts, levels.ts (ASCII maps), engine.ts, bot.ts, collection.ts (progress, opening, workshop), maths.ts, medals.ts, server.ts, memoryServices.ts, neonjump.test.ts; `scripts/neonjump-sim.mjs` | helper A |
| Server + DB | `supabase/functions/neonjump/` handler.ts, entry.ts, handler.test.ts; `supabase/migrations/<number>_neonjump.sql`; `supabase/tests/database/neonjump.test.sql`; `src/games/neonjump/backend.ts` | helper B |
| Screens | `src/games/neonjump/` (everything but backend.ts), `preview/neonjump/`, `vite.game-preview.config.ts` (PREVIEW=neonjump) | helper C |
| Shared one-liners, art tidy, voice clips, docs, merge | registry, FUNCTIONS, package.json, unlimited, pulse, news, etc. | main thread |

Never touch shared code from a helper (`shared/maths/`, `src/maths/`, `src/components/`, `src/styles.css`, other games).

## Engine (shared/neonjump)

- Fixed step 1/60 s. World units are **tiles** (1 tile = 1 unit). Level height 14 tiles. y grows **down** (row 0 at top).
- Input each step: a bitmask `LEFT=1, RIGHT=2, JUMP=4`. A run's inputs are kept as changes: `encodeInputs(masks: number[]) -> string`
  of `step:mask` pairs, `decodeInputs(text) -> number[] | null` (bounded by `MAX_RUN_STEPS`, 6 min).
- Feel: run speed ~7.5 tiles/s with quick accel, jump to ~4.1 tiles high (was 3.2; raised 1 Dec 2026 so kids clear 3-tile ledges easily; variable: releasing jump early cuts it), double jump
  from level 2 (`def.doubleJump`), wall jump from level 6 (`def.wallJump`), coyote time 6 steps, jump buffer 6 steps. All
  numbers in `config.ts`. Gentle mode: 0.8x speed for hazards/enemies/moving things and doubled coyote time.
- `newRun(course) -> RunState`, `stepRun(course, s, mask, ctx) -> StepEvent[]` where events include
  `'bump' | 'bit' | 'chip' | 'gear' | 'core' | 'stomp' | 'dock' | 'door' | 'boss-hit' | 'boss-down' | 'finish' | 'jump' | 'land' | 'double'`
  (each with any data the screens need for effects). `ctx` carries the boss answers known so far (see Bosses).
- **Bump** (hazard tile, enemy side touch, fall below the map, laser on, glitch wall): `bumps++`, +3 s, pixel break-up, respawn
  at the last station (or start). Picked items stay picked. Stomping an enemy from above pops it (+5 bits) and bounces.
- **Clock:** `t` counts steps not docked. Score seconds = (t + bumps*180 − stationsRight*180 − doorsRight*120) / 60, min 0.
- **Stations** `S`: touching one the first time docks: the robot stands still, the clock stops, event `dock` with the station's
  slot. It undocks on the first JUMP press after docking (the browser only lets the press through after the question is done).
  A station also becomes the respawn point.
- **Answer doors**: a door group is a column `D` across 2 or 3 lanes (stacked corridors with identical geometry, from the level
  def). The lane the robot is in when it crosses the door column is its pick; event `door` with slot and lane. Right lane = 2 s off
  (+10 bits shown as a burst). Wrong = nothing. Right lane per group comes from the seed (`rightLanes(course, seed)`, like
  toonflap `rightGaps`). Signs show ~3 s before the doors.
- **Bosses** (level 5 Glitch King, 3 hits; level 10 Mega Core, 5 hits in 3 phases): the arena is the last screen; the portal
  appears when the boss is beaten. The arena has a station pad `S` marked as boss pad: each dock there asks the next boss
  question (boss slots in order). `ctx.bossRight[i]` says whether the i-th boss answer was right: if right, the shield drops for
  6 s (`boss-down`) and a stomp on the core is a hit; if wrong the pad cools down 3 s. The boss moves and throws things in fixed
  deterministic patterns (no randomness except from the seed). The boss never ends the run; touching it is a bump.
  `replayRun(course, masks, bossRight)` needs the server's marks.
- Tiles/legend for `levels.ts` maps (one string per row, all rows the same length): `#` solid, `=` one-way platform,
  `^` spikes, `L` laser (on/off by `def.laser` period), `m` moving platform (range and speed from def), `<` `>` conveyor,
  `T` spring, `F` fan column (pushes up), `%` crumbling block, `v` falling block, `E` drone (patrols), `c` crawler,
  `o` bit, `C` chip (3 per level), `G` golden gear (1 per level), `*` power core (8 s shield), `S` station, `D` door column,
  `@` start, `P` portal, `B` boss spawn, `.` empty. Level 9 adds `dark` (render-only) and a `chaseWall` speed; level 10 uses all.
- Levels must be finishable: `bot.ts` plays each level (and gentle mode) through `replayRun` with every answer right and with
  every answer wrong; tests fail if any level can't be finished. Medal times: `scripts/neonjump-sim.mjs --write-medals` writes
  `medals.ts` from the bot's times (gold ≈ bot time + 15%, silver + 40%; bronze = finish). Lengths and counts per level are in
  the plan's level table.
- Levels must be kid-reachable too: `reach.ts` (`kidReach`) checks every item, floating `=` platform and the portal with
  ordinary jumps (rise 3 / 5 with double jump, gaps 5 / 7 empty tiles, springs, fans, wall climbs), and the tests fail on
  anything out of reach. The bot can do frame-perfect jumps, so passing the bot is not enough (level 4's gear ledge, 3 Dec 2026).
- Items: `bitsGot`, `chips: boolean[3]`, `gear: boolean`, `coresUsed`. The server counts them from the replay, never from the browser.

## Progress and opening (collection.ts)

- `Progress { levels: Record<id, { finishes, best, medal, chips: boolean[3], gear, bestBits }>, bits, gears, owned: string[],
  wearing: { visor, antenna, trail, shell }, stomps, clean, doorsRight, guideDone, firstFinishDay: Record<id, nzDate> }`.
- **One new level a day:** level n+1 opens on an NZ day after the day level n was first finished (`firstFinishDay`), or straight
  away when `unlimited` (teacher's Unlimited today). `levelOpen(p, n, today, unlimited)`, `opensTomorrow(p, today)`.
- Replays are free. Bits earned a day from replays capped at `BITS_A_DAY = 300` (first finishes always pay).
- Workshop items (looks only) with prices in bits/gears; Glitch Bot = all 30 chips; Gold Bot = all 10 golds.
- Points: `POINTS = { finish: 2, firstFinish: 5, newGold: 3 }`, point runs 10 a day (copy Toon Flap).
- `nextStep(p, today)`: one-sentence next action for the map.

## Server (shared/neonjump/server.ts, `handleNeonJump(services, player, body)`)

Actions (body.type): `load` (saved + settings + turns), `start` {level, gentle} -> seed, station questions (public), door signs
(parts, labels, slot), boss question count; `answer` {seed, slot, value, ms} -> {correct, answer} (stations and boss slots;
records the answer), `finish` {seed, inputs, doors: lane picks} -> replay with boss marks, score, medal, items, unlocks,
progress; `workshop` {buy | wear}. Services interface mirrors `ToonFlapServices`: `now, random, settings, load, maths,
runsToday, start, run, claim, finish, saveWorkshop, recordAnswers, awardPoints, progressChanged`. Settings: `enabled`,
`maths` (from `neonjump_maths` via `parseMathsSwitch`), `unlimited` (`isUnlimitedFor(unlimited_days,'neonjump')`).
Questions: `makeFocusPack`-based like toonflap `makeRunQuestions` (station + boss slots from the focus pack; door slots from
confidence builders that `fitsSign`). Door labels from `gapLabels`-style helper. Max boss slots: 8 (L5), 12 (L10).

## Database (one migration; number from `node scripts/migration-numbers.mjs`)

Copy the toonflap migrations: `neonjump_saves` (player, progress jsonb, version), `neonjump_runs` (seed, player, level, gentle,
maths, questions jsonb, labels jsonb, marks jsonb, open, started_at, finished: inputs, seconds, medal, bumps, stations_right,
doors_right, bits, chips, gear), RLS on, no pupil grants on runs/questions; functions `neonjump_load`, `neonjump_runs_today`,
`neonjump_start`, `neonjump_run`, `neonjump_claim`, `neonjump_finish` (also `add`s a `scored_games` row via `add_game_points`
in the server), `neonjump_save_workshop`; class settings columns `neonjump_enabled boolean default false`,
`neonjump_maths text default 'on'` (check in off/choose/on) through the same route Toon Flap's columns use, plus
`teacher_set_neonjump()`; `hub_games` row and achievements (plan section 5), `teacher_progress_other_games` block,
`unlimited` support (`teacher_set_unlimited_today` list), `pulse_plays` line only if needed (we write `scored_games`, so not).

## Screens (src/games/neonjump)

Full window (`.nj-window`, guide 3 "Full window"), Canvas 2D renderer with neon glow, 3-layer parallax (painting far, drawn
circuit towers mid, drawn cables near), code-drawn neon tiles and stand-in robot/enemies/items that the paintings replace when
present (`art/paint/...` as listed in `docs/neonjump-art/config.json`, loaded like Toon Flap's art and optional), particles,
shake, trails, boss intro, level-clear show, reduced motion respected (no shake/flash, fewer particles; never > 3 flashes/s).
Screens: Map (circuit trace, 10 chips, opens-tomorrow, next-step line, ⌂ Hub + sound), Play (HUD: time, bits, chips, gear;
QuestionModal at stations and boss pad; door signs with numbered doors), Results (medal slam, items count-up, next level),
Workshop, How to play (numbers from config), guided first go with **Pixel** the hologram helper (guide.ts), touch controls
(◀ ▶ left, jump right), "Turn me sideways" on upright phones. Keys: arrows/A-D, Space/W/Up to jump; QuestionModal 1-4 keys.
Music: `GameMusic` plays `game-neonjump.mp3` (and the boss track in boss arenas if simple to add). Voice: `voiceLines.ts`
from `words.ts`, Bella clips in `public/voice/neonjump/`.
