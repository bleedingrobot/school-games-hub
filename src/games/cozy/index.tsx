import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { COZY_ABOUT, saveCozyClassSwitch, useCozyCells, useCozyClassSwitch, useCozySummary } from './teacher';
import { cozyOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick (the 3D island comes with it).
const CozyPlay = lazy(() => import('./CozyPlay').then((m) => ({ default: m.CozyPlay })));

/** A little island with a palm tree on a calm sea. */
function CozyIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#5fb3b8" />
      <circle cx="48" cy="16" r="7" fill="#ffd98a" />
      <ellipse cx="32" cy="48" rx="22" ry="7" fill="#e9d29a" />
      <ellipse cx="32" cy="45" rx="15" ry="5" fill="#7cbf6a" />
      <path d="M31 45 q2 -12 -2 -22" stroke="#7a5230" strokeWidth="3" fill="none" />
      <path d="M29 23 q-10 -2 -14 5 q8 -3 14 -5 q-2 -9 -10 -10 q7 5 10 10 q6 -8 14 -6 q-8 2 -14 6 q10 0 12 8 q-6 -6 -12 -8" fill="#3f9a52" />
      <path d="M6 56 q6 -3 12 0 t12 0 t12 0 t12 0 t8 0" stroke="#e6f6f6" strokeWidth="2" fill="none" />
    </svg>
  );
}

/**
 * Cozy Island (docs/COZY-PLAN.md; id cozy): a calm 3D island (from Juwen Lie's MIT Cozy Island) where landing a fish,
 * picking a plant, finishing a dish or snapping a bird needs a right answer. The `cozy` server function makes and marks
 * every question from the pupil's maths focus. On the dashboard only while `cozyOn()` is true and the teacher has the game
 * on for the pupil's class.
 */
export const cozyIsland: GameDefinition = {
  order: 470,
  on: cozyOn,
  id: 'cozy',
  name: 'Cozy Island',
  tagline: 'Fish, garden and cook with Mochi the cat',
  colours: ['#3f9a8f', '#1f5d63'],
  Icon: CozyIcon,
  Play: CozyPlay,
  ranked: false,
  noBots: true,
  group: 'complex-maths',
  kind: 'build',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useCozyClassSwitch, save: saveCozyClassSwitch, about: COZY_ABOUT },
    useSummary: useCozySummary,
    progressColumns: { note: 'visits', useCells: useCozyCells },
  },
};

export { cozyOn } from './switch';

export default cozyIsland;
