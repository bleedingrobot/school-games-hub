---
name: slowdown-3dec-ci
description: 3 Dec 2026 12:45-1:05pm NZ class slowdown + unmarked answers were caused by CI test runs hitting the LIVE Supabase, plus a migration's schema-cache reload; not the home page
metadata:
  type: project
  modified: 2026-12-03T00:18:19.375Z
---

3 Dec 2026 ~12:45-1:05pm NZ (class of ~37 on). Investigated read-only (James said investigate only, no fixes yet).

- Kids' calls average ~50 ms in minutes with no CI. Every minute a GitHub Actions test run was going (Site checks / Test and publish, 4 vitest shards), ~500 requests with user agent `node` (Microsoft/Amazon IPs, no user, mostly 401s e.g. 186x teacher_class_settings) hit the live API in seconds, and kids' calls jumped to 0.4-46 s. src/lib/supabase.ts uses the real SUPABASE_URL and src/test-setup.ts doesn't block fetch, so tests call live.
- Worst: 1:01-1:04pm NZ. Test and publish for PR #1146 applied migration 20261203124720_trader_quest_hero at 00:02:28-00:03:06 UTC while tests ran; PostgREST's schema cache reload failed (763x PGRST002 "Could not query the database for the schema cache") -> ~200 503s on everything incl. log_questions and my_training_lock.
- Game marking (edge functions) p50 ~250 ms, p95 4-9 s in spikes. log_questions is queued client-side and retried (src/data/questionLog.ts), so those notes aren't lost.
- my_home_page timeouts were a symptom (it's the heaviest call, ~580 ms mean), not the cause.

**How to apply:** for "server slow during class", split edge_logs by user agent first (`node` = CI). James chose "Nothing for now" (3 Dec 2026 1:27pm NZ): no test blocking or merge pause was built; offer again only if lessons slow down again.

Related: [[db-crash-26nov]], [[live-deploy-pipeline]], [[test-suite-health]]
