---
name: site-health
description: Error log from pupils' screens + Admin -> Site health panel (PR #1265, 9 Dec 2026)
---
# Site health (error log)
- James asked 9 Dec 2026 NZ: errors on pupils' screens weren't logged anywhere.
- Browser: src/lib/errorLog.ts (window error, unhandledrejection, CrashScreen crashes, callGameFunction 5xx except 503). Deduped per page load, max 20 per load, batches of 10, never retries. Noise filtered.
- DB: migration 20261209162007_site_errors.sql: site_errors (one row per school+NZ day+error, count, first 30 people), log_site_errors() (60/day per person), site_errors_list(days) school admins only, tidy 30 days.
- Admin page: /teacher/admin/health ("Site health", Maths and insights group), src/teacher/AdminHealth.tsx.
- No vitest added: suite was at the 650 cap; pgTAP site_errors.test.sql covers the server.
