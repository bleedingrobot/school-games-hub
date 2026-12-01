# Prompt: Iron Thunder Stage 3 (crates, weapons, maths and the server)

Paste everything below the line into a new Claude Code session opened in the Games Hub folder.

---

Build Stage 3 of **Iron Thunder** (game id `iron`, CSS prefix `.ir-`) for School Games Hub (GitHub bleedingrobot/school-games-hub): **weapon crates with maths, the 10 weapons and their odds tables, the migration and the `iron` server function**, still **switched off** (`src/games/iron/switch.ts` stays OFF until Stage 5). Use your own worktree from `origin/main` and merge main at the start.

**Read first**
- `docs/IRON-PLAN.md` in full: Decisions (settled by James, don't re-ask), sections 2 to 4, 6, 10 to 12, and "Stage 2 results" at the end.
- `docs/game-guide/README.md`, then **4-maths.md** (way A), 5-server-and-saving.md, 7-testing.md and 8-going-live.md.
- What you build on: `shared/iron/` (`physics.ts` with `step` and `spinOut`, `race.ts`, `replay.ts` with `replayRace`, `bot.ts`, `inputs.ts`), `src/games/iron/` (`IronGame.tsx`, `renderer.ts`), `preview/iron/main.tsx`.
- Patterns: Circuit Racer's server and preview (`supabase/functions/circuit/handler.ts`, `shared/circuit/memoryServices.ts`, `src/games/circuit/pretend.ts`, `liveBackend.ts`); Marble Rush for questions in a race with a server replay; Goblin Storm (`shared/goblinstorm/server.ts`) for `makeRunQuestions` / `publicQuestion` / `markQuestion`; `shared/archery/server.test.ts` for the every-LADDER-skill test.

**What James already decided (don't re-ask)**
- Name Iron Thunder; **8 finished solo races a day**, then "All done for today. See you tomorrow!" (Unlimited today and Reset my turns lift it); his 9 cars; big goal gold in all 4 cups.
- Maths is the weapon crate (way A): a crate opens `QuestionModal` while **the car steers itself on the racing line** (the bot driver, throttle unchanged, recorded in the input log like any other input). Right = a weapon from the odds table (solo: a quick right answer = the triple version); wrong = one Oil Slick and the right answer with its reason. Nitro cans need no maths. Maths results are never shown to classmates.
- **Live races (Stage 6) run on Cloudflare** in the classlive-edge Worker, not Supabase Realtime (James, 2 Dec 2026). Nothing in this stage touches Realtime.

**Stage 3: what to build**
1. **Crates on the track:** `TrackDef.crates` (rows across the road), back after 2 s, a `crate` event, all in the physics so the server's replay knows who took which crate.
2. **The 10 weapons** in `shared/iron/items.ts` (plan section 3): Oil Slick (drop it, or 10 s armour), Homing Missile, Wrecking Ball, Turbo Charge, Tow Hook, Scrambler, Crusher, Hunter Drone, EMP Pulse, Falling Girder. Odds tables per race size by place (the leader never gets Turbo or Hunter Drone; no missiles or drones in the first 15 s; arena odds), rolled from the race seed and the crate number. Hits use `spinOut` and the slow-downs; your own dropped item can't hit you for 1 s. Space fires. Each weapon gets its own flashy look in the renderer (trails, explosions, the falling girder's shadow, the drone).
3. **A question that never stops the race:** at a crate the modal opens, the bot driver drives (recorded as normal inputs), the game's keys pause; a weapon roulette spins for 1 s while the answer is marked. No answer marked within 1.5 s: a plain roll, queued, marked at the finish (at most 3 a race).
4. **Migration** (take the number from `node scripts/migration-numbers.mjs`: the plan's `20261201220900` is stale): `iron_progress`, `iron_races` (unique seed), `iron_questions` (server only), `iron_answers`, `app_settings.iron_enabled`, `teacher_set_iron`, the `hub_games` row (`switch_column`, `counts_fn`, `rules_fn`, `turns_reset_fn = iron_reset_turns`), `iron` in `UNLIMITED_GAMES` and `teacher_set_unlimited_today()`, a line in `GAME_SWITCH_COLUMNS`. RLS on; pupils read through `my_iron()`. Add `supabase/tests/database/iron.test.sql`.
5. **Function `iron`:** `load`; `start` (20 questions from `space_maths_context` + `makeFocusPack`, stored; only `publicQuestion()`s sent; the 8-a-day count through `settings_of` and `unlimited_today`); `answer` (claim once with `iron_claim_answer`, `recordMathsAnswers(…, 'iron')`, `once` = `seed:slot`; reply with the weapon or the oil slick); `finish` (replay the whole race with `replayRace`; places, time, coins 10 + 8/5/3; points 2 a race and 4 for a podium through `add_game_points`). Check `iron_enabled` on every call.
6. **Hub:** take `'iron'` out of `NO_MATHS` in `src/games/registry.test.ts` (Stage 2 put it there only because it had no questions yet); register the game in `src/games/registry.ts` (`group: 'complex-maths'`, `teacherSwitch`, `on: ironOn`), `src/data/iron.ts`, `teacher.ts` with an about line; `Iron Thunder` in `LADDER_GAMES`. Screens: "5 races left today" and the All done screen.
7. **Preview:** the real handler on a pretend database (copy Circuit's `pretend.ts` / `memoryServices.ts`), a fake focus, `?races=7` and `?unlimited=1`; keep `?auto=1`.

**Tests** (the game's budget is 8; 1 used): add test 3 (weapons and odds tables), test 4 (every LADDER skill through the server's marking) and test 5 (handler: right, wrong, sent twice, another pupil's seed, the 9th race refused). The whole suite is capped at 650 and is full: fold or merge weaker tests to make room (`npx vitest run scripts/test-budget`); never raise the cap.

**Check** the six "Runs well" sums (section 9) and put the real numbers in the PR; check phone, iPad and laptop sizes; then typecheck, test, build the preview with its config (on Windows the full build fails only on Glyph's Art.ts/art.ts), open the PR and **merge when green (pre-approved)**. After the merge: check the publish run, the function's 401 from outside, and that the new tables refuse pupils. Update the plan's Status line, project memory, and write the Stage 4 prompt (computer car levels and rubber-banding, Grand Prix, Time Trial, Eliminator, Chief's guided first go) in `docs/prompts/iron-s4.md`.
