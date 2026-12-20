---
name: supabase-bill
description: Supabase bill check 26 Nov 2026: Pro + Micro = ~US$25/mo, all usage far under Pro quotas, nothing to trim; Small would add ~US$15
metadata:
  type: project
  modified: 2026-11-26T02:45:19.431Z
---

26 Nov 2026 check (org ytutxhovhqylgscskplb "Douglas Park Games", Pro, one project, no branches):
- Bill ~US$25/mo: Pro US$25 includes US$10 compute credit, Micro costs ~US$10, so compute is free.
- Usage vs Pro quota: DB 121 MB (8 GB disk), storage 42 kB (100 GB), edge function calls ~40k on a school day (~0.9M/mo of 2M), API egress ~80 MB/day measured (250 GB), auth well under 100k MAU.
- Can't see add-ons (PITR, IPv4, custom domain, log drain) via MCP: James checks https://supabase.com/dashboard/org/ytutxhovhqylgscskplb/billing
- Free plan is not a fit: pauses after 7 days idle (school holidays), 500k function calls, Nano compute, no backups.
- Small compute = ~US$15/mo more. James, 26 Nov 2026: decide Micro vs Small AFTER the Cloudflare pilot; stay on Micro till then ([[db-crash-26nov]]).
