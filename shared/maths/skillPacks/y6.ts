/**
 * The Year 6 skills (docs/plans/ladder-y6/PLAN.md) and Year 5 skills (docs/plans/ladder-y5/PLAN.md), card by card, gathered for generated.ts, ladder.ts, slow.ts and
 * skillNames.ts the way y78.ts gathers the Year 7-8 ones. Each card is one file; its rows say where on the ladder they go.
 */
import type { Family } from '../banded';
import { CHANCE_FAMILIES, CHANCE_LADDER, CHANCE_SKILL_KEYS, CHANCE_SLOW_KEYS } from './y6Chance';
import { MEASURE_FAMILIES, MEASURE_LADDER, MEASURE_SKILL_KEYS, MEASURE_SLOW_KEYS } from './y6Measure';
import { NUMBER_FAMILIES, NUMBER_LADDER, NUMBER_SKILL_KEYS, NUMBER_SLOW_KEYS } from './y6Number';
import { SHAPE_FAMILIES, SHAPE_LADDER, SHAPE_SKILL_KEYS, SHAPE_SLOW_KEYS } from './y6Shape';
import { TIME_FAMILIES, TIME_LADDER, TIME_SKILL_KEYS, TIME_SLOW_KEYS } from './y6Time';
import type { Y6Row } from './y6Row';
import { Y5_FRACTION_FAMILIES, Y5_FRACTION_LADDER, Y5_FRACTION_SKILL_KEYS, Y5_FRACTION_SLOW_KEYS } from './y5Fraction';
import { Y5_MEASURE_FAMILIES, Y5_MEASURE_LADDER, Y5_MEASURE_SKILL_KEYS, Y5_MEASURE_SLOW_KEYS } from './y5Measure';
import { Y5_NUMBER_FAMILIES, Y5_NUMBER_LADDER, Y5_NUMBER_SKILL_KEYS, Y5_NUMBER_SLOW_KEYS } from './y5Number';
import { Y4_NUMBER_FAMILIES, Y4_NUMBER_LADDER, Y4_NUMBER_SKILL_KEYS, Y4_NUMBER_SLOW_KEYS } from './y4Number';
import { Y4_FRACTION_FAMILIES, Y4_FRACTION_LADDER, Y4_FRACTION_SKILL_KEYS, Y4_FRACTION_SLOW_KEYS } from './y4Fraction';
import { Y2_NUMBER_FAMILIES, Y2_NUMBER_LADDER, Y2_NUMBER_SKILL_KEYS, Y2_NUMBER_SLOW_KEYS } from './y2Number';
import { Y2_MEASURE_FAMILIES, Y2_MEASURE_LADDER, Y2_MEASURE_SKILL_KEYS, Y2_MEASURE_SLOW_KEYS } from './y2Measure';
import { Y2_FRACTION_FAMILIES, Y2_FRACTION_LADDER, Y2_FRACTION_SKILL_KEYS, Y2_FRACTION_SLOW_KEYS } from './y2Fraction';
import { Y3_MEASURE_FAMILIES, Y3_MEASURE_LADDER, Y3_MEASURE_SKILL_KEYS, Y3_MEASURE_SLOW_KEYS } from './y3Measure';
import { Y1_NUMBER_FAMILIES, Y1_NUMBER_LADDER, Y1_NUMBER_SKILL_KEYS, Y1_NUMBER_SLOW_KEYS } from './y1Number';
import { Y1_OTHER_FAMILIES, Y1_OTHER_LADDER, Y1_OTHER_SKILL_KEYS, Y1_OTHER_SLOW_KEYS } from './y1Other';
import { Y3_NUMBER_FAMILIES, Y3_NUMBER_LADDER, Y3_NUMBER_SKILL_KEYS, Y3_NUMBER_SLOW_KEYS } from './y3Number';
import { Y4_MEASURE_FAMILIES, Y4_MEASURE_LADDER, Y4_MEASURE_SKILL_KEYS, Y4_MEASURE_SLOW_KEYS } from './y4Measure';
import { PAT_NUMBER_FAMILIES, PAT_NUMBER_LADDER, PAT_NUMBER_SKILL_KEYS, PAT_NUMBER_SLOW_KEYS } from './patNumber';
import { PAT_FACTS_FAMILIES, PAT_FACTS_LADDER, PAT_FACTS_SKILL_KEYS, PAT_FACTS_SLOW_KEYS } from './patFacts';
import { PAT_PICTURE_FAMILIES, PAT_PICTURE_LADDER, PAT_PICTURE_SKILL_KEYS, PAT_PICTURE_SLOW_KEYS } from './patPicture';
import { PAT_DATA_FAMILIES, PAT_DATA_LADDER, PAT_DATA_SKILL_KEYS, PAT_DATA_SLOW_KEYS } from './patData';
import { GAP_NUMBER_FAMILIES, GAP_NUMBER_LADDER, GAP_NUMBER_SKILL_KEYS, GAP_NUMBER_SLOW_KEYS } from './gapNumber';
import { GAP_MEASURE_FAMILIES, GAP_MEASURE_LADDER, GAP_MEASURE_SKILL_KEYS, GAP_MEASURE_SLOW_KEYS } from './gapMeasure';
import { GAP_STATS_FAMILIES, GAP_STATS_LADDER, GAP_STATS_SKILL_KEYS, GAP_STATS_SLOW_KEYS } from './gapStats';
import { GAP_SHAPE_FAMILIES, GAP_SHAPE_LADDER, GAP_SHAPE_SKILL_KEYS, GAP_SHAPE_SLOW_KEYS } from './gapShape';

