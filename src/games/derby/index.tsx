import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { DERBY_ABOUT, saveDerbyClassSwitch, useDerbyCells, useDerbyClassSwitch, useDerbySummary } from './teacher';
import { derbyOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const DerbyPlay = lazy(() => import('./DerbyPlay').then((m) => ({ default: m.DerbyPlay })));

/** A dented red derby car with a yellow number on a dirt track under floodlights. */
function DerbyIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#1d2440" />
      <circle cx="12" cy="12" r="5" fill="#fff6c8" />
      <circle cx="52" cy="12" r="5" fill="#fff6c8" />
      <path d="M0 40 h64 v24 h-64 z" fill="#8a5a33" />
      <path d="M10 44 l4 -10 h12 l6 -8 h14 l6 8 h4 l2 10 z" fill="#e0331f" />
      <path d="M28 27 h16 l4 7 h-24 z" fill="#bfe6ff" />
      <circle cx="40" cy="38" r="5" fill="#ffd23f" />
      <text x="40" y="41" fontSize="7" fontWeight="900" textAnchor="middle" fill="#1d1400">7</text>
      <circle cx="20" cy="46" r="6" fill="#1b1b1b" />
      <circle cx="20" cy="46" r="2.5" fill="#9aa3a8" />
      <circle cx="50" cy="46" r="6" fill="#1b1b1b" />
      <circle cx="50" cy="46" r="2.5" fill="#9aa3a8" />
      <path d="M10 36 l-5 -4 M10 40 l-6 0" stroke="#ffd23f" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Demolition Derby (docs/DERBY-PLAN.md; id derby): race a figure 8 whose straights cross, or bump and spin the other cars
 * in the floodlit Bowl (Demolition Derby by kjregan120 and Patrick Hable, MIT). The Pit crew, a Second chance, Double
 * points and each locked car or paint need a right answer; the `derby` server function makes and marks every question
 * from the pupil's maths focus. On the dashboard while `derbyOn()` is true and the teacher has the game on for the
 * pupil's class (it starts on).
 */
export const derby: GameDefinition = {
  order: 605,
  on: derbyOn,
  id: 'derby',
  name: 'Demolition Derby',
  tagline: 'Race the figure 8 and bump cars in the Bowl',
  colours: ['#e0331f', '#1d2440'],
  Icon: DerbyIcon,
  Play: DerbyPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useDerbyClassSwitch, save: saveDerbyClassSwitch, about: DERBY_ABOUT },
    useSummary: useDerbySummary,
    progressColumns: { note: 'sets', useCells: useDerbyCells },
  },
};

export { derbyOn } from './switch';

export default derby;
