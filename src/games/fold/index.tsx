import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { FOLD_ABOUT, saveFoldClassSwitch, useFoldCells, useFoldClassSwitch, useFoldSummary } from './teacher';
import { foldOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const FoldPlay = lazy(() => import('./FoldPlay').then((m) => ({ default: m.FoldPlay })));

/** An origami fox on a sheet of paper with one corner folded over. */
function FoldIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#13808a" />
      <path d="M9 8 h26 l20 22 v26 h-46 z" fill="#fffdf5" />
      <path d="M9 20 h30 M9 32 h46 M21 8 v48 M33 8 v48 M45 24 v32" stroke="#bfe0ee" strokeWidth="1.4" />
      <path d="M35 8 l20 22 l-24 4 z" fill="#ffd84d" stroke="#c99a1c" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M9 49 h46 v7 h-46 z" fill="#2f5fc4" />
      <g stroke="#17324d" strokeWidth="1.6" strokeLinejoin="round">
        <path d="M17 49 l-7 -5 l1 -9 l8 6 z M18 49 l2 -10 h13 l2 10 h-4 l-1 -4 h-6 l-1 4 z" fill="#f0762a" />
        <path d="M27 33 l3 -8 l4 6 l5 -6 l1 9 z" fill="#c9541a" />
        <path d="M27 33 h12 l6 8 l-10 4 l-8 -4 z" fill="#ff9548" />
        <path d="M27 41 l9 -2 l9 2 l-10 4 z" fill="#fffdf5" />
      </g>
      <circle cx="36" cy="36.5" r="1.5" fill="#17324d" />
      <circle cx="44.6" cy="41" r="1.7" fill="#17324d" />
    </svg>
  );
}

/**
 * Fold (docs/FOLD-PLAN.md; id fold): fold the corners of a sheet of paper and walk an origami fox across it, through 36
 * rooms and an endless Paper Chase (our own game). A hint, Big Hop, filling the ink again, each origami friend and double
 * paperclips need a right answer; the `fold` server function makes and marks every question from the pupil's maths focus,
 * and keeps the rooms (in order, 4 on the first day and then two new ones a day). On the dashboard while `foldOn()` is true
 * and the teacher has the game on for the pupil's class (it starts on).
 */
export const fold: GameDefinition = {
  order: 1090,
  on: foldOn,
  id: 'fold',
  name: 'Fold',
  tagline: 'Fold the paper and make far places touch',
  colours: ['#13808a', '#0d4a56'],
  Icon: FoldIcon,
  Play: FoldPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'puzzle',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useFoldClassSwitch, save: saveFoldClassSwitch, about: FOLD_ABOUT },
    useSummary: useFoldSummary,
    progressColumns: { note: 'rooms finished', useCells: useFoldCells },
  },
};

export { foldOn } from './switch';

export default fold;
