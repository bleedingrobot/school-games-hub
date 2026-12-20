---
name: cloudflare-move
description: Cloudflare: 27 Nov full-move research (stay hybrid); 2 Dec plan to move ALL multiplayer play (docs/plans/cloudflare-move/PLAN.md, C1-C9); ALL Class Live + Showdown on Cloudflare for every teacher 2 Dec (PRs #1118-#1120)
metadata:
  type: project
---

27 Nov 2026 NZ James asked if moving everything to Cloudflare is cheaper. Research only, nothing built. Page: https://claude.ai/artifact/7HpbCEeXCN2PSPFubU8anF

- Today ~US$30/mo (Supabase Pro $25 incl. Micro + Workers Paid $5). Full Cloudflare ~US$5-8/mo, saving ~$25/mo (~$300/yr). Saving only lands at the very end (Pro is flat, Free plan unfit).
- Why it's big: ~1,100 PL/pgSQL functions (322 site rpc calls) D1 can't run; 222 tables, 278 migrations ~58k lines; RLS -> Worker checks; Google + QR badge auth rebuild; 15 realtime channels -> DOs; 21 pg_cron jobs -> Cron Triggers; 41 edge functions. Estimate 6-10 weeks, high risk.
- Recommended option B hybrid: Supabase keeps auth/data/logic, Cloudflare takes fast-moving live games (see [[classlive-edge]]) so Micro copes and Small (+$15) isn't needed. Full move only in summer holidays with 2-week Supabase fallback.
- James chose B (stay hybrid) 27 Nov 2026 5:43pm NZ. Related: [[supabase-bill]], [[db-crash-26nov]].

2 Dec 2026 NZ: James asked to move all multiplayer play to Cloudflare for every teacher (Class Live + other multiplayer that benefits). Plan docs/plans/cloudflare-move/PLAN.md (stages C1-C9). C1 (corners, thrones, lava, crew -> EDGE_LIVE after full-class tests) + C2 (game opens on school server if Worker's `/` doesn't answer in 1.5 s, `EdgeServices.up`) merged PR #1118. C3 = James class-tests Shark Bay + Colour Clash, then EDGE_LIVE. C4 = room pushes RoomView (`rv`/`rvn` on EdgeSync, `useEdgeView`) so pads look every 8 s not 2 s (set-time games keep 2 s); non-moving games on EDGE_TRIAL. Non-Class Live: James chose "Showdown only" 2 Dec 2026 (Class Showdown moves; Iron Thunder race plan left as is; chess, 101, Power Clash, duels etc. stay on Supabase). Remove school-server paths only after asking James.
- 2 Dec 2026 5:36pm NZ James: "cant you just move them all now?" -> every Class Live game + Class Showdown in EDGE_LIVE, EDGE_TRIAL empty (PR #1120, also C7 Showdown: Worker /sd/<id>, tickets g:'sd'). Next: watch real lessons; C9 removing school-server code needs James's OK. Flaky audio.test.ts 'stars tick' (random, 7<8) seen once in full suite, not from this work.

- Review 3 Dec 2026 NZ (~2am): 5 fixes in PR #1159 (Corners/Shark dice reveal look, stale-sync guard via rvn, scripts/edge-inputs.mjs for Worker redeploy, replaced-socket 30 s wait, sync timeout 1.5 s). No real lesson had run with all games on Cloudflare yet. Left: mid-game outage freezes moving games; Worker deploys drop sockets ~1 s (don't merge edge files in school hours); C5 netstats.
