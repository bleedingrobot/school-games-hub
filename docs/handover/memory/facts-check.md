---
name: facts-check
description: Basic facts check (same 24 facts every 4 weeks in Training, Progress tab panel) LIVE 15 Nov 2026 (PR #503); how to read the results
metadata:
  type: project
  modified: 2026-11-15T00:23:11.006Z
---

James asked 15 Nov 2026 NZ whether basic facts are really improving. Coordinator found Training data flat (91.7%→91.0% right, 4.1 s→4.1 s), but Training is adaptive and data only starts 17 Oct, so no fair before/after. James said yes to a proper measure.

LIVE 15 Nov 2026 NZ (PR #503, plan docs/FACTS-CHECK-PLAN.md): Year 3+ pupils get a "Facts check" before Today's session in Training when never done or last ≥28 days ago. Same 24 facts (16 ×, 8 ÷), version 1 (`CHECK_VERSION`; never edit the set in place). Headline measure = "quick" facts (right with <3.5 s thinking after typing time). Table `facts_checks`; teachers see first vs latest per pupil on the Progress tab. Counts as a Training session for the games gate.

**How to apply:** first comparisons possible from ~13 Dec 2026 (4 weeks after baselines). To answer "are facts improving", compare each pupil's first and latest check in `facts_checks` (same version). Later ideas: early-facts version for Years 0-2, per-class switch.

**Interim check 27 Nov 2026 NZ:** 87 baselines (Y4 30, Y5 28, Y6 29), avg 8.7/24 right, 5.0 quick (Y4 5.4/1.7, Y5 7.1/3.8, Y6 13.7/9.6); no retests yet, due 13-24 Dec (some may fall after term ends). Training (training_answers, 33.9k answers, 163 pupils) same pupil + same fact: quick 72.7% first day seen -> 82.2% by 5th+ day, right 90.5% -> 93.5%. Dose: pupils with ~5 training days gained -2 pts quick (9/23 improved); ~13 days +11 (21/23); ~22 days +6 (20/22). Training ~91% right vs check 36% = Training serves mostly known facts.

**Retest week LIVE 27 Nov 2026 NZ (PR #930):** James: school ends before 13-24 Dec, so `CHECK_CONFIG.retestRounds` = 30 Nov 2026 NZ; pupils whose last check is before it and >=7 days old are due again (browser-side `retestRoundDue` in src/data/factsCheck.ts). Everyone due by Thu 3 Dec. Compare first vs latest checks from ~4 Dec; expect smaller gains (1-2 week gap).
