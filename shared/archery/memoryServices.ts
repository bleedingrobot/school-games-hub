/** What the pretend server asks from (trialBackend.ts). PREVIEW_LITERACY=1 swaps the focus for the literacy ladder. */
import type { MathsFocus } from '../maths/focus';
import type { MathsContext } from './speed';

export const PREVIEW_MATHS: MathsContext = { facts: [], settings: {}, focus: null as MathsFocus | null };
