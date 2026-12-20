import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { SNACK_ABOUT, saveSnackClassSwitch, useSnackCells, useSnackClassSwitch, useSnackSummary } from './teacher';
import { snackOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick (the 3D world comes with it).
const SnackPlay = lazy(() => import('./SnackPlay').then((m) => ({ default: m.SnackPlay })));

/** A purple hole swallowing a little orange cone. */
function SnackIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#7ccf6a" />
      <rect x="0" y="26" width="64" height="12" fill="#5d6470" />
      <ellipse cx="32" cy="36" rx="21" ry="14" fill="#b48cff" />
      <ellipse cx="32" cy="36" rx="17" ry="11" fill="#120a24" />
      <path d="M28 33 l4 -12 l4 12 z" fill="#ff8a2a" />
      <rect x="26" y="32" width="12" height="3" rx="1" fill="#ff8a2a" />
    </svg>
  );
}

/**
 * Snack Hole (docs/SNACK-PLAN.md; id snack): a hungry hole swallows a 3D town (from SamadiPour's MIT Snack Hole); extra
 * time, a bonus bite and every shop buy need a right answer. The `snack` server function makes and marks
 * every question from the pupil's maths focus. On the dashboard only while `snackOn()` is true and the teacher has the game
 * on for the pupil's class.
 */
export const snackHole: GameDefinition = {
  order: 490,
  on: snackOn,
  id: 'snack',
  name: 'Snack Hole',
  tagline: 'Swallow the town, from cones to jumbo jets',
  colours: ['#8a5cf0', '#2a1650'],
  Icon: SnackIcon,
  Play: SnackPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useSnackClassSwitch, save: saveSnackClassSwitch, about: SNACK_ABOUT },
    useSummary: useSnackSummary,
    progressColumns: { note: 'snack stacks', useCells: useSnackCells },
  },
};

export { snackOn } from './switch';

export default snackHole;
