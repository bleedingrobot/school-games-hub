# Building a game for School Games Hub

For a Claude thread building one game, from an empty branch to live, while other threads build other games. Read this file first, then only the parts the checklist sends you to. Taking a game off instead? Go straight to [10-removing-a-game.md](10-removing-a-game.md).

**Who you work for:** James, a Year 4–6 teacher at Douglas Park School. Reply in short, plain words: no jargon, file paths or commit hashes unless he asks. Merging and going live are **pre-approved**: work right through to live without stopping between stages. Ask him on a question card only before deleting anything, a destructive database change, or removing pupils' data ([8-going-live.md](8-going-live.md)). A choice that changes his goal goes on a question card with your recommendation; keep building on the recommendation meanwhile.

**Keep this guide true.** If what you build shows a rule here is wrong, missing or out of date, fix it in the same PR, in the file for that topic. Say each rule once; link to it from elsewhere.

## Never

- Commit to `main`, or `git push` where the upstream might be `origin/main`.
- Change from a game branch: `shared/maths/`, `src/maths/`, `src/styles.css`, `src/components/`, `src/auth/`, `supabase/functions/_shared/`, the game kit (`shared/kit/`, `src/kit/`), other games' files, or any migration already on `main` ([3-files-and-clashes.md](3-files-and-clashes.md)).
- Re-create a shared database function, or write to a shared table except through its function.
- Let the browser decide anything that counts (an answer, a time, a score, a reward): the server marks or replays it ([5-server-and-saving.md](5-server-and-saving.md)).
- Make your own maths questions for an older-pupil game, or work out a pupil's focus yourself ([4-maths.md](4-maths.md)).
- `supabase db reset`, or save test data in the live project.
- Call the server from a bare `setInterval`: repeat calls and saves go through `pollEvery` or `gated` (`src/lib/calls.ts`), so one device never has two of the same call out at once (the 26 Nov 2026 database crash). `scripts/network-timers.test.ts` checks.
- Copy plumbing another game already has. The shared pieces (Dec 2026 clean-up, `docs/plans/shared-code-dec/PLAN.md`) are listed in [3-files-and-clashes.md](3-files-and-clashes.md) "Reuse, don't copy": the server connection, calling your function from the browser, reading settings and turns, sound, Class Live questions.
- Make your own `new AudioContext()`: every made-in-the-browser sound uses `sharedAudio()` (`src/lib/audio.ts`), which iPads wake on the first tap.
- Show a pupil's maths results or year level to classmates, or rank pupils by maths.
- Wait for art, voice clips or James's approval of screenshots.

## Two routes

| | Junior game (ages 5 to 8, Foundational skills) | Older-pupil game (Years 3 to 6) |
|---|---|---|
| Copy | Weka's Stepping Stones (`weka`), Lizard's Bundles (`lizard`) | Toon Flap (`toonflap`), Marble Rush (`marble`) |
| Maths | own rounds from early-facts records; server replays the taps; `JUNIOR_QUICK_MS` | the shared focus: `makeFocusPack`, made and marked on the server (way A) |
| Pace | steps, move up on good goes or Secure facts | levels or runs; maybe a daily allowance or one new level a day |
| Teacher | a Progress tab column with steps, stuck and nearly ready | an "Other games" column with one number |
| Card group | `'foundational'` | `'easy-maths'`, `'complex-maths'` or `'no-maths'` |
| Side-menu type (`kind`) | `'early'` | `'build'`, `'race'`, `'action'`, `'puzzle'` or `'board'` |
| Learning design | [LEARNING-DESIGN.md](../LEARNING-DESIGN.md) section 5 | LEARNING-DESIGN.md if there is maths |

**Porting an open source game** (most new games since Dec 2026)? It is an older-pupil game: also read [9-open-source-ports.md](9-open-source-ports.md) for picking, stripping, where the engine lives and what James sent back after playing.

**Two pupils playing live on two devices**, against each other or together? Read [12-two-player-live.md](12-two-player-live.md) before the plan: the server function, saves, questions, challenges and live room are shared, so steps 7, 8 and most of 9 are done for you.

## Start-to-live checklist

Do these in order. Each line says what, then where. Tags: **J** junior only, **O** older only.

