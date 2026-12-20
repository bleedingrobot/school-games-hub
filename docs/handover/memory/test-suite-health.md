---
name: test-suite-health
description: Test suite trimmed 11 Nov 2026 (PRs #410-#412): ~570 tests, budgets per game and site area, why CI used to fail at random
metadata:
  type: project
  modified: 2026-11-11T18:40:34.482Z
---

11 Nov 2026 (thread "Fix slow and failing tests"), all merged and live:
- Flaky failures were timing under load, not bugs. PR #410: `src/test-setup.ts` sets RTL `asyncUtilTimeout` 5000;
  Power Clash playToTheEnd uses a time limit. A test that starts a background import must await it before ending
  ("Vite module runner has been closed", see LobbyNonMaths.test.tsx).
- James chose the big trim to docs/TESTING.md budgets. PRs #411 (games) and #412 (site areas): 6,728 tests -> ~570;
  `test:all` 4m24s -> ~68s on one machine; PR Site checks ~1 min (shards 34-51s). `vitest.slow.ts` is empty.
- Budgets now written in docs/TESTING.md (older game 8, junior 8 + voice + 4 screens, Clans 20, Trader 12, site areas).
- Weka and Korora guide tests now run on `src/fastClock.ts` (20x fake clock), 20s -> 2s (PR #413, James chose keep-and-make-fast). Use fastClock for any screen test that waits on game pauses.

- PR #417: `scripts/test-budget.test.ts` enforces the budgets automatically (fails a PR over budget; suite cap 650).

- 12 Nov 2026 (PR #450): main publish failed 7 times in a row because migration 20261112000900 searched my_home_page() for text ending in \n; live function bodies saved earlier can have \r\n line endings. In pg_get_functiondef edits, never put a line ending in the needle.
- 12 Nov 2026: James added a GitHub ruleset on main requiring checks "Site checks passed" and "Database checks passed" (single summary jobs in pr-checks.yml / db-tests.yml). Red PRs can't merge now; don't rename those job names without updating the ruleset.

- 25 Nov 2026 (PR #858): main publish failed 8x in 5 days: 5 flaky screen tests (Weka guide, Star Trader, Dragon Maths), Supabase 502 on migrations, function deploy time-out, one merge race (typecheck). Now: vitest `retry: 2` on CI only; apply-live-migrations.sh retries 5xx (checks history before re-applying); function deploy tried 3x; CLAUDE.md has a merging rule (update from main before merging shared code/migrations). Strict 'up to date' ruleset left off (too slow with many threads); merge queue not available on a user-owned repo.
- 25 Nov 2026 (PR #867): PR Database checks failed when public.ecr.aws said "Data limit exceeded"; db-tests.yml now pulls Supabase images from ghcr.io first (then ecr, docker.io) via SUPABASE_INTERNAL_IMAGE_REGISTRY.

**How to apply:** a new PR keeps its area within budget (delete a weaker test to add one). A random CI failure is most
likely timing under load. See [[live-deploy-pipeline]].
