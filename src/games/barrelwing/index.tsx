import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { BARRELWING_ABOUT, saveBarrelwingClassSwitch, useBarrelwingCells, useBarrelwingClassSwitch, useBarrelwingSummary } from './teacher';
import { barrelwingOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const BarrelwingPlay = lazy(() => import('./BarrelwingPlay').then((m) => ({ default: m.BarrelwingPlay })));

/** A squirrel in a red scarf leaping over a rolling barrel. */
function BarrelwingIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#3aa7d8" />
      <circle cx="50" cy="13" r="7" fill="#ffe27a" />
      <path d="M0 52 h64 v-2 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 z" fill="#5cae4a" />
      <circle cx="44" cy="45" r="10" fill="#a8622c" /><circle cx="44" cy="45" r="7" fill="#c97f3e" />
      <path d="M37 45 h14 M44 38 v14" stroke="#7a431b" strokeWidth="2.4" />
      <path d="M17 34 q-14 -4 -9 -17 q3 -7 10 -4 q-5 5 1 10 z" fill="#e0843a" />
      <ellipse cx="23" cy="31" rx="8" ry="9" fill="#e0843a" /><ellipse cx="25" cy="33" rx="4.4" ry="5.6" fill="#ffe3bd" />
      <circle cx="29" cy="19" r="8" fill="#e0843a" /><path d="M23 13 l1 -7 l5 5 z M31 11 l4 -6 l1 8 z" fill="#c56a25" />
      <circle cx="32" cy="18" r="1.7" fill="#26202a" /><circle cx="36.6" cy="20.6" r="1.5" fill="#5b2c14" />
      <path d="M21 25 q8 5 14 1 l0 4 q-8 4 -15 0 z" fill="#e8413b" /><path d="M21 26 l-9 2 l2 4 l8 -2 z" fill="#c22f2c" />
      <path d="M28 38 l6 3 M20 39 l-4 5" stroke="#c56a25" strokeWidth="3.6" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Barrelwing (docs/BARRELWING-PLAN.md; id barrelwing): pixel platform game: a squirrel courier in 21 stages, Sky Sprint and Barrel
 * Brawl (from Barrelwing: The Great Sky Heist by lukifer23, MIT). Super courier, a second wind, the double and new prizes
 * need a right answer; the `barrelwing` server function makes and marks every question from the pupil's maths
 * focus. On the dashboard while `barrelwingOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const barrelwing: GameDefinition = {
  order: 814,
  on: barrelwingOn,
  id: 'barrelwing',
  name: 'Barrelwing',
  tagline: 'Run, flap and smash barrels to catch the Storm Baron',
  colours: ['#ffc65c', '#2f7fb5'],
  Icon: BarrelwingIcon,
  Play: BarrelwingPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useBarrelwingClassSwitch, save: saveBarrelwingClassSwitch, about: BARRELWING_ABOUT },
    useSummary: useBarrelwingSummary,
    progressColumns: { note: 'runs', useCells: useBarrelwingCells },
  },
};

export { barrelwingOn } from './switch';

export default barrelwing;