export type { Y6Row } from './y6Row';

const CARDS: { families: Record<string, Family>; keys: Record<string, readonly string[]>; slow: readonly string[]; ladder: readonly Y6Row[] }[] = [
  { families: NUMBER_FAMILIES, keys: NUMBER_SKILL_KEYS, slow: NUMBER_SLOW_KEYS, ladder: NUMBER_LADDER },
  { families: TIME_FAMILIES, keys: TIME_SKILL_KEYS, slow: TIME_SLOW_KEYS, ladder: TIME_LADDER },
  { families: MEASURE_FAMILIES, keys: MEASURE_SKILL_KEYS, slow: MEASURE_SLOW_KEYS, ladder: MEASURE_LADDER },
  { families: SHAPE_FAMILIES, keys: SHAPE_SKILL_KEYS, slow: SHAPE_SLOW_KEYS, ladder: SHAPE_LADDER },
  { families: CHANCE_FAMILIES, keys: CHANCE_SKILL_KEYS, slow: CHANCE_SLOW_KEYS, ladder: CHANCE_LADDER },
  // Year 5 cards (docs/plans/ladder-y5/PLAN.md, James's picks 26 Nov 2026): rows carry `year: 5`.
  { families: Y5_NUMBER_FAMILIES, keys: Y5_NUMBER_SKILL_KEYS, slow: Y5_NUMBER_SLOW_KEYS, ladder: Y5_NUMBER_LADDER },
  { families: Y5_FRACTION_FAMILIES, keys: Y5_FRACTION_SKILL_KEYS, slow: Y5_FRACTION_SLOW_KEYS, ladder: Y5_FRACTION_LADDER },
  { families: Y5_MEASURE_FAMILIES, keys: Y5_MEASURE_SKILL_KEYS, slow: Y5_MEASURE_SLOW_KEYS, ladder: Y5_MEASURE_LADDER },
  // Year 4 cards (docs/plans/ladder-y4/PLAN.md, James's picks 26 Nov 2026, go 4 Dec 2026): rows carry `year: 4`.
  { families: Y4_NUMBER_FAMILIES, keys: Y4_NUMBER_SKILL_KEYS, slow: Y4_NUMBER_SLOW_KEYS, ladder: Y4_NUMBER_LADDER },
  { families: Y4_FRACTION_FAMILIES, keys: Y4_FRACTION_SKILL_KEYS, slow: Y4_FRACTION_SLOW_KEYS, ladder: Y4_FRACTION_LADDER },
  { families: Y4_MEASURE_FAMILIES, keys: Y4_MEASURE_SKILL_KEYS, slow: Y4_MEASURE_SLOW_KEYS, ladder: Y4_MEASURE_LADDER },
  // Year 2 cards (docs/plans/ladder-y2/PLAN.md, James's picks 4 Dec 2026): rows carry `year: 2`, one chain in this card order.
  { families: Y2_NUMBER_FAMILIES, keys: Y2_NUMBER_SKILL_KEYS, slow: Y2_NUMBER_SLOW_KEYS, ladder: Y2_NUMBER_LADDER },
  { families: Y2_MEASURE_FAMILIES, keys: Y2_MEASURE_SKILL_KEYS, slow: Y2_MEASURE_SLOW_KEYS, ladder: Y2_MEASURE_LADDER },
  { families: Y2_FRACTION_FAMILIES, keys: Y2_FRACTION_SKILL_KEYS, slow: Y2_FRACTION_SLOW_KEYS, ladder: Y2_FRACTION_LADDER },
  // Year 1 cards (docs/plans/ladder-y1/PLAN.md, James's picks and go 4 Dec 2026): rows carry `year: 1`, all on the ladder.
  { families: Y1_NUMBER_FAMILIES, keys: Y1_NUMBER_SKILL_KEYS, slow: Y1_NUMBER_SLOW_KEYS, ladder: Y1_NUMBER_LADDER },
  { families: Y1_OTHER_FAMILIES, keys: Y1_OTHER_SKILL_KEYS, slow: Y1_OTHER_SLOW_KEYS, ladder: Y1_OTHER_LADDER },
  // Year 3 cards (docs/plans/ladder-y3/PLAN.md, James's picks 4 Dec 2026): rows carry `year: 3`.
  { families: Y3_NUMBER_FAMILIES, keys: Y3_NUMBER_SKILL_KEYS, slow: Y3_NUMBER_SLOW_KEYS, ladder: Y3_NUMBER_LADDER },
  { families: Y3_MEASURE_FAMILIES, keys: Y3_MEASURE_SKILL_KEYS, slow: Y3_MEASURE_SLOW_KEYS, ladder: Y3_MEASURE_LADDER },
  // PAT Maths gap skills (docs/plans/ladder-pat/PLAN.md, James's picks 5 Dec 2026 NZ).
  { families: PAT_NUMBER_FAMILIES, keys: PAT_NUMBER_SKILL_KEYS, slow: PAT_NUMBER_SLOW_KEYS, ladder: PAT_NUMBER_LADDER },
  { families: PAT_FACTS_FAMILIES, keys: PAT_FACTS_SKILL_KEYS, slow: PAT_FACTS_SLOW_KEYS, ladder: PAT_FACTS_LADDER },
  { families: PAT_PICTURE_FAMILIES, keys: PAT_PICTURE_SKILL_KEYS, slow: PAT_PICTURE_SLOW_KEYS, ladder: PAT_PICTURE_LADDER },
  { families: PAT_DATA_FAMILIES, keys: PAT_DATA_SKILL_KEYS, slow: PAT_DATA_SLOW_KEYS, ladder: PAT_DATA_LADDER },
  // The gaps found in the full review (docs/plans/ladder-gaps/PLAN.md, James 23 Dec 2026 NZ: "Build all 31").
  { families: GAP_NUMBER_FAMILIES, keys: GAP_NUMBER_SKILL_KEYS, slow: GAP_NUMBER_SLOW_KEYS, ladder: GAP_NUMBER_LADDER },
  { families: GAP_MEASURE_FAMILIES, keys: GAP_MEASURE_SKILL_KEYS, slow: GAP_MEASURE_SLOW_KEYS, ladder: GAP_MEASURE_LADDER },
  { families: GAP_STATS_FAMILIES, keys: GAP_STATS_SKILL_KEYS, slow: GAP_STATS_SLOW_KEYS, ladder: GAP_STATS_LADDER },
  { families: GAP_SHAPE_FAMILIES, keys: GAP_SHAPE_SKILL_KEYS, slow: GAP_SHAPE_SLOW_KEYS, ladder: GAP_SHAPE_LADDER },
];

export const Y6_FAMILIES: Record<string, Family> = Object.assign({}, ...CARDS.map((c) => c.families));
export const Y6_SKILL_KEYS: Record<string, readonly string[]> = Object.assign({}, ...CARDS.map((c) => c.keys));
export const Y6_SLOW_KEYS: readonly string[] = CARDS.flatMap((c) => c.slow);
export const Y6_LADDER: readonly Y6Row[] = CARDS.flatMap((c) => c.ladder);
export const Y6_TINY: Record<string, string> = Object.fromEntries(Y6_LADDER.map((r) => [r.id, r.tiny]));
