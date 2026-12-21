import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { PLANE_ABOUT, savePlaneClassSwitch, usePlaneCells, usePlaneClassSwitch, usePlaneSummary } from './teacher';
import { planeOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const PlanePlay = lazy(() => import('./PlanePlay').then((m) => ({ default: m.PlanePlay })));

/** A folded orange paper plane gliding over a pale sky tile, with a dashed flight line behind it. */
function PlaneIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#7cc4e8" />
      <rect x="5" y="5" width="54" height="54" rx="11" fill="#f2eee5" />
      <path d="M6 50 q10 -4 18 -1 t20 -2 t14 1 v6 a6 6 0 0 1 -6 6 h-40 a6 6 0 0 1 -6 -6 z" fill="#9cc58a" stroke="#15140f" strokeWidth="1.6" />
      <path d="M9 42 q10 -14 22 -16" fill="none" stroke="#15140f" strokeWidth="1.8" strokeDasharray="3 3" strokeLinecap="round" />
      <path d="M56 14 L26 27 L36 30 Z" fill="#d4491a" stroke="#15140f" strokeWidth="2" strokeLinejoin="round" />
      <path d="M56 14 L36 30 L38 40 Z" fill="#e9764a" stroke="#15140f" strokeWidth="2" strokeLinejoin="round" />
      <path d="M36 30 L38 40 L33 31 Z" fill="#b03a12" stroke="#15140f" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Paper Plane (docs/PLANE-PLAN.md; id plane): pull back, throw a paper plane out of the window, hold to lift the nose and
 * ride warm air over a hand-drawn town (Pratyush Shivam's MIT Paper Plane: its glider physics and one new sky a day). A
 * tail wind, a bonus throw, a new paper and the log book stamp after each round need a right answer; the `plane` server
 * function makes and marks every question from the pupil's maths focus and counts logged rounds. On the dashboard only
 * while `planeOn()` is true and the teacher has the game on for the pupil's class.
 */
export const plane: GameDefinition = {
  order: 576,
  on: planeOn,
  id: 'plane',
  name: 'Paper Plane',
  tagline: 'Throw a paper plane out of the window',
  colours: ['#7cc4e8', '#d4491a'],
  Icon: PlaneIcon,
  Play: PlanePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'race',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: usePlaneClassSwitch, save: savePlaneClassSwitch, about: PLANE_ABOUT },
    useSummary: usePlaneSummary,
    progressColumns: { note: 'rounds logged', useCells: usePlaneCells },
  },
};

export { planeOn } from './switch';

export default plane;
