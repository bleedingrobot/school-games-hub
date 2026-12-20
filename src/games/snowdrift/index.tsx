import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { SNOWDRIFT_ABOUT, saveSnowdriftClassSwitch, useSnowdriftCells, useSnowdriftClassSwitch, useSnowdriftSummary } from './teacher';
import { snowdriftOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const SnowdriftPlay = lazy(() => import('./SnowdriftPlay').then((m) => ({ default: m.SnowdriftPlay })));

/** A round penguin in a red hat and scarf on blue snow, a pine tree behind. */
function SnowdriftIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#9ccbf0" />
      <path d="M0 46 q16 -8 32 -2 t32 -2 V64 H0 z" fill="#f4f8ff" />
      <path d="M50 14 l9 16 h-5 l7 12 h-22 l7 -12 h-5 z" fill="#2f7d55" />
      <ellipse cx="28" cy="40" rx="13" ry="15" fill="#1f2a44" />
      <ellipse cx="28" cy="43" rx="8.5" ry="11" fill="#fff" />
      <circle cx="24" cy="32" r="2" fill="#fff" />
      <circle cx="24.4" cy="32.3" r="1" fill="#111" />
      <circle cx="32" cy="32" r="2" fill="#fff" />
      <circle cx="32.4" cy="32.3" r="1" fill="#111" />
      <path d="M26 36 l2 3 l2 -3 z" fill="#f59e0b" />
      <path d="M16 27 q12 -16 24 0 z" fill="#d7372c" />
      <circle cx="40" cy="22" r="3" fill="#fff" />
      <rect x="17" y="26" width="22" height="3.5" rx="1.7" fill="#fff" />
      <path d="M18 47 q10 4 20 0 v3 q-10 4 -20 0 z" fill="#d7372c" />
      <circle cx="10" cy="12" r="1.5" fill="#fff" />
      <circle cx="20" cy="8" r="1.2" fill="#fff" />
      <circle cx="44" cy="6" r="1.3" fill="#fff" />
    </svg>
  );
}

/**
 * Snowdrift Valley (docs/SNOWDRIFT-PLAN.md; id snowdrift): a cozy 3D Christmas penguin valley (zaydm2's MIT test-penguin-game:
 * waddle, belly-slide the Summit Chute, ice fish, brew cocoa, find 15 hidden gifts). The gift bonus, doubling a fish's coins,
 * the lucky snowflake and the Outfitter deal need a right answer; the `snowdrift` server function makes and marks every
 * question from the pupil's maths focus. On the dashboard only while `snowdriftOn()` is true and the teacher has the game on
 * for the pupil's class.
 */
export const snowdrift: GameDefinition = {
  order: 575,
  on: snowdriftOn,
  id: 'snowdrift',
  name: 'Snowdrift Valley',
  tagline: 'Slide, fish and find gifts in a cozy penguin valley',
  colours: ['#bfe3ff', '#2b5b9c'],
  Icon: SnowdriftIcon,
  Play: SnowdriftPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'build',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useSnowdriftClassSwitch, save: saveSnowdriftClassSwitch, about: SNOWDRIFT_ABOUT },
    useSummary: useSnowdriftSummary,
    progressColumns: { note: 'maths sets', useCells: useSnowdriftCells },
  },
};

export { snowdriftOn } from './switch';

export default snowdrift;
