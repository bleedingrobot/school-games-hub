import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { WAND_ABOUT, saveWandClassSwitch, useWandCells, useWandClassSwitch, useWandSummary } from './teacher';
import { wandOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const WandPlay = lazy(() => import('./WandPlay').then((m) => ({ default: m.WandPlay })));

/** A wizard's wand throwing a gold star over a purple night circle. */
function WandIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#1b1846" />
      <ellipse cx="32" cy="50" rx="24" ry="7" fill="none" stroke="#8b7cff" strokeWidth="3" />
      <path d="M14 48 L36 24" stroke="#6b3f1f" strokeWidth="5" strokeLinecap="round" />
      <path d="M33 27 L36 24" stroke="#f7ecd3" strokeWidth="5" strokeLinecap="round" />
      <path d="M44 8 l3.5 7.5 8 1 -6 5.5 1.6 8 -7.1 -4 -7.1 4 1.6 -8 -6 -5.5 8 -1 z" fill="#ffd23f" />
      <circle cx="22" cy="18" r="2" fill="#9be7ff" /><circle cx="52" cy="38" r="1.6" fill="#ff9be0" />
    </svg>
  );
}

/**
 * Wand Duel (docs/WAND-PLAN.md; id wand): wizard duels against a bot or a friend, and a Wizard Tower to climb
 * (Wand Duel by Matdata, MIT). A Star boost, a Lucky shield and each locked wizard need a right answer; the `wand` server function makes and marks every question from the pupil's maths focus. On
 * the dashboard while `wandOn()` is true and the teacher has the game on for the pupil's class.
 */
export const wand: GameDefinition = {
  order: 650,
  on: wandOn,
  id: 'wand',
  name: 'Wand Duel',
  tagline: 'Step, cast and shield in magical wizard duels',
  colours: ['#5b3fd6', '#ffd23f'],
  Icon: WandIcon,
  Play: WandPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useWandClassSwitch, save: saveWandClassSwitch, about: WAND_ABOUT },
    useSummary: useWandSummary,
    progressColumns: { note: 'sets', useCells: useWandCells },
  },
};

export { wandOn } from './switch';

export default wand;
