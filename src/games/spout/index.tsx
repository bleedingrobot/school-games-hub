import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { SPOUT_ABOUT, saveSpoutClassSwitch, useSpoutCells, useSpoutClassSwitch, useSpoutSummary } from './teacher';
import { spoutOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick (the 3D world comes with it).
const SpoutPlay = lazy(() => import('./SpoutPlay').then((m) => ({ default: m.SpoutPlay })));

/** A blue spout ring with a little house rising out of it. */
function SpoutIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#7ccf6a" />
      <rect x="0" y="40" width="64" height="10" fill="#5d6470" />
      <ellipse cx="32" cy="44" rx="21" ry="10" fill="#85d4ff" />
      <ellipse cx="32" cy="44" rx="17" ry="7" fill="#2fa8ff" />
      <rect x="23" y="24" width="18" height="18" fill="#ffe2b0" />
      <path d="M20 26 L32 14 L44 26 z" fill="#e2553f" />
      <rect x="29" y="32" width="6" height="10" fill="#8a5a3c" />
    </svg>
  );
}

/**
 * Spout Town (docs/SPOUT-PLAN.md; id spout): a magic spout builds a 3D town out of bare ground (Snack Hole by SamadiPour, MIT, played in reverse); extra
 * time, a rent day and every shop buy need a right answer. The `spout` server function makes and marks
 * every question from the pupil's maths focus. On the dashboard only while `spoutOn()` is true and the teacher has the game
 * on for the pupil's class.
 */
export const spoutTown: GameDefinition = {
  order: 491,
  on: spoutOn,
  id: 'spout',
  name: 'Spout Town',
  tagline: 'Build the town, from benches to rockets',
  colours: ['#2fa8ff', '#0c2a50'],
  Icon: SpoutIcon,
  Play: SpoutPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'build',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useSpoutClassSwitch, save: saveSpoutClassSwitch, about: SPOUT_ABOUT },
    useSummary: useSpoutSummary,
    progressColumns: { note: 'brick carts', useCells: useSpoutCells },
  },
};

export { spoutOn } from './switch';

export default spoutTown;
