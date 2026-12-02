# Prompt: Iron Thunder Stage 7 (arena modes: Demolition Derby, Free-for-all, Flag Raid)

Paste everything below the line into a new Claude Code session opened in the Games Hub folder.

---

Build Stage 7 of **Iron Thunder** (game id `iron`, CSS prefix `.ir-`) for School Games Hub (GitHub bleedingrobot/school-games-hub): **the arena modes, Demolition Derby, Free-for-all and Flag Raid, solo against computer cars and live with friends**. Solo has been live since 2 Dec 2026 (Stage 5); live races since Stage 6 (Cloudflare room `IronRace`, maths in the pit crew before the race). Use your own git worktree from `origin/main` and merge main at the start; commit and push early.

**Read first**
- Project memory (MEMORY.md, then the iron-thunder memory).
- `docs/IRON-PLAN.md` in full: Decisions (settled, don't re-ask), section 6 (Modes), **section 8 (Live races: the pit crew, own crates, soft pushes, the finish check, the known limit)**, section 9 and "Stage 2 to 6 results".
- What you build on: `shared/iron/` (`physics.ts`, `race.ts`, `items.ts`, `bot.ts`, `live.ts`, `room.ts`), `supabase/functions/iron/handler.ts`, `src/games/iron/` (`IronGame.tsx`, `LiveLobby.tsx`, `liveSession.ts`, `liveLink.ts`, `renderer.ts`).

**Maths stays as James chose it (2 Dec 2026):** solo arena games ask crate questions and **pause while you answer**; live arena games use the **pit crew before the game** (5 questions in the waiting room, crates hand out the loads, no questions mid-game). Don't add questions during a live game.

**To do (plan section 6)**
1. **Arenas:** one arena shape per track theme (or one shared bowl to start), built in code like the tracks, with crates and nitro cans; computer cars that hunt (no racing line), in `bot.ts`.
2. **Demolition Derby:** 3 lives; a car "breaks" after enough damage (hits, big crashes), respawns after 2 s; last car running wins; ranked by lives then survival time.
3. **Free-for-all:** 3 minutes, +1 a hit, −1 for hitting yourself; most points wins.
4. **Flag Raid:** 2 teams (live: racers split as evenly as possible, computer cars fill), carry their flag within 2 m of your base while yours is home.
5. **Live:** the waiting room gets a mode picker for the host; the room and `LiveSession` carry the mode; each racer's finish is replayed alone as now, so the server can only check that racer's own score from hits it recorded: write down what it can't check (as section 8's known limit does) rather than inventing a check.
6. **Server:** `start`/`finish` for solo arena modes and `live-finish` for live ones; coins and points like races (one of the 8 a day for solo, the live 8 for live). Anything new in the database in a migration (number from `node scripts/migration-numbers.mjs`), RLS on, no pupil grants, and the database test (`supabase/tests/database/iron.test.sql`) extended.

**Tests** (the game's budget is 8; 4 used): test 8 (each arena mode's scoring and an exact replay, folded into one test if you can). The whole suite is capped at 650: fold or merge weaker tests to make room (`npx vitest run --project logic scripts/test-budget.test.ts`); never raise the cap.

**Check** the replay time (budget 300 ms) and download sizes; two browser tabs playing each arena mode live in the preview; phone, iPad and laptop sizes. Typecheck, test, build, open the PR and **merge when green (pre-approved)**, updating from main first. After the merge, check the publish run (including the edge job if the room changed). Paint any new art straight away (Remote Control on JamesGaming). Update the plan's Status line, a "Stage 7 results" section, project memory, a What's new line, and write the Stage 8 prompt (Garage, Salvage Hunt, achievements, trophies, boards) in `docs/prompts/iron-s8.md`. Tell James in short plain words what's live.
