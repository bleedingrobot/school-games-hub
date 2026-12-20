---
name: live-deploy-pipeline
description: How migrations/functions go live: GitHub Actions on merge (PR #87), sped up and made catch-up-safe 4 Nov (PR #203); hold list, destructive marker
metadata:
  type: project
  modified: 2026-10-29T16:45:42.023Z
---

28 Oct 2026 (PR #87, branch claude/project-thread-cyxqhh): "Test and publish" on push to main runs checks → `scripts/apply-live-migrations.sh` (Management API, applies every migration not in `supabase_migrations.schema_migrations`) → deploys functions whose `supabase/functions/<name>/index.ts` changed → publishes site. Repo secret `SUPABASE_ACCESS_TOKEN` added by James 28 Oct; test run reached Supabase OK. DB + site checks also run on every PR.

- Live history was filled in 28 Oct 2026 (71 rows, created_by 'history-fill 28 Oct 2026'); only `20261028000400` (Dragon school season) is not applied and is listed in `supabase/migrations-on-hold.txt`.
- Destructive lines at line start need `-- live-ok: destructive` in the file, added only after James's card OK.
- If anyone applies a migration by hand, they must also insert its history row, or CI applies it again.

- 4 Nov 2026 (PR #203): faster pipeline. Tests split across 4 machines (PR checks ~1m45s, were ~4.5m). `scripts/ci-changes.sh` decides: notes-only (docs/, top-level .md) skips checks and publish; db checks only when supabase/migrations|tests|config or workflows changed. Test and publish diffs from the **last green publish** (not the push's `before`), so dropped/cancelled/failed runs are caught up by the next run (fixes the PR #100 lost-function gotcha). Threads run `npm run test:changed` (vs origin/main) locally, not test:all.

**How to apply:** don't hand James paste files or Terminal deploy commands once the secret exists; merge and watch the run. Supersedes the paste route in [[supabase-connector-prompts]]. Docs: GAME_DEVELOPMENT_GUIDE.md section 8.

- 4 Nov 2026: a newer merge cancels the running "Test and publish"; the next run still applies the missed migrations (catch-up). Check live with a read-only query on `supabase_migrations.schema_migrations`, not the run's status. Boards/halls are pupils-only from `20261105000400` (PR #210).

- 25 Nov 2026 (PRs #870, #872): built function bundles supabase/functions/*/index.ts are NOT in git any more (gitignored). The publish's functions job builds at HEAD and at the last green publish and deploys those whose build differs; build jobs run build:functions. keep-old-assets fetches 16 at a time (was 3-17 min of every publish, now ~30s). Publish now ~5-7 min end to end.
