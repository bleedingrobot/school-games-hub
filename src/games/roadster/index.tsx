import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { ROADSTER_ABOUT, saveRoadsterClassSwitch, useRoadsterCells, useRoadsterClassSwitch, useRoadsterSummary } from './teacher';
import { roadsterOn } from './switch';

// Loaded only when someone opens the game, so the dashboard (and the 3D engine) stays quick.
const RoadsterPlay = lazy(() => import('./RoadsterPlay').then((m) => ({ default: m.RoadsterPlay })));

/** A red sports car flipping over a ramp under a sunny sky. */
function RoadsterIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#6fb6ea" />
      <circle cx="51" cy="13" r="6" fill="#ffd54a" />
      <path d="M0 52 h64 v12 h-64 z" fill="#5f9e45" />
      <path d="M40 52 q14 0 16 -24 v24 z" fill="#b9bec6" stroke="#6b7079" strokeWidth="1.5" />
      <g transform="rotate(-28 24 30)">
        <path d="M8 34 q2 -6 9 -7 l6 -5 q4 -2 10 -2 l6 5 q6 1 8 5 v4 h-39 z" fill="#d7262e" />
        <path d="M23 23 l3 -2 q4 -1 7 0 l4 4 h-15 z" fill="#bfe3f7" />
        <circle cx="15" cy="37" r="4" fill="#1f2328" />
        <circle cx="38" cy="37" r="4" fill="#1f2328" />
        <circle cx="15" cy="37" r="1.6" fill="#cfd3d8" />
        <circle cx="38" cy="37" r="1.6" fill="#cfd3d8" />
      </g>
      <path d="M10 46 l-4 4 M16 47 l-2 5" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Roadster Flip (docs/ROADSTER-PLAN.md; id roadster): car stunts. Drive up a J-ramp on suction, let go, flip and land on
 * thrusters, or jump a row of parked cars (Roadster Flip by thefhiter, MIT). A Super tank, a Landing bonus and each new
 * challenge, world and paint need a right answer; the `roadster` server function makes and marks every question from
 * the pupil's maths focus. On the dashboard only while `roadsterOn()` is true and the teacher has the game on for the
 * pupil's class.
 */
export const roadster: GameDefinition = {
  order: 590,
  on: roadsterOn,
  id: 'roadster',
  name: 'Roadster Flip',
  tagline: 'Flip your car off giant ramps and land on your wheels',
  colours: ['#d7262e', '#6fb6ea'],
  Icon: RoadsterIcon,
  Play: RoadsterPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useRoadsterClassSwitch, save: saveRoadsterClassSwitch, about: ROADSTER_ABOUT },
    useSummary: useRoadsterSummary,
    progressColumns: { note: 'sets', useCells: useRoadsterCells },
  },
};

export { roadsterOn } from './switch';

export default roadster;
