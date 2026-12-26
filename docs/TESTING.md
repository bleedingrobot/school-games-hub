# Testing: keep new tests few

This is a small school website run by one teacher. Every test has to be kept working by whoever changes the code next, so a
test costs time forever. The aim is **a few tests that would catch a real problem for a pupil or a teacher**, not proof that
every line works. On 11 Nov 2026 James chose to cut the suite to these budgets (PR #411 and its follow-up): about 6,700 tests became
about 570, and a full run on one machine went from 4.5 minutes to about 1. Keep it there: a PR that pushes an area over its
budget deletes a weaker test to make room.

## How many

- **An older-pupil game gets at most 8 tests** in total, across its rules, screens and server function (copy Kingdom
  Keeper: 3 rule tests, 3 server tests, 2 screen tests).
- **A junior (Foundational) game gets at most 8 rule and server tests, plus the voice-lines test (`voiceLinesSuite` from
  `src/kit`) and up to 4 screen tests**: the help ladder, the guided first go, the finish card and the show-why mistake
  screen, because those screens are where junior games break (copy Weka). James chose this on 11 Nov 2026.
- A change to an existing game normally adds **none** (change the tests that are there if behaviour changed), and at most 2.
- A bug fix may add **one** test, only if the bug could quietly come back and would hurt pupils (wrong marking, lost saves,
  someone seeing another school's data). Otherwise fix it and move on.
- **Class Showdown** (`showdown`, a live whole-class game with four modes) gets 12: 4 rule tests, 4 server tests, 4 screen tests (23 Nov 2026).
- **Class Live** (`classlive`, the whole-class live games) gets 27: 8, plus 2 for Hearthlight (`shared/classlive/hearth.test.ts`: a server test and a relay test, 18 Dec 2026), plus 2 (a rules test and a server test) for each of the six map games Floor is Lava, Musical Thrones, Colour Clash, Ghost Tag, Shark Bay (James, 25 Nov 2026 NZ) and Saboteur Crew (docs/CREW-PLAN.md), plus 2 for the Cloudflare pilot (`shared/classlive/edge.test.ts`, 26 Nov 2026), plus 1 server test for Real-life Four Corners and 1 for Maths Mingle (`shared/classlive/jail.test.ts`, 27 Nov 2026), plus 1 server test for Rocket Relay (`shared/classlive/rocket.test.ts`, 27 Nov 2026), plus 1 server test for Stand Up If (`shared/classlive/stand.test.ts`, 29 Nov 2026), plus 1 server test for Heads Up Numbers (`shared/classlive/headsup.test.ts`, 29 Nov 2026), plus 1 server test for Code Hunt (`shared/classlive/hunt.test.ts`, 16 Dec 2026), made room for by folding the two Mystery Mural tests into one.
- **Site areas** (not games): `shared/maths` + `src/maths` 33 (27, plus 1 for Help me cards and 1 for question pictures 26 Nov 2026, plus 2 for the Year 7-8 notation and question pictures and 2 for the Year 7-8 skills and Stop at Year 6, 24 Nov 2026), `src/pages` 29 (25, plus 4 for the profile page, 12 Nov 2026), `src/teacher` 29 (plus 1 for the question feedback tweak list, 26 Nov 2026, plus 1 for the Help me panel, 26 Nov 2026, plus 1 for the basic facts check panel, 15 Nov 2026, and 1 for the Year 7-8 Taught switches, 25 Nov 2026), Training 10 (8, plus 2 for the basic facts check), `src/data` 21 (plus 1 for the junior games' one class call, 30 Nov 2026),
  `supabase/functions/_shared` 10, `src/components` (with theme, avatar, speech) 8, `src/App.test.tsx` 6, `src/literacy` 23 (8, plus 5 for each of the three word games, 26 Dec 2026).
- **Waiting in screen tests:** `findBy`/`waitFor` wait up to 5 seconds (`src/test-setup.ts`), so a lazy page loading on a
  busy machine doesn't fail. Don't lower it per test. A test that starts a background import must let it finish before it
  ends, or the file fails with "Vite module runner has been closed" (see `src/pages/LobbyNonMaths.test.tsx`).
- A screen test that waits on the game's own pauses (voice lines, a hand that appears later) uses `fastClock()` from
  `src/fastClock.ts` (copy `src/games/weka/wekaGuide.test.tsx`): the clock runs 20 times faster.
- No slow tests: every test should run in well under 2 seconds. Bot-against-bot or play-to-the-end runs belong in
  `scripts/<game>-sim.mjs`, run by hand when tuning. `vitest.slow.ts` lists slow files for `npm test` to skip; it is empty now, keep it so.

## What is worth a test (in this order)

1. **The server protecting pupils and fairness.** A wrong answer is marked wrong, a save sent twice counts once, another
   student's game or seed is refused, a pupil who isn't signed in gets nothing. One test can check several refusals.
2. **Maths a pupil would see.** Answers are right and questions make sense, checked across many seeds in one test.
3. **A game's main rule**, when a mistake would be invisible until a pupil complained (scoring, winning, legal moves).
4. **One test for a new screen**, only if the screen is complicated: it opens and the main button works.

## What is not worth a test

Wording and labels, colours and styling, tuning numbers, config restated in a test, every edge case of one function, simple
helpers, "renders without crashing" for simple screens, and anything a quick look in the browser shows. Check those by
looking, not with a test.

## Tests never call the live server

`src/test-setup.ts` answers every request to `*.supabase.co` itself with the same "not signed in" reply the live project gave (and
a live-updates socket there never opens), so a screen test that forgets to fake a data call sends nothing. Before 24 Dec 2026 such
tests made about 41,000 refused calls a day to the live project. Fake the data module (`vi.mock('../data/...')`) as before; a
test must never depend on what the live server says.

## Shared checks (don't duplicate them)

- `scripts/migrations.test.ts`: no two migrations share a number.
- `scripts/test-budget.test.ts`: fails the PR when a game or site area goes over its budget below (or the whole suite
  passes 700). Over budget: delete a weaker test. Change a number there only when James agrees a new budget.
  James, 18 Dec 2026 NZ: each new game adds 5 to the whole-suite cap. The test works that out from the hub files
  (`shared/<id>/hub.ts`), so a new game changes no number.
- Server function bundles (`index.ts`) are not in git since 25 Nov 2026: the checks' build job runs
  `npm run build:functions`, and the publish deploys each function whose build changed.
- The database checks in `supabase/tests/database/` (pgTAP, run by CI on a fresh copy) are the security checks for pupils'
  data. A new game writes one file checking the four things in the development guide (section 7), and no more.

## Before you finish

`npm run typecheck`, `npm run test:changed` and `npm run build`. `test:changed` is `scripts/ci-tests.sh origin/main`, the same
selection CI uses: the test files your changes import (vitest `--changed`), plus the ~40 tests that read files from disk
(migrations, voice lines, pictures, the test budget, the ladder guard), which always run.

**CI runs only affected tests too (21 Dec 2026, Actions minutes cost too much).** The pull request's "Site checks" and
"Test and publish" both use `scripts/ci-tests.sh`, on one machine. A change to package-lock.json, vite.config.ts,
vitest.slow.ts, src/test-setup.ts or a tsconfig runs every test. The weekly "Full tests" run (Sunday ~9pm NZ,
`.github/workflows/full-tests.yml`) runs all of them. So a test that depends on a file it doesn't import (reads it
from disk) must use `readFileSync`/`readdirSync`/`existsSync` by name, or it only runs weekly. `npm run check` still runs
everything locally if you need it. If a test fails because you changed behaviour on
purpose, change or delete the test. Don't add a second one beside it.

## When a test worker dies

"Worker exited unexpectedly with exit code 1" on 22 Dec 2026 meant a website test worker ran out of memory: each test file leaves some behind, and GitHub's machines give a worker about 2.3 GB. `vmMemoryLimit` in `vite.config.ts` replaces a worker at 1 GB; it only works at the top level of `test`, not inside a project. `scripts/ci-tests.sh` prints the real reason if a worker dies, and the biggest worker's memory at the end of each run.
