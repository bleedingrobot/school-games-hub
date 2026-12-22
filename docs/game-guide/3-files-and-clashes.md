# 3. Files, branches and the shared parts other games use

Several threads build games at once. These rules stop them clashing or breaking the live site.

## Your branch

- **Cloud project thread (the usual case):** you already have a `claude/…` branch. Use it. GitHub goes through `gh api` (REST only: `gh pr` and GraphQL are refused): open a PR with `gh api repos/bleedingrobot/school-games-hub/pulls -f title=… -f head=<branch> -f base=main -F body=@file`, merge with `gh api -X PUT …/pulls/<n>/merge -f merge_method=squash -f sha=<head>`, bring it up to date with `gh api -X PUT …/pulls/<n>/update-branch`, read checks with `gh api …/commits/<sha>/check-runs`. Push with `git push -u origin <branch>`.
- **On James's Mac:** never work in `/Users/jriley/Games Hub`. Make a worktree:
  ```bash
  git -C "/Users/jriley/Games Hub" fetch origin
  git -C "/Users/jriley/Games Hub" worktree add -b <id> ~/games-hub-<id> origin/main
  cd ~/games-hub-<id> && git branch --unset-upstream && npm ci && git push -u origin <id>
  ```
- Never commit to `main`. Never a bare `git push` where the upstream might be `origin/main`.
- Merge `origin/main` into your branch (don't rebase a pushed branch) at the start of each stage and before the PR, then re-check migration numbers.
- Never bare `git stash`: use a WIP commit.

## Yours (create and change freely)

```
shared/<id>/                        rules, config (every tuning number), memoryServices, server, tests, README.md
shared/<id>/hub.ts                  the game's line in every shared list ("The hub file" below)
src/games/<id>/                     screens, index.tsx (the GameDefinition), switch.ts, teacher.ts, <id>.css, art/, voiceLines.ts, words.ts
src/data/<id>.ts or src/games/<id>/backend.ts    calls to your server function
src/pages/Teacher<Game>.tsx         your teacher panel (older game, only if you need settings)
src/teacher/junior/<id>.tsx         a junior game's teacher panel ("Junior teacher parts" below)
supabase/functions/<id>/            handler.ts, entry.ts, handler.test.ts (index.ts is built by the publish, not in git)
supabase/migrations/<number>_<id>.sql      new files only
supabase/tests/database/<id>.test.sql
preview/<id>/ (built by vite.game-preview.config.ts with PREVIEW=<id>; nothing to add)
scripts/<id>-sim.mjs
docs/<ID>-PLAN.md, docs/<ID>-ART-PLAN.md, docs/<id>-art/, docs/<id>-trophies-art/, docs/<id>-quests-art/, docs/prompts/<id>-*.md
docs/privacy/<id>.md                what the game stores and who sees it (part of docs/PRIVACY-SUMMARY.md)
public/voice/<id>/
```

## The hub file: no shared lists to edit

Since 23 Dec 2026 a new game **adds files and edits none**, so games built side by side don't clash. `shared/<id>/hub.ts` (copy [templates/hub.ts](templates/hub.ts); live example `shared/bite/hub.ts`) says the few facts the shared lists need, and `shared/hubGames.ts` finds every one by folder. Worked out from it:

| Field | Fills in |
|---|---|
| `id` | the teacher's switch column `<id>_enabled` (`GAME_SWITCH_COLUMNS`), 5 more tests in the suite's cap |
| `newFrom` | the "New" tag (`NEW_GAMES`) |
| `duo` | the "2P" tag and searching "2p" (`src/data/twoPlayer.ts`; a game with another two-player way to play, such as two on one screen, goes in its short list there) |
| `pulseUnit` | the Pulse tab's word for a go |
| `dailyLimit` | Unlimited today and Century Chests (`UNLIMITED_GAMES`) |
| `quests`, `maths` | the two class quests (`QUEST_KINDS`) |
| `news` | What's new: the launch line, and later ones about this game, newest first |

Found by name or folder, nothing to add: the game's card (`src/games/<id>/index.tsx`, `export default myGame;`), its home picture (`src/assets/home/`), its trophies (`src/avatar/art/trophies/<trophy id>-gold.webp` and the other metals), its quest pictures, its server function (`entry.ts`), its preview, `.gitignore`.

- **`order`** in `index.tsx`: 10 more than the highest now. Two games with the same number are fine (then by id). A Foundational game picks a number between the two games its maths sits between (the comment above `GAMES` in `registry.ts`).
- **No totals to keep.** The tests compare the site with the migrations by id (`scripts/migrationRows.ts`) and check each game on its own (`scripts/hub-files.test.ts`, which says what is missing). Never type a new total or add your id to a shared test. Your own `supabase/tests/database/<id>.test.sql` counts your achievements: `select is((select count(*)::int from public.achievement_types where game = '<id>'), 9, …)`.
- **Teacher functions** named `teacher_set_<id>` and `teacher_<id>_student` are allowed by `security.test.sql` by themselves, as long as each calls `require_teacher()` or `require_teacher_of()`. Any other function granted to signed-in users still needs its name in that list.
- **Database lists** (`century_turns_games()`, `teacher_set_unlimited_today()`, `teacher_progress_other_games()`): add your game from your own migration with `pg_temp.edit_function` and the same edits as `20261222184811_bite.sql`. Each edit adds to whatever is there, so order doesn't matter. Never `create or replace` them with a copied body.
- **Server functions can't use hub files:** never import `shared/hubGames.ts`, `shared/unlimitedGames.ts` or `shared/quests/kinds.ts` from `supabase/functions/` (the build refuses). `turnDay` and `turnsLeft` are in `shared/unlimited.ts`, which is fine.
- Games from before 23 Dec 2026 stay in the old lists. Don't add to those lists; to change an old game, edit its line there.

**Still shared, so one PR at a time** (rare): `package.json` (no new dependencies without James: check the licence, pin the version), `src/App.tsx` (only for a second page; every game already gets `/#/<id>`), and a **junior game's** `GAME_IDS` (`src/data/foundational.ts`), `JuniorGame` (`src/data/juniorClasses.ts`) and its blocks in `teacher_foundational_class` and `teacher_junior_classes`, which copy a whole function body. A game that counts its goes in its own table also edits `pulse_plays` that way.

## What still goes one at a time

- **Building, PRs, checks and merging: side by side.** A PR that only adds a game's own files doesn't wait for a turn and doesn't need updating from `main` first. Merge it when its checks are green, unless the newest "Test and publish" on `main` is red: then nothing merges until that is fixed.
- **Publishing** queues by itself: one "Test and publish" runs at a time, and the next one takes everything merged since. Three games merged together go live in one or two runs. Your game is live when a run that includes your merge is green.
- **Live migrations** go in by number inside that run, one after another. Nobody takes turns, as long as the shared functions are changed only by the edits above.
- **Changes to shared code** (types, `src/maths/`, shared components, `shared/` outside a game's folder, a whole shared database function): one at a time, updated from `main` right before merging.
- **Painting:** James's PC paints one job at a time.

## Never change from a game branch

`shared/maths/`, `src/maths/`, `src/styles.css`, `src/maths/maths.css`, `src/components/`, `src/auth/`, `supabase/functions/_shared/`, `shared/kit/`, `src/kit/`, other games' folders and functions, any migration already on `main`, `package-lock.json`, `src/pages/Dashboard.tsx`, `src/pages/Teacher.tsx`, CLAUDE.md. If your game needs one changed, it becomes its own small PR first.
Why: a shared change goes into every game's server function and screens at once, so it needs its own review and checks.

## Rules for the shared database

- **Migration numbers:** the time in New Zealand to the second, `YYYYMMDDHHMMSS` (older files use `YYYYMMDD` + a counter like `000600`; both sort together). Never pick one by hand or add 100 to the top number: two threads doing that at once took `20261126000600` twice and broke main (26 Nov 2026). Before your first migration and again before the PR: `git fetch`, then `node scripts/migration-numbers.mjs` (checks `main` and every branch). Write the number in your plan. If something took yours, rename yours to a fresh number from the script. Never rename a migration already on `main`. A fresh copy (CI, `scratch-db.sh`) refuses two files with one number.
- **Shared functions** (`progress_counts`, `progress_rules`, `rebuild_progress`, `my_progress`, `teacher_students`, `teacher_new_season`, `my_home_page`, `settings_of`): never re-create them. Points, achievements, switches, New Season and "last played" go through `hub_games` hooks ([5-server-and-saving.md](5-server-and-saving.md)). If one truly needs a change, edit it in place with exact text edits that each match once (copy `20261020000100_game_hooks.sql`), as its own PR.
- **Functions a game adds a block to** (`teacher_foundational_class`, `teacher_progress_other_games`): copy the **newest** body (`grep -l "function public.<name>" supabase/migrations/*.sql | tail -1`), add only your block, and check no open PR is changing the same function.
- **`app_settings`:** add columns only (`alter table public.app_settings add column <id>_… not null default …`). Write `teacher_set_<id>(…, target_class uuid default null)` with `require_settings_target()`, as `teacher_set_marble_maths` does. Every save names a class: a null class is refused ("Pick a class first."), and the browser save helper takes `classId: string`.
- **Shared tables** (`fact_answers`, `scored_games`, `achievements`, `maths_focus_results`): write only through their functions (`record_fact_answers` via `recordMathsAnswers`, `add_game_points`). Never alter their columns.
- **Local database:** never `supabase db reset`. Test on a throw-away copy: `scripts/scratch-db.sh <name>`, `scripts/scratch-test.sh <name> <file>`, then drop it.

## The game definition does the wiring

Don't edit the Dashboard or Teacher page. Your `GameDefinition` (`src/games/types.ts`) says:
- `group`: `'foundational'` for every early-years game (ages 5 to 7, James 4 Nov 2026), else `'no-maths' | 'easy-maths' | 'complex-maths'`.
- `kind`: which home page side-menu type it is listed under (James, 20 Dec 2026), by how it PLAYS: `'early'` (every foundational game), `'build'` (build, grow, save up), `'race'` (race, fly, drive), `'action'` (fight, explore, survive), `'puzzle'` (puzzles and calm games), `'board'` (board and card games). Left out, it is guessed from `group` (src/games/kinds.ts).
- `teacherSwitch: true` when teachers can switch it off: the card shows only while the class's `<id>_enabled` column is `true` (the home page reads every switch in one request, `src/data/classSwitches.ts`; for another page use `useGameSwitch('<id>')`). No hook to copy. `src/games/<id>/switch.ts` keeps only the code switch (`myGameOn()`).
- `teacher` (`TeacherContract`): `switch` or `maths` (each with an `about` line) or `useSummary`, lazy `Settings` and `StudentPanel`, and optionally `studentSummary`, `hardest(classId)`, `alerts(classId)`, `progressColumns` ([2-steps-and-progress.md](2-steps-and-progress.md)). `SeasonPanels` adds season resets. Copy `src/games/toonflap/teacher.ts` or `src/games/weka/teacher.ts`.
- `colours` (a two-stop gradient that keeps white text readable) and `Icon` (an SVG component).
- A season strip on the home page is not a hook (it lives in `Dashboard.tsx`, `my_moves_left()`, `my_home_page()`): ask James, its own PR.

## The teacher switch

A game with an on/off switch for teachers adds exactly these. Nothing else needs editing by hand: the Games tab count and section buttons, game sets, the school's New class settings and the "Changed by" lines all read them.
- Column `<id>_enabled boolean not null default true` in the migration (new games start on for every class, James 11 Nov 2026; `school_defaults.test.sql` checks the default). Name it `<id with - as _>_enabled` so the change log finds it.
- `hub_games.switch_column = '<id>_enabled'` in the game's `hub_games` row ([5-server-and-saving.md](5-server-and-saving.md)). `teacher_set_games`, `admin_set_school_default` and game sets accept only these columns.
- The hub file (`GAME_SWITCH_COLUMNS` follows it).
- `teacher.switch` in the GameDefinition with an `about` line, and the server check in the edge function (`settings_of`): refuse while it's off.
- Limited turns a day: `dailyLimit` in the hub file, and the two database edits ("The hub file"); the server reads the day with `turnDay`. The teacher's Reset my turns follows `hub_games` (plus `turns_reset_fn` for a count kept in the save): don't edit `teacher_reset_my_turns()` for a new game.
- A shop that could have a cheaper day: `DISCOUNT_GAMES` in `shared/discountDay.ts` and the list in `teacher_set_discount_today()`; the server reads `discount_days` from `settings_of` and sets the price itself (Archery: `onDiscount` in `shared/archery/shop.ts`). The Today page's Discount day panel follows `DISCOUNT_GAMES`.

## Reuse, don't copy

- `useAuth()` (`src/auth/AuthContext`): `profile.id`, `profile.display_name`, `profile.role`.
- `QuestionModal` (`src/maths/QuestionModal.tsx`) for every maths question pop-up (`PracticalAsk` for a practical one): typed answers, choices, decimal key, fractions, screen-reader text. It takes the keyboard the moment it opens, wherever the focus is (digits, Backspace, Enter; 1 to 4 pick a choice; Esc closes when allowed) and keeps those keys from the game behind (`src/maths/questionKeys.ts`). Never build your own question box, add your own key handling for it, or ask pupils to click it first; pause the game's own keys while it is open.
  It also feeds the ladder pop-ups (`src/maths/LadderCheer.tsx`, `ladderWatch.ts`, 5 Dec 2026): halfway, ticked off, secure and fluent cheers at the top of the screen between questions, mounted once in `App.tsx`. A game gets them free by passing questions with their `factKey`; don't build its own.
- `readSettings()` (`src/data/classSettings.ts`) for switches (one read per class, kept 10 s; call `forgetSettings()` after a teacher save); `fetchMyFocus()` (`src/data/focus.ts`) only if the browser needs the focus.
- `askGameFunction` / `callGameFunction` (`src/lib/gameFunction.ts`) to call your server function ([5-server-and-saving.md](5-server-and-saving.md)).
- `pollEvery` / `gated` (`src/lib/calls.ts`) for anything that repeats a server call or save.
- `AvatarImage` (`src/avatar/`), `useSound()` / `playSound()` (`src/sound.tsx`, `src/games/sounds.ts`), `MuteButton`. A sound made in the browser (Web Audio) uses `sharedAudio()` (`src/lib/audio.ts`): one player for the whole site, woken on the first tap so iPads play it. Never `new AudioContext()`.
- `turnDay` / `turnsLeft` / `turnsToday` (`shared/unlimited.ts`) for daily turns ([1-design.md](1-design.md) question 3).
- Screen stays on: `useKeepAwake()` (`src/lib/keepAwake.ts`, Screen Wake Lock) is already called by `GamePage`, the classmate game pages, Training, Century Club and the teacher Class Live page, so a game on those routes needs nothing. A game page on a new route calls `useKeepAwake()` once at its top; never ask `navigator.wakeLock` yourself.
- A Class Live pad's maths question: `useLiveQuestion` (`src/games/classlive/liveQuestion.ts`), with the rules in `shared/classlive/question.ts` (times out after 90 s, closes when the pad no longer needs it, answers again after a busy reply). Never hold the question in the pad's own `useState`. Copy `GhostPad.tsx`.
- `speak(text, clipFolder, onEnd)` (`src/speech.ts`): start the answer clock in `onEnd`. `JUNIOR_QUICK_MS` (`shared/juniorQuick.ts`) for ages 5 to 8.
- The game kit: `shared/kit/` and `src/kit/`, catalogue in [src/kit/README.md](../../src/kit/README.md). Copy a game only for what the kit lacks, and keep game words out of that logic.
- Server: `_shared/admin.ts` (`admin`, `rpcCaller`, `serverKey`), `_shared/settingsOf.ts` (`settingsReader`), `_shared/signIn.ts` (`userIdFromToken`), `_shared/recordAnswers.ts` (`recordMathsAnswers`), `_shared/stamp.ts`, `_shared/limits.ts`, `_shared/http.ts`, and `shared/maths/serverQuestions.ts` (`seededRandom`, `publicQuestion`).

## Junior teacher parts

The junior games' teacher views share one set of parts (`docs/plans/teacher-shared/PLAN.md`, 30 Nov 2026):
- **Games tab line:** one database call for every junior game, `teacher_junior_classes(target_class)`. A new junior game adds its block to the newest body of that function (copy it whole, `create or replace`, add only your key) and its id to `JuniorGame` in `src/data/juniorClasses.ts`; its `fetch<Game>Class` reads `juniorClass(classId, '<id>')` (copy `src/data/weka.ts`). Don't write a `teacher_<id>_class` function.
- **Panel:** `src/teacher/junior/<id>.tsx`, built from `src/teacher/junior/parts.tsx` (copy `weka.tsx`), not a new `src/pages/Teacher<Game>.tsx`.

## Looking like the hub

The site look lives in `src/styles.css` (school-red page, soft pink cards, navy buttons, system fonts). Sit inside it:
- Colour tokens for text, panels and edges: `var(--ink)`, `--ink-soft`, `--surface`, `--card`, `--line`, `--brand`, `--focus`, `--won`, `--lost`, `--radius`, `--shadow`, `--display`. Your own colours are fine inside the play area.
- Shared buttons: `button` with `button--primary`, `--play`, `--light`, `--light-outline` or `--danger`.
- Prefix every class of your own (`.tf-`, `.wk-`). Never style a bare element or shared class (`.button`, `h2`, `.panel`).
- Targets at least 44 px, contrast at least 4.5:1, visible `:focus-visible`, focus moved to each new screen's heading, `prefers-reduced-motion` respected.
- Words: short, kind, plain. Never show a pupil's year level ("Year 3 skill") or anyone else's maths results.

## Full window: the default for every new game

James, 18 Nov 2026: Star Trader "looks amazing because it takes up the entire screen". Every new game is built that
way from the first screen, not fixed later. The hub's colours and buttons above still apply to text and buttons; the
red page and hub bar just don't show while the game is open.

- **One full-window layer** wraps every screen: `position: fixed; inset: 0; z-index: 40; overflow-y: auto;
  overscroll-behavior: contain;` with the game's darkest colour as its background, so nothing of the hub shows through.
  No frame, border, rounded corners or narrow `max-width` on it (`.cq-window` in Clans is the pattern to copy).
- **Paintings fill the window:** every stage, fight, map and place is `100dvh` tall and edge to edge (`object-fit:
  cover`). Size things from the whole `100dvh`, never `100dvh - <hub bar>`, and don't use `useFitBelow`.
- **A map with labels at fixed spots** keeps its 16:9 "paper" so labels stay on their buildings, with a blurred copy
  of the picture behind it filling the edges (Dragon's `.lord-map__paper`, Clans' `.cq-town__paper`).
- **Text screens** (lists, tables, settings) sit in a readable column in the middle of the layer.
- **⌂ Hub and sound** sit on the main screen's painting, because the hub bar is hidden: copy
  `src/games/lord/HubButtons.tsx` into your folder (a plain `<a href="#/">` link and a `useSound()` toggle) and style it
  with your own button class.
- **Phones:** below about 760px wide nothing scrolls sideways and nothing important is cut off. To go edge to edge from
  inside a padded column, use negative margins equal to the padding, not `100vw`/`100cqw` (they include the scroll
  bar and make the page scroll sideways).
- **Way round on phones:** if play is cramped on an upright phone (side-on scenes, wide boards, builder toolbars), put
  `<TurnPhoneCard want="landscape" game="<id>" />` from `src/components/PhoneKit.tsx` beside the game (for an iframe game,
  next to the `<iframe>`). It shows only on a phone held the wrong way, with "Turn it for me" on Android and "Play anyway".

[docs/FULL-WINDOW.md](../FULL-WINDOW.md) has the details, gotchas and CSS for each of these (it was written to convert
old games; steps 3 to 7 apply as written to a new one).
