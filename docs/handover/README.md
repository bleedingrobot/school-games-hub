# Handover: Games Hub to a new Claude account (20 Dec 2026 NZ)

Everything the old Claude project knew, so a new account can carry on. Written for Claude.

- [NEW-PROJECT-PROMPT.md](NEW-PROJECT-PROMPT.md): the prompt James pastes into the new account, plus the project instructions to paste into project settings.
- [open-source-games.md](open-source-games.md): the open source game research (35 scored games, ruled-out list, checklist, MMO findings, how to repeat the search).
- [MEMORY-INDEX.md](MEMORY-INDEX.md) + [memory/](memory/): all 187 project memory notes, one per subject (game, feature, incident). Pupil names were left out; everything else is as the old project had it. Read the ones that bear on a task before starting it.
- The repo map is still `CLAUDE.md`, `docs/game-guide/README.md` (start here for any game) and `docs/<ID>-PLAN.md` / `docs/plans/`.

Links to `claude.ai/artifact/...` pages in the notes belong to the OLD account. The new account can't open or save to them. Ask James to open one in the old account if its content is needed, or rebuild it.

## James's computers and folders

- Mac: `/Users/jriley/Games Hub` (also used before: `/Users/jriley/dragon-art-inbox/trader-forge-art`, `/Users/jriley/games-hub-trader-system/src/games/trader/forge/art/paint`).
- Gaming PC "JamesGaming" (Windows, NVIDIA GPU, ComfyUI): `C:\Users\Giant\Games Hub` (art comes out in sub-folders such as `showdown-art-out\`, `<game>-art-wt\`). Not a git clone: art is copied in, then fetched with folder access (`device_stage_files`) or pushed from a Remote Control session.
- ComfyUI: `D:\ComfyUI\ComfyUI_windows_portable`, reached over Tailscale at `100.97.96.115:8188` (start steps in `memory/home-art-plan.md`; full painting method in `docs/prompts/` and `docs/MONSTER-PLAN.md`).
- Painting runs through a Remote Control session on JamesGaming. Reuse an existing session and the approved folders; never ask James to drag files.
- Supabase project ref `zqzhetlzvtptnkmeiumi`; Class Live Cloudflare Worker `https://classlive-edge.giantjamez-f98.workers.dev` (deployed by "Test and publish").

## Standing rules from James (newest wins)

Working style
- Don't ask before routine steps (reading, branching, committing, pushing, PRs). Merging and publishing to live are pre-approved. Check only before deleting things or other hard-to-undo steps (destructive DB changes, removing student data).
- Ask every question as a tappable question card, never buried in text. Keep replies short.
- Multi-stage builds: work through ALL stages without stopping, make the best call instead of waiting on cards, resume after usage limits.
- Helpers on Sonnet/Haiku for routine work; main thread on Opus to plan and check.
- He doesn't need to approve images or screenshots; work right through to live.
- Working in his folders and on his computers is always fine; reuse already-approved folders and an existing Remote Control session instead of opening new ones.
- Every new game feature or expansion includes planned achievements and trophies (with painted art).
- Each new game may have 5 tests; the suite cap works itself out (`docs/TESTING.md`).

Maths ladder
- Ladder questions in every year must be kid friendly: sentences, pictures for counting/colours, choices fit one line on phones; check new questions on a phone with Help me before merging.
- New ladder skills: show James the full planned list with example questions and get his OK BEFORE building (`docs/game-guide/ladder-skills.md`).
- Never copy PAT test questions.

Art, music and voice
- Final art is painted on James's gaming PC with ComfyUI (via Remote Control). Threads fetch the files themselves; never ask James to drag or upload.
- When a game goes live with stand-in art, paint its art straight away.
- One try per picture first, then repaint only the weak ones.
- Check with James before painting during the school day: he may be using the PC.
- Bella (Kokoro `af_bella`) is the read-aloud voice for all games. Music from ACE-Step; check for dropouts (`memory/game-music-quality.md`).

Repo and live site
- `CLAUDE.md` merge rules: update shared-code PRs from main right before merging; check "Test and publish" on main went green before saying it's live; never commit `supabase/functions/<id>/index.ts`.
- Migration numbers are the NZ clock to the second from `scripts/migration-numbers.mjs`.
- Supabase SQL containing delete/drop: the connector's confirm prompt never reaches James, so give him the SQL to paste.
- `docs/GAME_DEVELOPMENT_GUIDE.md` / `docs/game-guide/` are for Claude only.

## Open work (as of 20 Dec 2026 NZ)

Waiting on James or parked (don't start unless he asks)
- Parked: MMO on RPG-JS (our own design), Tide Pool Engineers, badge sign-in B2-B6, second school (waiting on the school), Diamond Drop Sunken Treasure (never build).
- Vote pages waiting on James's Yes/No (old account pages, votes stored there): Toon Flap World 2 + Showdowns (plan PR #1316), Gem Keep World 2 "Underdeep", Maths Monsters alien world, 32 Star Trader ideas + alien invasion, Falcon Flight 7 areas, Reel Bay 43 catches, Potion Shop 20 bubbles.
- Seasons review (three-group model) waiting on James; nothing built.

Ready to build when James says
- Next activity: column addition and subtraction, 6 steps (see "NEXT ACTIVITY BUILD" below; the Activities section is in `memory/activities-section.md`).
- Real-life games Yes list (Maths Mingle first, 12 ordered): `memory/real-life-games-ideas.md`.
- Code Hunt QR trail: `memory/code-hunt.md`. Neon Jump: `memory/bitbot.md`.
- Open source ports: next best unbuilt are Brick Mart, OpenCoaster, Pocket Maine, Deep Salvage (see `open-source-games.md`).
- Refactor item 6 after T4 (`memory/refactor-29nov.md`).
- Art still to paint: see each game's note (Sky Isles islands, Iron Thunder cars, Floor is Lava music, Toon Relay Stadium Sky, Mine Runner rock textures).

Game ideas James gave for later (11 Nov 2026)
- Digital integer operations games: https://mathcurious.com/blog/digital-integers-operations-games/
- "Snake maths": a winding snake path of boxes from a start number with an operation between boxes (+11, ÷6, ×2, ÷10, -23, +34…); kids write each running answer.
- "If we know 6×7=42, what else do we know?" derived-facts web: commutativity/division, doubling, halving, ×10/×100, near facts, plus challenge questions.

NEXT ACTIVITY BUILD (James, 14 Nov 2026): column addition and subtraction (written method): 1) right-align, right to left, no regrouping (34+25, 68-23); 2) single regroup in ones (47+26, 52-18); 3) 3-digit one regroup, A ones only (238+145, 463-127), B tens only (273+154, 428-163); 4) chain regrouping (368+275, 247+156, 523-168); 5) uneven lengths (452+79, 1205-84); 6) final boss, subtraction across zeros (403-158, 1000-347, 5002-1684; treat 100 tens as one number -> 99 tens).

Other facts
- Maths Monsters daily battle limit 40 (points capped at 40/day).
- Painting was paused on 17 Dec while James used the PC; several threads hold art lists to paint (see their notes).
