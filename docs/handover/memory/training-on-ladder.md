---
name: training-on-ladder
description: Training (basic facts) answers count on the maths ladder + skipped skills shown as "Skipped", PR #1028, 29 Nov 2026 NZ
metadata:
  type: project
  modified: 2026-11-29T07:45:21.995Z
---

29 Nov 2026 NZ: James asked why a pupil (3,217 answers) was nowhere near the end of the ladder. Causes found:
1. Training answers (half of hers) used Training's own records and didn't move the ladder.
2. Placement/tables jump "passed over" 30 skills: they count as behind her but not secure, so the bar showed 16/75 (21%) while she was on skill 47.
3. Right but slow (>5 s, QUICK_MS) answers never move a fact up a box.

James chose: count Training on the ladder, and show skipped skills as "Skipped" (still unticked). Both in PR #1028:
- `supabase/functions/training/ladderCopy.ts` copies mul:/div: answers through `recordMathsAnswers` → `record_training_fact_answers` (migration 20261129203141), which sets `hub.training_copy` so `answer_totals` doesn't double count and Help me doesn't swallow them.
- Migration replays Training answers newer than each fact's games record (dry run: 147 pupils, 22,565 answers).
- Skill map level 'skipped' (↷, hatched) in shared/maths/skillMap.ts; pupil path "Skipped ↷".
- Quick check for skipped skills LIVE (PR #1029, James chose it 29 Nov): `checkState` in shared/maths/ladder.ts, 3 facts all right+quick (no wrongs, box>=1) ticks a passed-over skill (`checked`); 25% of auto questions go to the first open check; any wrong/slow = failed, stays in review. Worked out from records only.
- Placement test = 10 questions, jumps 3 skills per right+quick answer until first miss; the big skips come from the times-table jump rule (22 Oct), not placement.
- Not done / open: the 5 s quick rule (cause 3) unchanged; Training's quick time still raw ms including typing.

Related: [[answer-totals]], [[ladder-y6]].
