/**
 * What the preview's pretend pupil is asked from (the preview makes its questions in the browser: src/games/marble/MarblePlay.tsx).
 * The literacy preview swaps the `null` below for a literacy focus (vite.game-preview.config.ts, PREVIEW_LITERACY).
 */
import type { MathsFocus } from '../maths/focus';
import type { MathsContext } from './questions';

const PICKED: { focus: MathsFocus | null } = { focus: null };

export const previewContext = (): MathsContext => ({ facts: [], settings: {}, ...(PICKED.focus ? { focus: PICKED.focus } : {}) });
