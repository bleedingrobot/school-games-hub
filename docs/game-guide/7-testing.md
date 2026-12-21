# 7. Testing and checking the screens

## Tests

- **How many:** [docs/TESTING.md](../TESTING.md) "How many" is the rule (older and junior games differ). `scripts/test-budget.test.ts` enforces it: a new game id gets 8 unless it's added there (junior games: add the id to `JUNIOR`). The database test file doesn't count. Whole suite: each new game raises the cap by 5 (James, 18 Dec 2026): add 5 to the total in `scripts/test-budget.test.ts` and docs/TESTING.md in the game's PR.
- **While you work:** `npx vitest run shared/<id> src/games/<id> supabase/functions/<id>`.
- **Before the PR:** `npm run typecheck`, `npm run test:changed` (it also runs the test-budget check, the most common PR failure) and `npm run build`. Don't run `test:all` locally. The PR's Site checks run the same selection as `test:changed` (`scripts/ci-tests.sh`); every test runs weekly ("Full tests"). A busy-machine timeout that passes alone with `--testTimeout=30000`: say so in the PR.
- **A test still sees an old file list** (the home-card check in `src/games/art.test.ts` after moving a card into `src/assets/home/`): vitest keeps a module cache that doesn't notice a file added to an `import.meta.glob` folder. This hit a dozen games after merging `main`. `rm -rf node_modules/.vitest-cache node_modules/.vite node_modules/.vite-temp` and run again. CI starts fresh, so it never hits this.
- **Date or time tests** ("Today", weekends, midnight) pin the clock.
- **Server function:** logic in `handler.ts` with the database passed in, so `handler.test.ts` runs without Deno or a database. No "index.ts is up to date" test: the bundle is built by the publish (and by the checks' build job), not kept in git.
- **Database:** `supabase/tests/database/<id>.test.sql` (pgTAP; copy `supabase/tests/database/weka.test.sql` or `toonflap.test.sql`). Check: pupils can't read the server-only tables (42501), can't call the server-only functions, see only their school, and a save sent twice counts once. A database test that counts points or achievements after inserting `scored_games` rows gives a different answer out of school hours (homework achievements): disable the trigger first, `alter table public.scored_games disable trigger homework_when_scored;` (as `progress_access.test.sql` does). Adding achievement types changes the count in `progress_access.test.sql`: update it. Every new function granted to `authenticated` must be added to the allow-list in `security.test.sql` ("signed-in users can call only this list of functions"), or the Database checks fail. Run it on a throw-away copy: `scripts/scratch-db.sh <id>`, then `scripts/scratch-test.sh <id> supabase/tests/database/<id>.test.sql`, then drop the copy. The PR's Database checks run every file on a fresh copy. In a cloud container with no docker running, start it with `dockerd > /tmp/dockerd.log 2>&1 &`, then `SUPABASE_INTERNAL_IMAGE_REGISTRY=docker.io npx supabase db start` (ghcr.io's file hosts are blocked from the container) and `npx supabase test db supabase/tests/database` run every migration and test as the PR does. New class quests change the count in `class_quests_more.test.sql`. Don't name a function parameter `time` (or another type name): Postgres reads it as the type and the migration fails.

- **Shared counts clash when games merge together** (the most common red PR in Dec 2026): `src/games/registry.test.ts` lists (ordered by `order`, and switched-on games sort first), `shared/quests/kinds.test.ts`, `class_quests_more.test.sql`, `progress_access.test.sql`, the `security.test.sql` allow-list, `src/news/hubNews.ts`, `docs/quests-art/config.json`. Merge `main`, take main's side, re-add your lines and re-count. Pick an `order` nobody has taken (two games once both took 590). Auto-merge (`pulls/<n>/ccr/auto_merge`) helps once the checks are green.
- **Unwinnable levels:** before going live, run a bot or a pure check over every level the original ships (Klepto's `canTakeAllLoot`, `public/catduck/src/simulate.js`, Cranky's search for a winning shot). James found three games he couldn't win.

## Trying it

- **Locally in the real site:** code switch on only on your computer: `const ON = false; export const myGameOn = () => ON || import.meta.env.VITE_<ID>_ON === 'true'` (copy `src/games/weka/switch.ts`), and `VITE_<ID>_ON=true` in `.env.local`. It talks to the **live** project, so save no test data there.
- **Preview without sign-in:** `preview/<id>/main.tsx` with a fake pupil and a trial backend that runs your `shared/` rules in the browser (copy `preview/toonflap/`), built with `PREVIEW=<id> npx vite build --config vite.game-preview.config.ts` (no config file of your own; an unusual one goes in `SPECIAL` there). It must never call the live server: give it a fixed fake focus and facts. Publishing it as a private Artifact works well for James to try on his phone.
- **Simulator** (balance games): `scripts/<id>-sim.mjs` plays thousands of games with the shared rules.

- **From the cloud container:** gameshub.nz and supabase.co are blocked, so check live tables, achievements, quests and the migration history with the Supabase connector. WebGL screenshots in headless Chromium need `--use-angle=swiftshader --enable-unsafe-swiftshader` and long waits (20 to 30 s).

## Screen checks: phone, iPad and laptop

Screenshot every screen of the game (home, a go, right, wrong and show-why, help, guide, finish) at these sizes, look at each one yourself, and fix anything cut off, overlapping, too small to tap or off screen. Every screen is full window ([3-files-and-clashes.md](3-files-and-clashes.md) "Full window"): no hub bar or red margin showing, paintings edge to edge, and nothing scrolls sideways (`scrollWidth <= clientWidth` on the layer):

| Device | Size |
|---|---|
| Classroom Chromebook / laptop | 1366 × 640 |
| iPad landscape / portrait | 1024 × 768, 820 × 1180 |
| Phone landscape / portrait | 844 × 390, 390 × 844 |

```js
// node shots.cjs  (the preview or dev server running on localhost:5173)
const { chromium } = require('playwright');
const sizes = [[1366, 640], [1024, 768], [820, 1180], [844, 390], [390, 844]];
(async () => {
  const browser = await chromium.launch();
  for (const [width, height] of sizes) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto('http://localhost:5173/#/<id>');
    await page.screenshot({ path: `/mnt/project-files/<id>/${width}x${height}-home.png` });
    await page.close();
  }
  await browser.close();
})();
```

James doesn't need to approve screenshots. Keep them in `/mnt/project-files/<id>/` so a later thread can compare.

**A new game folder doesn't show in `registry.test.ts`?** Vitest keeps transformed files in `node_modules/.vitest-cache`, keyed by the file's text, so `registry.ts`'s folder search (`import.meta.glob`) can be an old list after another game's folder arrives with a merge. Delete `node_modules/.vitest-cache` and run the test again before changing any list. CI starts fresh, so it always sees every folder.

**A 3D game on WebGL in headless Chromium** (Deep Salvage, Babylon.js): launch with `args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']`; it draws, but slowly, so wait 20 to 30 s for a scene and use `waitForTimeout` rather than `waitForSelector`.
