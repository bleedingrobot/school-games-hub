import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { saveCuttleClassSwitch, CUTTLE_ABOUT, useCuttleCells, useCuttleClassSwitch, useCuttleSummary } from './teacher';
import { cuttleOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const CuttlePlay = lazy(() => import('./CuttlePlay').then((m) => ({ default: m.CuttlePlay })));

/** Two playing cards with a wave across them. */
function CuttleIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#1b8a94" />
      <g stroke="#0c4f66" strokeWidth="1.500">
        <rect x="12" y="12" width="25" height="36" rx="4" fill="#fff" transform="rotate(-12 24 30)" />
        <rect x="28" y="11" width="25" height="36" rx="4" fill="#fff" transform="rotate(10 40 29)" />
      </g>
      <path d="M22 33 c-7 -5 -8 -11 -4 -12 q3 0 4 3 q1 -3 4 -3 c4 1 3 7 -4 12 Z" fill="#d6304a" />
      <path d="M42 18 c7 6 8 11 4 12 q-2 0 -3 -2 l1.500 5 h-5 l1.500 -5 q-1 2 -3 2 c-4 -1 -3 -6 4 -12 Z" fill="#22304a" />
      <path d="M0 47 q8 -7 16 0 t16 0 t16 0 t16 0 V50 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 Z" fill="#7fe0e6" />
      <path d="M0 53 q8 -6 16 0 t16 0 t16 0 t16 0 a14 14 0 0 1 -14 11 h-36 a14 14 0 0 1 -14 -11 Z" fill="#3fb6c2" />
    </svg>
  );
}

/**
 * Cuttle Cove (docs/CUTTLE-PLAN.md; id cuttle): the card game Cuttle with an ordinary pack, live against a friend on their own
 * device or against 24 sea creatures (rules after cuttle.cards by Ryan Emberling, MIT; pictures our own). Pearls for small powers
 * come from the pupil's own ladder questions, made and marked by the shared `duo` server function. On the dashboard while
 * `cuttleOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const cuttle: GameDefinition = {
  order: 1090,
  on: cuttleOn,
  id: 'cuttle',
  name: 'Cuttle Cove',
  tagline: 'Score points, sink cards and play sneaky tricks, with a friend or against 24 sea creatures',
  colours: ['#1b8a94', '#0c4f66'],
  Icon: CuttleIcon,
  Play: CuttlePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'board',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useCuttleClassSwitch, save: saveCuttleClassSwitch, about: CUTTLE_ABOUT },
    useSummary: useCuttleSummary,
    progressColumns: { note: 'matches', useCells: useCuttleCells },
  },
};

export { cuttleOn } from './switch';

export default cuttle;
