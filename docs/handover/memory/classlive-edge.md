---
name: classlive-edge
description: Class Live on Cloudflare Durable Objects: Ghost Tag every teacher LIVE (PR #932); every Class Live game + Showdown LIVE for all teachers by 2 Dec 2026 (finished)
metadata:
  type: project
  modified: 2026-11-26T02:53:37.977Z
---

26 Nov 2026 NZ: James asked to try Class Live on Cloudflare Durable Objects "with my log on only". PR #892 (plan docs/plans/classlive-edge/PLAN.md).

- Only James's teacher id e5dfc120-92de-4a09-a3fa-acc400dd4990 (`EDGE_TEACHERS`, shared/classlive/edge.ts) and only Ghost Tag. Everyone else stays on Supabase with the one-live-game lock (PR #891).
- Stage 1 = spots only: pads -> Worker `cloudflare/classlive-edge` (DO `GhostRoom`, locationHint oc) over WebSocket at 10/s; the classlive function syncs roles after each save, reads spots for catches, hands out HMAC tickets (`action: 'edge'`). Questions/answers/catches/points still in Supabase.
- Deploy: "edge" job in deploy.yml; skipped until repo secrets CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID exist (James asked to add them 26 Nov, Workers Paid US$5). Job sets function secrets CLASSLIVE_EDGE_URL/SECRET (secret = sha256 of SUPABASE_ACCESS_TOKEN); if that token changes, run Test and publish by hand.
- LIVE 26 Nov 2026 ~5:15pm NZ: secrets added, Worker at https://classlive-edge.giantjamez-f98.workers.dev (~20 ms from James's Mac). Before/after stats PR #893: table classlive_netstats, card toggle Cloudflare/School server (James only); report /mnt/project-files/classlive-edge/before-after.md. The container's proxy blocks workers.dev: probe via James's built-in browser.
- First comparison 27 Nov 2026 NZ (rooms 62 db, 63 edge, 9-10 players): edge 4x fresher spots (0.1 s vs 0.4 s), 0 DB spot calls, DB calls/min 900 vs 2,150, no 5xx either way. James chose: run one full-class Cloudflare game first (keep Cloudflare picked on his card), then compare again and move all teachers if it holds.
- Next: watch James's first game, then stage 2 (other moving games/teachers), stage 3 (whole session in the DO).

Related: [[db-crash-26nov]], [[ghost-tag]], [[live-deploy-pipeline]]

Smoothing research 26 Nov 2026: /mnt/project-files/classlive-edge/smoothing-research.md. Top picks: catches decided in the Durable Object at 10 Hz with path (swept) checks; draw others ~150 ms in the past and interpolate; send velocity, extrapolate up to 250 ms; instant local "caught" feedback with server confirm; small chaser-favour rule. Nothing built; waiting on James. Comparison page: https://claude.ai/artifact/V8VYiEXpqa8NnNjNcJTSfA (fixed CSV files, rooms 62 vs 63).

Full-class test 27 Nov 2026 12:20 NZ (rooms 64 school server, 65 Cloudflare, 30 kids each): Cloudflare held. Gap p50 101 vs 388 ms, p95 200 vs 518; fresh 6.6 vs 2.1/s; big screen dots 119 vs 43/s; position DB calls 0 vs ~3,800/min; school server didn't stall this time (worst p95 781 ms). Comparison page updated with both tests (test column on every CSV, chart toggle via dash.params test). James chose "Move every teacher now": EVERY teacher's Ghost Tag on Cloudflare LIVE 27 Nov 2026 ~2pm NZ (PR #932, `EDGE_EVERYONE` + `edgeFor()` in shared/classlive/edge.ts; set false to undo). EDGE_TEACHERS (James) keep the "Run it on" compare choice. Set-time games (opened by the DB) still on the school server.

Every moving game, 27 Nov 2026 NZ (James "might as well"): room made game-neutral (PR #937), Four Corners, Shark Bay, Floor is Lava, Musical Thrones, Glitches wired (PR #939), Colour Clash with its paint board in the room (PR #940). All six on `EDGE_TRIAL` (James only, "Run it on" choice on each card). After James class-tests a game, move it from EDGE_TRIAL to EDGE_LIVE in shared/classlive/edge.ts (set-time games then follow too, via `autoEdge`).

UPDATE: by 2 Dec 2026 NZ EDGE_LIVE holds every Class Live game (all 7 moving games, the non-moving ones' room view, and Class Showdown); EDGE_TRIAL is empty. Finished; thread archived 4 Dec 2026.
