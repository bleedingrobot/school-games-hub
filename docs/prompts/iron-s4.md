# Prompt: Iron Thunder Stage 4 (computer cars, Grand Prix, Time Trial, Eliminator, Chief's guided first go)

Paste everything below the line into a new Claude Code session opened in the Games Hub folder.

---

Build Stage 4 of **Iron Thunder** (game id `iron`, CSS prefix `.ir-`) for School Games Hub (GitHub bleedingrobot/school-games-hub): **computer car levels with rubber-banding, the Grand Prix (4 cups), Time Trial with your own ghost, Eliminator, and Chief's guided first go**, still **switched off** (`src/games/iron/switch.ts` stays OFF until Stage 5). Use your own worktree from `origin/main` and merge main at the start.

**Read first**
- `docs/IRON-PLAN.md` in full: Decisions (settled by James, don't re-ask), sections 2 to 7, 9 to 12, and "Stage 2 results" and "Stage 3 results" at the end.
- `docs/game-guide/README.md`, then 1-design.md (guided first go, progress bars), 4-maths.md, 5-server-and-saving.md, 7-testing.md and 8-going-live.md.
- What you build on: `shared/iron/` (`physics.ts`, `items.ts` with the weapons and odds, `race.ts` with `quickRace`, `replay.ts`, `bot.ts` (one simple driver so far), `game.ts` (8 a day, coins, `parseFinish`), `memoryServices.ts`), `supabase/functions/iron/handler.ts` and `entry.ts`, migration `supabase/migrations/20261202051952_iron.sql`, `src/games/iron/` (`IronGame.tsx`, `renderer.ts`, `weaponFx.ts`, `pretend.ts`), `preview/iron/main.tsx`.
- Patterns: Circuit Racer's guided first go (Volt) and worlds; Toon Flap / Marble Rush for cups-style progress and `LevelBar`; SuperTuxKart's AI speed caps by difficulty (numbers only, plan section 1).

**What James already decided (don't re-ask)**
- Name Iron Thunder; **8 finished solo races a day**, then "All done for today. See you tomorrow!" (Unlimited today and Reset my turns lift it); his 9 cars; big goal gold in all 4 cups (the Iron Crown).
- Maths is the weapon crate (way A), already built in Stage 3. Time Trial has no crates, so no maths.
- Live races (Stage 6) run on Cloudflare in the classlive-edge Worker, not Supabase Realtime (James, 2 Dec 2026).

**Stage 4: what to build**
1. **Computer car levels** in `shared/iron/bot.ts` (plan section 7): Easy 0.6× top speed, no nitro, poor weapon use, 8% false starts; Medium 0.8×; Hard 0.92×, slipstreams, 1% false starts; Expert full speed, best weapon use, never false starts. **Rubber-banding by distance to the nearest human** (speed caps that ease off when far ahead, more powerslides when behind), a precomputed racing line per track, slides on long corners, weapons aimed at the right target. Deterministic: their only random is the race seed, so the server's replay matches.
2. **Grand Prix:** 4 cups of 4 races (Scrap, Furnace, Dust, Harbour; each with its twist, plan section 6), points 15-12-10-8-6-4-2-1, each cup at Bronze (Easy), Silver (Medium) or Gold (Hard); +5 coins for a cup win (×1.5 on Gold). Until Stage 5's 4 tracks exist, every race of a cup runs on Test Yard (the cup order and twists are data, ready for the real tracks). A cup already started can always be finished even past the day's 8. The server keeps cup progress (a migration adding to `iron_progress` or an `iron_cups` table; take the number from `node scripts/migration-numbers.mjs`) and replays each race with its cup's settings; the cup result comes from the server's places only.
3. **Time Trial:** solo, no weapons, no crates; a ghost of your own best lap (kept on the server with the best time, drawn see-through). Best laps per track saved.
4. **Eliminator:** solo + 7; last car out at 30 s, then every 20 s, then every 10 s; finish behind the pace truck. Replayed and placed by the server.
5. **Chief's guided first go** (1-design.md): a short first race on Test Yard where Chief (the pit boss, a drawn stand-in until Stage 5's portrait) shows launch, powerslide, nitro, a crate question and firing, one step at a time. It doesn't use one of the 8 races; skip button; seen once (saved on the server).
6. **Menu:** a mode picker (Grand Prix, Quick Race, Time Trial, Eliminator) with the cup road (Bronze → Silver → Gold per cup, the Crown at the end) and `LevelBar` for cups won; keep "N races left today" and the All done screen. Keyboard: Enter starts, arrows pick.
7. **Preview:** keep the real handler on the pretend database, `?races=7`, `?unlimited=1`, `?slow=1`, `?auto=1`; add `?cups=…` to start with cups won and `?guide=1` to see Chief's first go again.

**Tests** (the game's budget is 8; 4 used: physics, weapons/odds, every LADDER skill, handler). Fold the computer car levels and modes into the existing tests (plan section 11: Stage 4 goes into test 5 and test 2's race); add at most one new test if needed. The whole suite is capped at 650 and is full: fold or merge weaker tests to make room (`npx vitest run scripts/test-budget`); never raise the cap. Add the new server pieces to `supabase/tests/database/iron.test.sql`.

**Check** the six "Runs well" sums (section 9) and put the real numbers in the PR (a Grand Prix race with Expert cars still replays in well under 300 ms; calls a race; download sizes); check phone, iPad and laptop sizes; then typecheck, test, build the preview with its config (on Windows the full build fails only on Glyph's Art.ts/art.ts; `vite build` needs `cssMinify: false`), open the PR and **merge when green (pre-approved)**. After the merge: check the publish run, the function's 401 from outside, and that the new tables refuse pupils. Update the plan's Status line, project memory, and write the Stage 5 prompt (art, music and voice on this PC's ComfyUI at http://127.0.0.1:8188 and ACE-Step, the 4 real tracks loaded one at a time, the home card, and **switching the game ON**) in `docs/prompts/iron-s5.md`.
