import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { HOLLOW_ABOUT, saveHollowClassSwitch, useHollowCells, useHollowClassSwitch, useHollowSummary } from './teacher';
import { hollowOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const HollowPlay = lazy(() => import('./HollowPlay').then((m) => ({ default: m.HollowPlay })));

/** A little red barn on a green hill under a rain cloud. */
function HollowIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#9fd3f0" />
      <ellipse cx="32" cy="60" rx="40" ry="18" fill="#6fae45" />
      <path d="M18 44 L18 30 L32 20 L46 30 L46 44 Z" fill="#c8322a" />
      <path d="M15 31 L32 18 L49 31" stroke="#fff" strokeWidth="3" fill="none" />
      <rect x="27" y="33" width="10" height="11" fill="#fff4d6" />
      <ellipse cx="44" cy="12" rx="11" ry="6" fill="#fff" />
      <path d="M38 20 l-2 5 M44 20 l-2 5 M50 20 l-2 5" stroke="#3a8ee0" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Harvest Hollow (docs/HOLLOW-PLAN.md; id hollow): a 3D farm where right maths answers bring the rain that grows the crops.
 * Based on the open-source Harvest Hollow by Krasimir Kralev (MIT). The `hollow` server function makes and marks every
 * question from the pupil's maths focus and works out the farm. On the dashboard only while `hollowOn()` is true and the
 * teacher has the game on for the pupil's class.
 */
export const harvestHollow: GameDefinition = {
  order: 395,
  on: hollowOn,
  id: 'hollow',
  name: 'Harvest Hollow',
  tagline: 'Make it rain with maths and grow your farm',
  colours: ['#6fae45', '#2f5b1c'],
  Icon: HollowIcon,
  Play: HollowPlay,
  ranked: false,
  noBots: true,
  group: 'complex-maths',
  kind: 'build',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useHollowClassSwitch, save: saveHollowClassSwitch, about: HOLLOW_ABOUT },
    useSummary: useHollowSummary,
    progressColumns: { note: 'farm level', useCells: useHollowCells },
  },
};

export { hollowOn } from './switch';

export default harvestHollow;
