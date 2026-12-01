# Prompt: Iron Thunder Stage 5 (art, music, voice, the 4 tracks, the home card, switch ON)

Paste everything below the line into a new Claude Code session opened in the Games Hub folder.

---

Build Stage 5 of **Iron Thunder** (game id `iron`, CSS prefix `.ir-`) for School Games Hub (GitHub bleedingrobot/school-games-hub): **the paintings, music and Bella's voice, the 4 real tracks loaded one at a time, the home card, and then SWITCH THE GAME ON** (`src/games/iron/switch.ts`). This is the stage where the solo game goes live for pupils. Use your own git worktree from `origin/main` and merge main at the start; commit and push early.

**Read first**
- Project memory (`C:\Users\Giant\.claude\projects\C--Users-Giant-Games-Hub\memory\MEMORY.md`, then james-preferences.md, iron-thunder-plan.md, live-means-published.md, games-hub-setup.md).
- `docs/IRON-PLAN.md` in full: Decisions (settled by James, don't re-ask), sections 5, 6, 9, 13 and 14, and "Stage 2/3/4 results" at the end.
- `docs/game-guide/README.md`, then 1-design.md, 6-art-voice-cards.md, 7-testing.md and **8-going-live.md** (the going-live list: Site Pulse, the Pulse dashboard row, Reset my turns, Students tab question counts, a "What's new" line).
- What you build on: `shared/iron/` (`tracks.ts` with Test Yard, `cups.ts` with the cups and twists, `race.ts`, `physics.ts`, `bot.ts` with the racing line), `src/games/iron/` (`IronGame.tsx`, `renderer.ts`, `weaponFx.ts`, `Chief.tsx` with the drawn stand-in, `iron.css`), `preview/iron/main.tsx`. Art patterns: Circuit Racer's art plan and `scripts/game_art.py`; music through `GameMusic`; voice through `voiceLines.ts` and the voice-lines test.

**James's look rules (don't re-ask):** art first, big paintings that fill the window, buttons in a slim row on top of the painting, no clutter; flashy, lively animation. This PC runs **ComfyUI at http://127.0.0.1:8188** and **ACE-Step** for music: make everything missing as part of the work, unasked.

**To do**
1. **Art plan:** `docs/IRON-ART-PLAN.md` and `docs/iron-art/config.json` (style: *bold, loud industrial racing, rust, chrome and fire, sunset and floodlight colours, painterly digital art, no text*). Paint: home card, landing, 9 car + driver portraits, 4 track picker paintings, 4 track skies, loading screens, podium, Chief (the pit boss; swap the stand-in in `Chief.tsx`, keep it as the fallback), 10 weapon icons, 4 cup paintings for the cup road and the Iron Crown. Webp, 1600 px with an 800 px copy for phones. Put a contact sheet in an artifact for James.
2. **The 4 tracks** in `shared/iron/tracks.ts` (plan section 5): Scrapyard, Steel Foundry, Desert Canyon, Night Docks, each with a shortcut, a big jump, boost pads and its hazard, run from the race clock and seed so the server's replay matches. Precompute each racing line (bot.ts) and check computer cars get round every track at every level. Point each cup's races at its tracks (cups.ts: until now every race ran on Test Yard), add the Dust storm twist (cuts sight; visual only) to Desert Canyon. **Each track's files load only when it's picked**, behind its painted loading screen (under 3 MB a track).
3. **Music** (ACE-Step): heavy rock / engine-roar loops through `GameMusic`, a 60 s menu loop and one 2-minute loop per track, mp3 96 kbps, behind the sound switch.
4. **Voice:** Bella reads every Chief line and the race calls (3-2-1-GO, final lap, cup won, knocked out, new best lap): `voiceLines.ts`, the voice-lines test and the clips in the same PR.
5. **Home card** for the hub (`complex-maths` group), with its painting.
6. **Switch ON** (`src/games/iron/switch.ts`) and the going-live list in 8-going-live.md: Site Pulse (`iron_races` is its own table, so `pulse_plays` + the `UNITS` word "races"), the Games Hub Pulse dashboard row, Reset my turns, Students tab question counts, a "What's new" line.

**Tests** (the game's budget is 8; 4 used). Fold the tracks into test 2 (replay on each real track, still well under 300 ms with 8 Expert cars) and the art into the existing art test. The whole suite is capped at 650 and is full: fold or merge weaker tests to make room (`npx vitest run scripts/test-budget`); never raise the cap.

**Check** the six "Runs well" sums (plan section 9) with the real numbers in the PR (replay time per track; download before the first race under ~2.1 MB, to the first race under 5 MB, each new track under 3 MB); check on a real Chromebook if one is handy, otherwise note it. Check phone, iPad and laptop sizes in the preview (`vite.iron-preview.config.ts`; `?auto=1`, `?cups=all`, `?guide=1`). Then typecheck, test, build (on Windows the full build fails only on Glyph's Art.ts/art.ts clash; the preview build needs `cssMinify: false`), open the PR and **merge when green (pre-approved, going live included)**. After the merge: check the publish run, that the game shows in the hub for a pupil, the function's 401 from outside, and that the Iron tables still refuse pupils. Update the plan's Status line and a "Stage 5 results" section, project memory, and write the Stage 6 prompt (live 2 to 4 player races in a Cloudflare room, `IronRace` in the classlive-edge Worker, with a class-sized message test) in `docs/prompts/iron-s6.md`. Tell James in short plain words that Iron Thunder is live.
