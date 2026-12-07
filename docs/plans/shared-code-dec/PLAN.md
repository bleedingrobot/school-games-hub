# Shared code, round 2 (December 2026)

James, 4 Dec 2026 NZ: "Do them all, slowly and carefully" (the ranked list from the 3 Dec review in the thread "Decide
whether to refactor Games Hub"). One at a time, each its own PR or PRs, full test suite before each merge, merged outside
NZ school hours (test runs touch the live server). Nothing here changes what pupils or teachers see unless it says so.

| # | What | Why | Risk |
|---|------|-----|------|
| 1 | A picked class's settings row is read once and shared for 10 s (`src/data/classSettings.ts`) | The Games and Progress tabs read the same row once per game row: ~40 identical `teacher_class_settings` calls each | Low: a read only; any saved setting drops it |
| 2 | Class Live pads: one shared way to open, give up on and close a question | The stuck question box fix (#1114) reached Glitches only; each pad opens and closes questions its own way | Medium: live lessons; one game at a time |
| 3 | One sound engine (`AudioContext`) that wakes a suspended context | Seven files make their own; `src/games/sounds.ts` (63 importers) never resumes, so older games can be silent on iPads | Low-medium: check on an iPad |
| 4 | Daily turns, unlimited and double days in one place | Each of 13 games reads the switches and counts its own turns; Century's double turns (#1139) touched 79 files | Medium: decides pupils' turns |
| 5 | Shared plumbing for server functions (`_shared/admin.ts`) and the site's call-and-timeout block | Pasted into 46 functions and 43 data files | Low |
| 6 | The 11 junior games' database functions | ~100 near-identical functions; any junior-wide fix needs 11 edits | Medium-high: writes pupil progress; last, after teacher-shared T4 |
| 7 | Tidy-ups: the sitting heartbeat on `pollEvery`; size limit and small copies for Trader Forge and Clans art | The heartbeat writes answers on a bare timer; ~20 MB of pictures have no limit | Low |

James, 4 Dec 2026 NZ: the game guide (docs/game-guide/) needs a big update after this work, so new games use the shared
pieces. Each item notes what the guide should say; the last step rewrites the guide.

Left alone on purpose: the question pop-up, the 40-points-a-day cap, Bella's voice, quests and trophies, each junior game's
play screen, the one-off teacher pages.

## Status

- 1: LIVE 4 Dec 2026 NZ (PR #1173).
- 2: LIVE 4 Dec 2026 NZ (PR #1178). `shared/classlive/question.ts` (the rules) and `src/games/classlive/liveQuestion.ts` (`useLiveQuestion`) hold
  the box for Ghost Tag, Floor is Lava, Four Corners, Shark Bay, Musical Thrones, Colour Clash and Toon Flap Relay; Glitches
  keeps its own box (#1114) on the same rules. The station games (Real-life Four Corners / Maths Mingle, Rocket Relay, Heads
  Up, Stand Up If, Mystery Mural, Serpent) take turns on a shared iPad or answer in a card with no joystick, and already
  reset themselves; left as they are.
  Guide note: a new Class Live pad holds its question with `useLiveQuestion`, never its own `useState`.
- 3: LIVE 4 Dec 2026 NZ (PR #1179). `src/lib/audio.ts` (`sharedAudio()`): one Web Audio player for every game's made-in-the-browser sounds, woken
  on each use and on the first tap or key. sounds.ts, Toon Flap's Christmas beat, Circuit, Iron Thunder, Smash Quest,
  Showdown and Class Live use it. (classlive/jailStage.ts is a page of its own and keeps its own.)
  Guide note: never `new AudioContext()` in a game; use `sharedAudio()`.
- 7: LIVE 4 Dec 2026 NZ (PR #1180). 7a: the assessment sitting's 30 s heartbeat is on `pollEvery`, and `scripts/network-timers.test.ts` now
  spots `save…()` calls too (Maths Monsters' autosave was already safe and is marked `// gated:`). 7b: the Forge already
  had small copies (the -hd ones load only on 'incredible') and Clans' pictures are all under 160 KB, so nothing needed
  shrinking; `scripts/picture-sizes.test.ts` now keeps every picture in src/, shared/ and public/ under 400 KB and allows
  -hd copies only in the Forge, each next to its small copy.
  Guide note: pictures under 400 KB (most under 150 KB); a repeating save or server call uses `pollEvery`.
- 4: LIVE 4 Dec 2026 NZ (PR #1182). `shared/unlimited.ts` `turnDay(row, game, { teacher })` reads Unlimited today and a Double Turns Day the same
  way in all ten server games (unlimited beats double; six games already said so, and in Circuit, Marble Rush, Toon Flap
  and Goblin Storm every check looked at unlimited first, so pupils see no change) and `turnsLeft(normal,
  used, day)` gives the count (null when unlimited). `supabase/functions/_shared/settingsOf.ts` `settingsReader` reads a
  pupil's settings once per request (kept 3 s): Diamond Drop asked three times on every call, Goblin Storm three times
  per run start, Marble Rush twice. Dragon Maths, Clan Quest and Maths Monsters keep their turn rules in the database.
  Guide note: a game with daily turns gets a line in UNLIMITED_GAMES, reads its day with `turnDay`, counts with
  `turnsLeft`, and reads settings with `settingsReader`.
- 5: server half LIVE 4 Dec 2026 NZ (PR #1185): `supabase/functions/_shared/admin.ts` holds `serverKey()`, the one `admin` connection and
  `rpcCaller(game)` (the "its answer, or 'busy'" call); all 46 entry.ts files use it (−777 lines). Browser half LIVE 4 Dec 2026 NZ (PR #1187):
  `src/lib/gameFunction.ts` `callGameFunction(name, body)` / `askGameFunction(name, body, offline)` for the 24 games whose
  request block was the same copy (the 17 junior and newer games, Circuit, Goblin Storm, Iron Thunder, Smash Quest, Diamond
  Drop, Star Trader, Archery). The ~25 older data files whose blocks differ (queues, retries, Response objects) are left.
  Guide note: a new server function's entry.ts imports `admin` (and `rpcCaller`) from `../_shared/admin`, and its browser
  side calls `askGameFunction`; never copy the fetch block.
- 6: not done, on purpose (7 Dec 2026 NZ). T4 went live first (PR #1260 dropped the 11 old teacher_<game>_class functions).
  A closer look at the junior games' database functions found that of the 12 kinds (`_start`, `_finish`, `_counts`, …) only
  `_last_played` and `_players_list` are true copies, and they are tiny hooks; the rest differ per game. Merging them gains
  almost nothing and would change live code, so the clean-up ends here.
- 8: LIVE 4 Dec 2026 NZ (PR #1190). docs/game-guide/ now sends new games to every shared piece above (README Never list and steps 7, 13, 14,
  15; 1-design question 3; 3-files "Reuse, don't copy" and a new "Junior teacher parts" section; 5-server "Who is
  playing", "The server connection", "Class settings on the server"; 6-art picture sizes; the migration and go-live
  templates). Also fixed: 3-files still said GitHub goes through the MCP tools (now `gh api` REST only).
