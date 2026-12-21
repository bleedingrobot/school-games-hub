import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { KAIJU_ABOUT, saveKaijuClassSwitch, useKaijuCells, useKaijuClassSwitch, useKaijuSummary } from './teacher';
import { kaijuOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const KaijuPlay = lazy(() => import('./KaijuPlay').then((m) => ({ default: m.KaijuPlay })));

/** A green cartoon kaiju roaring over a sunset city of blocks. */
function KaijuIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#f08a4b" />
      <path d="M0 0 h64 v30 h-64 z" fill="#7a4f9e" opacity="0.55" />
      <circle cx="46" cy="22" r="7" fill="#ffd36b" />
      <rect x="4" y="38" width="9" height="20" fill="#3a3550" />
      <rect x="14" y="30" width="8" height="28" fill="#4a4466" />
      <rect x="48" y="34" width="10" height="24" fill="#3a3550" />
      <path d="M22 58 c0 -14 4 -22 12 -26 c-2 -4 -1 -9 3 -11 c5 -2 10 1 11 5 l-4 2 c0 4 -3 7 -6 8 c3 4 4 12 4 22 z" fill="#5d7a4c" />
      <path d="M30 34 l-3 -5 l4 1 l0 -5 l3 3 l2 -5 l1 6" fill="#ff7a2a" />
      <circle cx="42" cy="22" r="1.6" fill="#ffe08a" />
      <path d="M44 27 l4 -1" stroke="#2a1a14" strokeWidth="1.4" />
      <rect x="0" y="58" width="64" height="6" fill="#2a2638" />
    </svg>
  );
}

/**
 * Kaiju Dokan (docs/KAIJU-PLAN.md; id kaiju): be a giant monster and stomp a sunset city floor by floor (Kaiju Dokan by
 * tanuu5, MIT). A Power up, a Second wind, a Rampage bonus and each new kaiju colour need a right answer; the `kaiju` server
 * function makes and marks every question from the pupil's maths focus. On the dashboard while `kaijuOn()` is true and
 * the teacher has the game on for the pupil's class (it starts on).
 */
export const kaiju: GameDefinition = {
  order: 600,
  on: kaijuOn,
  id: 'kaiju',
  name: 'Kaiju Dokan',
  tagline: 'Be a giant monster and stomp a whole city',
  colours: ['#5d7a4c', '#f08a4b'],
  Icon: KaijuIcon,
  Play: KaijuPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useKaijuClassSwitch, save: saveKaijuClassSwitch, about: KAIJU_ABOUT },
    useSummary: useKaijuSummary,
    progressColumns: { note: 'sets', useCells: useKaijuCells },
  },
};

export { kaijuOn } from './switch';

export default kaiju;
