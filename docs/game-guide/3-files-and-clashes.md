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
shared/<id>/                        rules, config (every tuning number), memoryServices, server, tests
src/games/<id>/                     screens, index.tsx (the GameDefinition), switch.ts, teacher.ts, <id>.css, art/, voiceLines.ts, words.ts
src/data/<id>.ts or src/games/<id>/backend.ts    calls to your server function
src/pages/Teacher<Game>.tsx         your teacher panel (older game, only if you need settings)
src/teacher/junior/<id>.tsx         a junior game's teacher panel ("Junior teacher parts" below)
supabase/functions/<id>/            handler.ts, entry.ts, handler.test.ts (index.ts is built by the publish, not in git)
supabase/migrations/<number>_<id>.sql      new files only
supabase/tests/database/<id>.test.sql
preview/<id>/ (built by vite.game-preview.config.ts with PREVIEW=<id>; nothing to add)
scripts/<id>-sim.mjs
docs/<ID>-PLAN.md, docs/<ID>-ART-PLAN.md, docs/<id>-art/, docs/prompts/<id>-*.md
public/voice/<id>/
```

## Shared: one small edit each, at the end, after merging `main`

- `src/games/registry.ts`: **don't edit it.** It finds every `src/games/<id>/index.tsx` by itself. Your `index.tsx` ends with `export default myGame;`, and the definition has `order` (10 more than the highest now; a Foundational game picks a number between the two games its maths sits between, see the comment above `GAMES`) and `on: myGameOn` (your code switch). A Foundational game also goes in `GAME_IDS` (`src/data/foundational.ts`).
- `src/games/registry.test.ts` lists every game's id and group: the PR that turns your code switch on adds your id.
- Your home card picture: two files dropped into `src/assets/home/`, found by name, no code ([6-art-voice-cards.md](6-art-voice-cards.md)).
- `scripts/build-functions.mjs`: nothing to add; `FUNCTIONS` is every `supabase/functions/<name>/` with an `entry.ts`. Never commit a built `index.ts` (it is in .gitignore).
- `package.json`: your scripts at the end of `scripts`. No new dependencies without James (check the licence, pin the version).
- `src/App.tsx`: only for a second page; every game already gets `/#/<id>`.
- `shared/README.md`, `docs/PRIVACY-SUMMARY.md`, `docs/PLAN.md` (migration note), `.gitignore` (`dist-preview-<id>/`): your lines at the end of the right section.
- Add to the lists in `UNLIMITED_GAMES` and `teacher_set_unlimited_today()` if turns are limited ([1-design.md](1-design.md) question 3).
- A junior game: its id in `JuniorGame` (`src/data/juniorClasses.ts`) and its block in `teacher_junior_classes` ("Junior teacher parts" below).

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
- `kind`: which home page side-menu type it is listed under (James, 20 Dec 2026), by how it PLAYS: `'class'` (whole class together), `'early'` (every foundational game), `'build'` (build, grow, save up), `'race'` (race, fly, drive), `'action'` (fight, explore, survive), `'puzzle'` (puzzles and calm games), `'board'` (board and card games). Left out, it is guessed from `group` (src/games/kinds.ts).
- `teacherSwitch: true` when teachers can switch it off: the card shows only while the class's `<id>_enabled` column is `true` (the home page reads every switch in one request, `src/data/classSwitches.ts`; for another page use `useGameSwitch('<id>')`). No hook to copy. `src/games/<id>/switch.ts` keeps only the code switch (`myGameOn()`).
- `teacher` (`TeacherContract`): `switch` or `maths` (each with an `about` line) or `useSummary`, lazy `Settings` and `StudentPanel`, and optionally `studentSummary`, `hardest(classId)`, `alerts(classId)`, `progressColumns` ([2-steps-and-progress.md](2-steps-and-progress.md)). `SeasonPanels` adds season resets. Copy `src/games/toonflap/teacher.ts` or `src/games/weka/teacher.ts`.
- `colours` (a two-stop gradient that keeps white text readable) and `Icon` (an SVG component).
- A season strip on the home page is not a hook (it lives in `Dashboard.tsx`, `my_moves_left()`, `my_home_page()`): ask James, its own PR.

## The teacher switch

A game with an on/off switch for teachers adds exactly these. Nothing else needs editing by hand: the Games tab count and section buttons, game sets, the school's New class settings and the "Changed by" lines all read them.
- Column `<id>_enabled boolean not null default true` in the migration (new games start on for every class, James 11 Nov 2026; `school_defaults.test.sql` checks the default). Name it `<id with - as _>_enabled` so the change log finds it.
- `hub_games.switch_column = '<id>_enabled'` in the game's `hub_games` row ([5-server-and-saving.md](5-server-and-saving.md)). `teacher_set_games`, `admin_set_school_default` and game sets accept only these columns.
- One line in `GAME_SWITCH_COLUMNS` in `src/data/games.ts` (`Games.test.tsx` fails without it).
- `teacher.switch` in the GameDefinition with an `about` line, and the server check in the edge function (`settings_of`): refuse while it's off.
- Limited turns a day: also `UNLIMITED_GAMES` in `shared/unlimited.ts` and `teacher_set_unlimited_today()` (the Games tab's Unlimited today column follows `UNLIMITED_GAMES`); the server reads the day with `turnDay`. The teacher's Reset my turns follows `hub_games` (plus `turns_reset_fn` for a count kept in the save): don't edit `teacher_reset_my_turns()` for a new game.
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
