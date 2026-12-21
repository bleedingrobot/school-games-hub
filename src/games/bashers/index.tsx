import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { BASHERS_ABOUT, saveBashersClassSwitch, useBashersCells, useBashersClassSwitch, useBashersSummary } from './teacher';
import { bashersOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const BashersPlay = lazy(() => import('./BashersPlay').then((m) => ({ default: m.BashersPlay })));

/** A caped kiwi hero leaping over a floating island, with a yellow bash star. */
function BashersIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#5ab8ff" />
      <path d="M46 6 l3 7 7 -2 -3 7 7 4 -7 3 2 7 -7 -3 -4 6 -2 -7 -7 1 4 -6 -5 -5 7 -1 z" fill="#ffe14d" />
      <path d="M8 50 h44 l-10 11 h-22 z" fill="#b9774a" />
      <rect x="6" y="46" width="48" height="7" rx="3.5" fill="#67cf4f" />
      <path d="M20 22 C8 26 6 34 4 42 C12 42 18 42 24 38 z" fill="#e8413c" />
      <ellipse cx="25" cy="33" rx="11" ry="12" fill="#8a5a33" />
      <ellipse cx="28" cy="36" rx="7" ry="7.5" fill="#f3d9b1" />
      <circle cx="28" cy="20" r="8.5" fill="#8a5a33" />
      <path d="M20 17 h17 v5 h-17 z" fill="#e8413c" />
      <circle cx="31" cy="19.5" r="2.3" fill="#fff" /><circle cx="31.7" cy="19.5" r="1.2" fill="#222" />
      <path d="M35 21 l12 4 -12 1.5 z" fill="#f3d9b1" />
      <path d="M20 44 l-2 4 M29 44 l2 4" stroke="#f0a03c" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Sky Bashers (docs/BASHERS-PLAN.md; id bashers): our own 3D platform fighter. Animal superheroes bash each other off
 * floating islands over ten worlds of fights and bosses, plus quick battles with up to seven rivals. Super power, a
 * Comeback, Double coins and each new hero need a right answer; the `bashers` server function makes and marks every
 * question from the pupil's maths focus. On the dashboard while `bashersOn()` is true and the teacher has the game on for
 * the pupil's class (it starts on).
 */
export const bashers: GameDefinition = {
  order: 742,
  on: bashersOn,
  id: 'bashers',
  name: 'Sky Bashers',
  tagline: 'Bash your rivals off floating islands',
  colours: ['#5ab8ff', '#ffe14d'],
  Icon: BashersIcon,
  Play: BashersPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useBashersClassSwitch, save: saveBashersClassSwitch, about: BASHERS_ABOUT },
    useSummary: useBashersSummary,
    progressColumns: { note: 'sets', useCells: useBashersCells },
  },
};

export { bashersOn } from './switch';

export default bashers;
