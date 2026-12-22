Building or changing a game? Read [docs/game-guide/README.md](docs/game-guide/README.md) first: the rules, the start-to-live checklist, and which part to read next (branches, migration numbers, shared files, maths questions, art and voice, testing and going live).

A new game **adds its own files and edits no shared list or total**: `shared/<id>/hub.ts` puts it in all of them ([docs/game-guide/3-files-and-clashes.md](docs/game-guide/3-files-and-clashes.md) "The hub file"). So games are built, checked and merged side by side.

Hiding, removing or deleting a game? Follow [docs/game-guide/10-removing-a-game.md](docs/game-guide/10-removing-a-game.md): James picks the level on a card, and deleting pupils' data needs his yes first.

Adding, changing or taking off a maths ladder skill? Follow [docs/game-guide/ladder-skills.md](docs/game-guide/ladder-skills.md): James picks the skills from example questions before anything is built, and `scripts/ladder-guard.test.ts` fails on any ladder change until the PR says what it does to pupils and `npm run ladder:lock` is run.

Merging to main (many threads merge at once, and every red "Test and publish" emails James):
- A PR that only adds a new game's own files (its migration too) merges as soon as its checks are green: no turn to wait for, no update from main. Publishing queues by itself and takes everything merged since the last run.
- If your PR changes shared code (types, `src/maths/`, shared components, `shared/` outside one game's folder) or re-creates a shared database function, those go one at a time: update it from main right before merging and merge only once its checks are green again. Two PRs that each pass can still break the build together.
- Nothing merges while the newest "Test and publish" on main is red.
- After merging, check that your "Test and publish" run on main went green before saying it's live. Flaky tests and Supabase hiccups are retried automatically (vitest `retry` on CI, retries in `scripts/apply-live-migrations.sh` and the function deploy), so a red run is a real problem: fix it first, before anything else merges.
- Never fix a flaky test by raising the retry count; make the test wait properly (see docs/TESTING.md).
- Never commit a server function bundle (`supabase/functions/<id>/index.ts`): it is built and deployed by "Test and publish" and is in .gitignore. If merging main gives a conflict on one, `git rm` it.

Never write a real pupil's name, login or email in the repo, a commit message or a pull request (made-up names in tests are fine). Who a hand-given title, take-back or exemption went to stays in the database.

Moved from another Claude account (20 Dec 2026)? Standing rules, open work, all old project memory notes and the open source games research are in [docs/handover/README.md](docs/handover/README.md).

The live site is **https://gameshub.nz**, served from Cloudflare (Workers static assets) since 20 Dec 2026; the old `bleedingrobot.github.io/school-games-hub/` address only redirects there and must keep doing so (printed QR badges carry it). Check live work on gameshub.nz. Plan and limits: [docs/plans/site-to-cloudflare/PLAN.md](docs/plans/site-to-cloudflare/PLAN.md).

Maths MMO (Number Valley, RPG-JS v5 on Cloudflare): plan in [docs/plans/mmo/PLAN.md](docs/plans/mmo/PLAN.md); the prototype in `mmo/` has its own package.json and is outside the site build, typecheck and tests.
