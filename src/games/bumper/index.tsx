import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { BUMPER_ABOUT, saveBumperClassSwitch, useBumperCells, useBumperClassSwitch, useBumperSummary } from './teacher';
import { bumperOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const BumperPlay = lazy(() => import('./BumperPlay').then((m) => ({ default: m.BumperPlay })));

/** A red bumper car from the front, with a yellow star and a splash. */
function BumperIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#2fb7f4" />
      <path d="M4 50 q7 -7 14 0 t14 0 t14 0 t14 0 v10 h-56 z" fill="#bdf0ff" />
      <path d="M44 6 v16" stroke="#1b1f3b" strokeWidth="3" />
      <path d="M44 6 l10 4 l-10 4 z" fill="#ffd21f" stroke="#1b1f3b" strokeWidth="2" strokeLinejoin="round" />
      <path d="M14 34 q4 -16 18 -16 t18 16 z" fill="#ffffff" stroke="#1b1f3b" strokeWidth="3" />
      <rect x="9" y="31" width="46" height="17" rx="8" fill="#e8283c" stroke="#1b1f3b" strokeWidth="3" />
      <rect x="5" y="43" width="54" height="10" rx="5" fill="#2b2e3d" stroke="#1b1f3b" strokeWidth="2" />
      <circle cx="18" cy="38" r="3.6" fill="#fff7a8" />
      <circle cx="46" cy="38" r="3.6" fill="#fff7a8" />
      <path d="M32 33 l1.8 3.6 l4 .5 l-2.9 2.8 l.7 4 l-3.6 -1.9 l-3.6 1.9 l.7 -4 l-2.9 -2.8 l4 -.5 z" fill="#ffd21f" />
    </svg>
  );
}

/**
 * Bumper Car Battle (docs/BUMPER-PLAN.md; id bumper): bump the rivals off the rink. 32 battles on 8 rinks with a boss each, a garage,
 * 10 drivers and the endless Bash-a-thon (based on Bumper Car Battle by OnceWorlds, MIT). Super Bumper, the rubber ring, a
 * lucky start, each new driver and double coins need a right answer; the `bumper` server function makes and marks every
 * question from the pupil's maths focus, and keeps the battles (in order, 2 new a day). On the dashboard while `bumperOn()` is
 * true and the teacher has the game on for the pupil's class (it starts on).
 */
export const bumper: GameDefinition = {
  order: 800,
  on: bumperOn,
  id: 'bumper',
  name: 'Bumper Car Battle',
  tagline: 'Boost, bonk and splash your rivals on 8 wild rinks',
  colours: ['#e8283c', '#1a7fd0'],
  Icon: BumperIcon,
  Play: BumperPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useBumperClassSwitch, save: saveBumperClassSwitch, about: BUMPER_ABOUT },
    useSummary: useBumperSummary,
    progressColumns: { note: 'battles won', useCells: useBumperCells },
  },
};

export { bumperOn } from './switch';

export default bumper;
