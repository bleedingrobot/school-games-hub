import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { CRANKY_ABOUT, saveCrankyClassSwitch, useCrankyCells, useCrankyClassSwitch, useCrankySummary } from './teacher';
import { crankyOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const CrankyPlay = lazy(() => import('./CrankyPlay').then((m) => ({ default: m.CrankyPlay })));

/** A cranky red hen mid-fling over a barn-red sky, a little wooden fort behind. */
function CrankyIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#8fd3f4" />
      <rect y="48" width="64" height="16" fill="#5fb544" />
      <rect x="40" y="30" width="6" height="18" fill="#a0672f" />
      <rect x="54" y="30" width="6" height="18" fill="#a0672f" />
      <rect x="38" y="25" width="24" height="6" fill="#c68642" />
      <circle cx="50" cy="20" r="5" fill="#6b7280" />
      <path d="M46 16 l2 -3 l2 2 l2 -2 l2 3" fill="#374151" />
      <circle cx="22" cy="30" r="13" fill="#d7372c" />
      <path d="M18 17 l3 -6 l3 5 l3 -5 l1 7" fill="#b91c1c" />
      <path d="M34 29 l7 2 l-7 3 z" fill="#f59e0b" />
      <circle cx="27" cy="26" r="3.2" fill="#fff" />
      <circle cx="28" cy="26.5" r="1.6" fill="#1f2937" />
      <path d="M23 21.5 l7 2.5" stroke="#1f2937" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M8 40 q6 4 12 2" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

/**
 * Cranky Coop (docs/CRANKY-PLAN.md; id cranky): a farmyard slingshot game (John Houser's MIT Cranky Coop: fling cranky hens
 * with powers at raccoons in wood, glass and stone barn forts). A spare hen when the last hen is used, a bonus power hen,
 * the egg bonus and trying a new hat need a right answer; the `cranky` server function makes and marks every question from the
 * pupil's maths focus. On the dashboard only while `crankyOn()` is true and the teacher has the game on for the pupil's
 * class.
 */
export const cranky: GameDefinition = {
  order: 560,
  on: crankyOn,
  id: 'cranky',
  name: 'Cranky Coop',
  tagline: 'Fling cranky hens at the raccoons’ barn forts',
  colours: ['#f4c24d', '#b8392b'],
  Icon: CrankyIcon,
  Play: CrankyPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useCrankyClassSwitch, save: saveCrankyClassSwitch, about: CRANKY_ABOUT },
    useSummary: useCrankySummary,
    progressColumns: { note: 'maths sets', useCells: useCrankyCells },
  },
};

export { crankyOn } from './switch';

export default cranky;
