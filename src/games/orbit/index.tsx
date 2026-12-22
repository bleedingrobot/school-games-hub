import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { ORBIT_ABOUT, saveOrbitClassSwitch, useOrbitCells, useOrbitClassSwitch, useOrbitSummary } from './teacher';
import { orbitOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const OrbitPlay = lazy(() => import('./OrbitPlay').then((m) => ({ default: m.OrbitPlay })));

/** A small planet with a ring, and a wizard's hat on top. */
function OrbitIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#1d1846" />
      <circle cx="32" cy="38" r="15" fill="#3f9be0" />
      <path d="M21 32 q6 -6 12 -1 q1 6 -5 7 q-6 0 -7 -6 z M35 43 q7 -4 10 0 q-3 7 -8 7 q-4 -3 -2 -7 z" fill="#5fcf74" />
      <path d="M8 44 q24 14 48 -8" stroke="#ffd257" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M19 25 q13 5 26 0 l-7 -3 l-3 -16 l-9 16 z" fill="#8a5cf0" stroke="#c9b0ff" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M11 14 l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6 z M53 18 l1.2 2.8 2.8 1.2 -2.8 1.2 -1.2 2.8 -1.2 -2.8 -2.8 -1.2 2.8 -1.2 z" fill="#ffe88a" />
    </svg>
  );
}

/**
 * Spellbound Orbit (docs/ORBIT-PLAN.md; id orbit): wizards circle a planet and keep it safe, 20 nights on 5 planets, and an
 * endless Long Night (based on Spellbound Orbit by goodstuff2, MIT). Starlight, Mend, Second Dawn, two relics, each new
 * wizard and double crystals need a right answer; the `orbit` server function makes and marks every question from the
 * pupil's maths focus, and keeps the nights (in order, 3 on the first day and then a new one a day). On the dashboard while
 * `orbitOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const orbit: GameDefinition = {
  order: 786,
  on: orbitOn,
  id: 'orbit',
  name: 'Spellbound Orbit',
  tagline: 'Wizards on guard! Keep 5 little planets safe all night',
  colours: ['#5a3fd0', '#1f3b8a'],
  Icon: OrbitIcon,
  Play: OrbitPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useOrbitClassSwitch, save: saveOrbitClassSwitch, about: ORBIT_ABOUT },
    useSummary: useOrbitSummary,
    progressColumns: { note: 'nights won', useCells: useOrbitCells },
  },
};

export { orbitOn } from './switch';

export default orbit;
