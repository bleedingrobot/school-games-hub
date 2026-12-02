# Prompt: Iron Thunder Stage 8 (Garage, Salvage Hunt, achievements, trophies, boards)

Paste everything below the line into a new Claude Code session opened in the Games Hub folder.

---

Build Stage 8 of **Iron Thunder** (game id `iron`, CSS prefix `.ir-`) for School Games Hub (GitHub bleedingrobot/school-games-hub): **the Garage shop, Salvage Hunt, achievements, trophies and the boards**. Solo racing has been live since 2 Dec 2026. Live races (Stage 6) and the arena games, solo and live (Stages 7 and 7b, PR #1129), went live on 3 Dec 2026 NZ. Use your own git worktree from `origin/main` and merge main at the start. Commit and push early.

**Read first**
- Project memory: MEMORY.md, then the iron-thunder memory.
- `docs/IRON-PLAN.md` in full. The Decisions section is settled, so don't re-ask it. Read section 6 (Salvage Hunt row), section 10 (big goal, progress bars, guide), section 11 (function `buy`, tables, the board), section 12 (coins and Garage prices) and the Stage 6/7/7b results.
- Code to build on: `shared/iron/` (`config.ts`, `race.ts`, `game.ts`, `arena.ts`), `supabase/functions/iron/handler.ts`, `src/games/iron/` (`IronGame.tsx`, `renderer.ts`, `teacher.ts`).
- The game guide's sections on achievements, trophies and boards, in docs/game-guide/.

**Maths stays as James chose it:** solo crates ask questions and pause the race. Live games use the pit crew before the race.

**To do**
1. **Garage:** paint jobs, decals, wheels, exhaust flames, horns, and cars to unlock, at section 12's prices.
   - The `buy` action is checked on the server.
   - What a pupil owns is saved on `iron_progress`.
   - Cars are drawn with the chosen look in the race and the menu.
   - Check with `scripts/iron-sim.mjs` that coins don't pile up unused.
2. **Salvage Hunt (solo):** find every gold bolt on the track before the timer runs out.
   - It is replayed on the server like the other modes.
   - Coins and points work like a race. It doesn't change the best race time.
3. **Achievements and trophies:** follow the hub's usual achievements/trophies pattern, including the Iron Crown for gold in all 4 cups.
4. **Boards:** best lap per track on 🎮 Game boards (own school, pupils only), plus a teacher `progressColumns` "cups won" if it is missing.
5. Fix the plan's Status line, which has a doubled sentence from Stage 7b.

**Tests:** the game's budget is 8 and 4 are used. Fold the Garage into test 5, as the plan says. The suite cap is 650: never raise it. The replay test's budget is 300 ms. Keep its neighbours in the same file light.

**Check:**
- Typecheck, tests and build.
- The preview at phone, iPad and laptop sizes.
- The migration number comes from `node scripts/migration-numbers.mjs`, kept above main's latest right before merging. RLS on, no pupil grants, and the database test extended.
- Open the PR and **merge when green (pre-approved)**, updating from main first. Then check the publish run.
- Paint any new art straight away (Remote Control on JamesGaming).
- Update the plan's Status line, add a "Stage 8 results" section, update project memory and add a What's new line.

Tell James in short plain words what's live.
