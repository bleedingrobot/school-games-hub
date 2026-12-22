import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { boundshotOn } from './switch';
import { BOUNDSHOT_ABOUT, saveBoundshotClassSwitch, useBoundshotCells, useBoundshotClassSwitch, useBoundshotSummary } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick.
const BoundshotPlay = lazy(() => import('./BoundshotPlay').then((m) => ({ default: m.BoundshotPlay })));

/** A little tank on a hill, lobbing a ball. */
function BoundshotIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#5bbcff" />
      <path d="M0 50 Q18 36 36 46 T64 44 V52 Q64 64 50 64 H14 Q0 64 0 50 Z" fill="#4caf50" />
      <path d="M28 30 Q42 6 56 26" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="1 6" strokeLinecap="round" />
      <circle cx="56" cy="27" r="5" fill="#ffd23f" stroke="#26222e" strokeWidth="2" />
      <path d="M20 32 L31 21" stroke="#26222e" strokeWidth="7" strokeLinecap="round" />
      <path d="M10 38 a10 9 0 0 1 20 0 z" fill="#ff8a3c" stroke="#26222e" strokeWidth="2.5" />
      <rect x="5" y="37" width="30" height="9" rx="4.5" fill="#4a4753" stroke="#26222e" strokeWidth="2.5" />
      <circle cx="22" cy="33" r="2.4" fill="#fff" />
    </svg>
  );
}

/**
 * Boundshot (docs/BOUNDSHOT-PLAN.md; id boundshot): two little tanks lob balls over hills in the wind, both aiming at once
 * (Boundshot by Joshua Garrison, MIT). Live with a friend on two devices, or the computer: 24 battles and Hill King. Built on the
 * shared two-player parts (docs/game-guide/12-two-player-live.md); its power comes only from right answers.
 */
export const boundshot: GameDefinition = {
  order: 833,
  on: boundshotOn,
  id: 'boundshot',
  name: 'Boundshot',
  tagline: 'Lob balls over the hills at a friend, and watch the wind',
  colours: ['#1f7fc4', '#c2410c'],
  Icon: BoundshotIcon,
  Play: BoundshotPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useBoundshotClassSwitch, save: saveBoundshotClassSwitch, about: BOUNDSHOT_ABOUT },
    useSummary: useBoundshotSummary,
    progressColumns: { note: 'battles', useCells: useBoundshotCells },
  },
};

export { boundshotOn } from './switch';

export default boundshot;
