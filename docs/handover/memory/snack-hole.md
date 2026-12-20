---
name: snack-hole
description: Snack Hole (id snack), hole.io-style maths game from SamadiPour's MIT snack-hole-game: maths, PRs, art
---
James, 18 Dec 2026 NZ: build Citty + Snack Hole from the reuse shortlist (two threads), close to original, improve by painting. Name kept **Snack Hole**.
- Port of github.com/SamadiPour/snack-hole-game (MIT) in src/games/snack/hole/ (README lists changes; 7 CC0 map tracks kept, credited in How to play). Page prefix `.snk-`, game's own UI `.sn-`.
- Maths way A (Cozy Island pattern, shared/snack): overtime (clock hits 0 with food in reach: +10 s), bonus (results card: +25% round cash), shop (every cash buy). Snack stack = 5 questions: 2 pts + 1/right.
- 10 ROUNDS A DAY (James 20 Dec NZ, ~1 month to Tier 10; his save took ~245 rounds): server snack_round, ROUNDS_A_DAY in shared/snack/config.ts; Unlimited today/Double Turns/Reset my turns apply. LIVE PR #1454. Achievements Singularity!/Star Eater (Tier 5)/End of Everything (Tier 10) LIVE PR #1453 (snack_saves.singularities, tier).
- Migration 20261218181002_snack.sql (tables, 8 achievements, Snack Hole Cup trophy at 20 days, quests snack-daily/snack-total sort 356/357). Plan docs/SNACK-PLAN.md, art docs/SNACK-ART-PLAN.md (home card, 7 map postcards, 19 shop icons via hole/art.ts fallback to emoji, trophy, quests).
- LIVE for pupils 18 Dec 2026 NZ: game PR #1426, switch-on PR #1428 (all paintings, What's new), Test and publish green. Screenshots in /mnt/project-files/new-games-18dec/snack/ (for the Citty thread's showcase page). Pulse artifact row NOT added (snack shows as "new: add to list").
- James follow-ups, all LIVE 19-20 Dec NZ: Change map button (#1445), Buy max switch on every shop tab, one question buys all (#1448, #1450), Auto toggle for Vortex/Mega Mouth (#1451), DM tree caps raised EH25/DC20/HS10/QH4/GW10 (#1452). James plays it a lot (teacher save, Tier 8 on 20 Dec). Game spin-off ideas card (Spout Town reverse builder / Number Hole / Hole Battle) still open, nothing built.
- Weak-ish art kept: golden cone has white stripes; speed icon is a plain hole with lines. Leftover C:\Users\Giant\Games Hub/snack-art-wt on JamesGaming (James's gaming PC) is safe to delete.
- Cloud container tips: `dockerd &` then `SUPABASE_INTERNAL_IMAGE_REGISTRY=ghcr.io npx supabase db start` runs every migration; Kokoro installs in ~1 min to ~/kokoro.
