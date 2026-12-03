/**
 * Help me for the Year 2 ladder skills (docs/plans/ladder-y2/PLAN.md), one file per card. Each helper reads only its own
 * Year 2 question shape, so it goes first in the helper list without catching any older question.
 */
import { Y2_FRACTION_HELPERS } from './y2Fraction';
import { Y2_MEASURE_HELPERS } from './y2Measure';
import { Y2_NUMBER_HELPERS, Y2_NUMBER_LATE_HELPERS } from './y2Number';
import type { Helper } from './types';

export const Y2_HELPERS: Helper[] = [...Y2_NUMBER_HELPERS, ...Y2_MEASURE_HELPERS, ...Y2_FRACTION_HELPERS];

/** Year 2 cards that read like older questions: tried after every other helper. */
export const Y2_LATE_HELPERS: Helper[] = [...Y2_NUMBER_LATE_HELPERS];
