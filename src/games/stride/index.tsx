import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { STRIDE_ABOUT, saveStrideClassSwitch, useStrideCells, useStrideClassSwitch, useStrideSummary } from './teacher';
import { strideOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const StridePlay = lazy(() => import('./StridePlay').then((m) => ({ default: m.StridePlay })));

/** A blue mech striding over a green hill. */
function StrideIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#7cc8f4" />
      <path d="M0 50 q30 -10 64 -1 v1 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 z" fill="#6fb544" />
      <path d="M26 36 l-7 9 l3 9 M38 36 l7 7 l-1 12" stroke="#1c3f78" strokeWidth="6.5" fill="none" strokeLinejoin="round" />
      <path d="M15 54 h11 v5 h-11 z M39 55 h11 v5 h-11 z" fill="#26293a" />
      <rect x="17" y="17" width="30" height="20" rx="5" fill="#2f7fd6" /><rect x="22" y="29" width="20" height="4" rx="2" fill="#ffd23f" />
      <rect x="25" y="7" width="14" height="11" rx="3" fill="#1c3f78" /><rect x="27" y="10" width="10" height="4.5" rx="2" fill="#5dffb0" />
      <rect x="7" y="20" width="8" height="14" rx="3" fill="#1c3f78" /><rect x="49" y="20" width="8" height="14" rx="3" fill="#1c3f78" />
      <circle cx="11" cy="37" r="3.4" fill="#26293a" /><circle cx="53" cy="37" r="3.4" fill="#26293a" /><circle cx="53" cy="37" r="1.7" fill="#5dffb0" />
    </svg>
  );
}

/**
 * Iron Stride (docs/STRIDE-PLAN.md; id stride): 3D walking-mech game: 20 missions over five places with a robot boss at the end of each, Robot
 * Rush, a workshop and golden cogs to find (from Iron Stride by Ron Sissons, MIT). Overdrive, the emergency repair, gold stars and new looks
 * need a right answer; the `stride` server function makes and marks every question from the pupil's maths focus. On the dashboard while
 * `strideOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const stride: GameDefinition = {
  order: 812,
  on: strideOn,
  id: 'stride',
  name: 'Iron Stride',
  tagline: 'Climb into a giant mech and stop the robots',
  colours: ['#7cc8f4', '#1c3f78'],
  Icon: StrideIcon,
  Play: StridePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useStrideClassSwitch, save: saveStrideClassSwitch, about: STRIDE_ABOUT },
    useSummary: useStrideSummary,
    progressColumns: { note: 'missions', useCells: useStrideCells },
  },
};

export { strideOn } from './switch';

export default stride;