1. **Branch.** Your `claude/…` branch, or a worktree on the Mac ([3-files-and-clashes.md](3-files-and-clashes.md)).
2. **Board.** Mark the prompt you started from `used` on the Games Hub Prompts board (memory note `work-board`).
3. **Read** the route's example game: its plan (`docs/<ID>-PLAN.md`), `shared/<id>/`, `supabase/functions/<id>/`.
4. **Migration number.** `git fetch && node scripts/migration-numbers.mjs` gives the time now, to the second; use that, never a hand-picked number. Write it in the plan.
5. **Plan.** `docs/<ID>-PLAN.md` from [templates/plan.md](templates/plan.md), answering [1-design.md](1-design.md) and [2-steps-and-progress.md](2-steps-and-progress.md), with stages. Choices for James on question cards.
6. **Rules.** Pure functions and one config file in `shared/<id>/`, and the hub file `shared/<id>/hub.ts` from [templates/hub.ts](templates/hub.ts): it puts the game in every shared list ([3-files-and-clashes.md](3-files-and-clashes.md) "The hub file").
7. **Server.** `supabase/functions/<id>/` (`handler.ts`, `entry.ts`); marks or replays everything that counts; checks the teacher switch. `entry.ts` takes `admin` (and `rpcCaller`) from `../_shared/admin` and reads the pupil's settings once per request with `settingsReader` (`_shared/settingsOf.ts`); the browser calls it with `askGameFunction` (`src/lib/gameFunction.ts`). The publish builds and deploys it, so there is no `index.ts` to commit ([5-server-and-saving.md](5-server-and-saving.md)).
8. **Maths.** **O:** way A from the focus ([4-maths.md](4-maths.md)). **J:** rounds from early-facts records, `recordMathsAnswers(…, JUNIOR_QUICK_MS)`.
9. **Database.** `supabase/migrations/<number>_<id>.sql` from [templates/migration.sql](templates/migration.sql): tables with RLS, `hub_games`, achievements, `record_<id>` functions, revoke/grant. Save everything in "What to save per go".
9a. **Leaderboard.** 2 to 4 best scores for the game's board besides achievements (longest run, most points, fastest time…): the engine saves the bests, the migration adds `game_measures` rows ([11-leaderboards.md](11-leaderboards.md)).
10. **Screens.** `src/games/<id>/` with kit parts first, maths questions in the shared pop-up (`QuestionModal`: ready to type, 1 to 4 keys), your own prefixed CSS, How to play from the config. **Full window from the start:** the game covers the hub bar, paintings edge to edge, its own ⌂ Hub and sound buttons ([3-files-and-clashes.md](3-files-and-clashes.md) "Full window"). **Screen stays on:** the shared `useKeepAwake()` keeps it on while the game is open; `GamePage` already calls it, a game on its own route calls it once ([3-files-and-clashes.md](3-files-and-clashes.md) "Reuse, don't copy").
11. **Guide for new players.** Guided first go, next-step line, first-time tips ([1-design.md](1-design.md) question 7).
12. **Voice.** `voiceLines.ts`, the voice-lines test, Bella clips ([6-art-voice-cards.md](6-art-voice-cards.md)).
13. **Art.** Drawn stand-ins; `docs/<ID>-ART-PLAN.md` and `docs/<id>-art/config.json` with the home card; every picture under 400 KB ([6-art-voice-cards.md](6-art-voice-cards.md)).
14. **Teacher.** The `teacher` part, settings through `teacher_set_<id>()`, `hardest`, `alerts`. **J:** the Foundational entry ([templates/foundational-entry.ts](templates/foundational-entry.ts)), `teacher_foundational_class` block, step-history trigger, `GOOD_TO_PASS` or `STEP_KEYS`; the Games tab line as a block in `teacher_junior_classes` and the panel in `src/teacher/junior/<id>.tsx` ([3-files-and-clashes.md](3-files-and-clashes.md) "Junior teacher parts"). **O:** `progressColumns` and a `teacher_progress_other_games` block ([2-steps-and-progress.md](2-steps-and-progress.md)).
15. **Turns.** If the game has levels, unlocks or something to finish, pace it to last 3 to 4 weeks of daily play: the plan's "Days of new play" table ([1-design.md](1-design.md) question 3). Limited turns or levels a day? Put `dailyLimit` in the hub file and make the two database edits ([3-files-and-clashes.md](3-files-and-clashes.md) "The hub file"), read the day with `turnDay(row, '<id>')` from the `settings_of` row (so Unlimited today, a Double Turns Day and the teacher's Reset my turns all work), count with `turnsLeft`, and add `hub_games.turns_reset_fn` if the count lives in the save ([1-design.md](1-design.md) question 3).
16. **Tests.** Within [TESTING.md](../TESTING.md) "How many", plus `supabase/tests/database/<id>.test.sql` on a scratch copy ([7-testing.md](7-testing.md)).
17. **Screens checked** at phone, iPad and laptop sizes: full window, nothing scrolls sideways ([7-testing.md](7-testing.md)).
18. **Its notes:** `shared/<id>/README.md` and `docs/privacy/<id>.md`. A new game edits no shared file: if `git diff --diff-filter=M --name-only origin/main...` lists anything, move it into your own files ([3-files-and-clashes.md](3-files-and-clashes.md)).
19. **Ready check.** Every box in [templates/golive-pr.md](templates/golive-pr.md) ticked.
20. **PR and merge.** `typecheck`, `test:changed`, `build`; open the PR, merge when green; migrations and the function go live by themselves ([8-going-live.md](8-going-live.md)).
21. **After the merge.** Check the publish run, tables, the 401 from the function, refusals from outside; try it as a teacher.
22. **Switch on.** New games ship ON: `ON = true` in `switch.ts`, with today's NZ date as `newFrom` and in the `news` line of the hub file, in the game's PR ([8-going-live.md](8-going-live.md) step 6).
22a. **Counted and reset everywhere** (James, 29 Nov 2026: every new game, Class Live ones too). Do all of these when the game goes live:
   - **Site Pulse tab** (teachers, `src/teacher/pulse/`): a game that writes one `scored_games` row per go is counted already. If it saves its goes in its own table, or its `scored_games` rows aren't one per go (points handed out mid-game, like Potion Shop), add it to `public.pulse_plays` in a new migration that copies the newest body (`create or replace`, newest is `20261217161020_falcon_pulse.sql`): leave it out of the `scored_games` part and add its own line. Its word for a go is `pulseUnit` in the hub file. Class Live games need nothing (the table comes from `LIVE_GAMES`).
   - **"Games Hub Pulse" dashboard** (James's Claude artifact, https://claude.ai/artifact/MggPrvpiLtq65tFyqALDBS): add a row `('<id>', '<Name>', '<group>')` to the `games` list in dataset `by_game` (a Class Live game is `'classlive:<activity id>'`, group `Class Live (pupils joining)`). If the site's `pulse_plays` changed, make the same change in the `plays` part of all six queries (`by_game`, `daily`, `kpis`, `school_hours`, `by_class`, `by_hour`). Edit with ArtifactData, pinned to the version you read. A game missing from the list shows as "<id> (new: add to list)". That page belongs to the old Claude account and can't be opened from this one (Dec 2026): say so in the PR instead of claiming it's done.
   - **Teachers' "Reset my turns in every game" button** (Profile page, `teacher_reset_my_turns()`): a game with limited turns or levels a day must be reset by it too. It gives a Bonus Turns Day in every `hub_games` game, so reading the limit through `settings_of` (step 15) is enough; a count kept in the save also needs `hub_games.turns_reset_fn` ([1-design.md](1-design.md) question 3). Don't edit `teacher_reset_my_turns()` itself.
   - **Teachers' Students tab** ("Today: games (questions)", the skips page): counts the notes in `question_log`. The shared question box notes by itself; a game with its own question screens calls `noteQuestion` (`src/maths/questionLog.ts`) once per question answered. ``src/games/registry.test.ts` fails for a game folder that does neither (add a no-maths game to its `NO_MATHS` list).
   - **Class quests** (James, 17 Dec 2026: every new maths game, in the go-live PR): a daily quest (`<id>-daily`, rule `days`, a small amount on 5 of 7 days) and a weekly one (`<id>-total`, rule `total`, about two or three normal days of play). They reward finishing goes (any result, replays count), never stars or right answers, and stay at or below a normal day's play. Put both in the hub file's `quests`; in the migration, the `quest_kinds` rows (switch column `<id>_enabled`) plus a watcher trigger on the game's own table calling `quest_add` when a go finishes (copy `20261222184811_bite.sql`); two `quest-<id>-…` pictures in `docs/<id>-quests-art/config.json` (copy `docs/bite-quests-art/`), painted with the game's art (then its `picks.json`); and a "Class quests" section in the game's plan.
23. **Write it down.** Plan's Status line (what is live, which PR), a "What's new" line for pupils if they'll notice it ([8-going-live.md](8-going-live.md)), project memory, and the next part's copy-ready prompt on the Prompts board. Do this after **every** merge, not only the last.

## The parts

| File | What's in it |
|---|---|
| [1-design.md](1-design.md) | the pieces of a game; the design questions for the plan; learning design in short |
| [2-steps-and-progress.md](2-steps-and-progress.md) | step words; showing on the teacher's Progress tab |
| [3-files-and-clashes.md](3-files-and-clashes.md) | branches; your files; shared files and database rules; the game definition; reuse; the hub's look; full window |
| [4-maths.md](4-maths.md) | the maths focus; way A and B; worked example |
| [12-two-player-live.md](12-two-player-live.md) | two pupils on two devices, live: the shared match room, challenges, computer player, questions |
| [ladder-skills.md](ladder-skills.md) | adding, changing or taking off maths ladder skills: picks first, build checklist, ladder guard, question sheet |
| [5-server-and-saving.md](5-server-and-saving.md) | sign-in, school check, saving, cost, points and achievements, what to save per go, replay |
| [6-art-voice-cards.md](6-art-voice-cards.md) | painted art, the home card, Bella's voice |
| [7-testing.md](7-testing.md) | tests, previews, screen checks |
| [8-going-live.md](8-going-live.md) | the live pipeline, after-merge checks, switching on, taking a game off, rollback |
| [9-open-source-ports.md](9-open-source-ports.md) | porting an open source game: picking, stripping, engine layouts, saves, touch, what James sent back |
| [10-removing-a-game.md](10-removing-a-game.md) | hiding a game, taking its code off, or deleting it and its data: the three levels, the file list, the drop migration |
| [11-leaderboards.md](11-leaderboards.md) | the game's leaderboard: picking best scores to rank, saving them, the `game_measures` rows |
| [templates/](templates/) | plan, migration, drop migration, Foundational entry, art config, go-live PR body, ladder skills plan |

Other rules this guide links to: [LEARNING-DESIGN.md](../LEARNING-DESIGN.md) (how games teach), [TESTING.md](../TESTING.md) (how many tests), [src/kit/README.md](../../src/kit/README.md) (the game kit).
