import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { doodledashOn } from './switch';
import { DASH_ABOUT, saveDoodledashClassSwitch, useDoodledashCells, useDoodledashClassSwitch, useDoodledashSummary } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick.
const DashPlay = lazy(() => import('./DashPlay').then((m) => ({ default: m.DashPlay })));

/** Nib the robot with a pencil. */
function DashIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#ffd23f" />
      <path d="M6 54 q8 -10 15 -2 t15 -1 t14 -3" fill="none" stroke="#d9348a" strokeWidth="4" strokeLinecap="round" />
      <path d="M30 14 v-6" stroke="#1d2a5c" strokeWidth="3" />
      <circle cx="30" cy="7" r="4" fill="#ff5436" />
      <rect x="9" y="14" width="42" height="31" rx="11" fill="#2f6be8" />
      <rect x="15" y="20" width="30" height="19" rx="7" fill="#111b45" />
      <path d="M20 29 q3 -5 6 0 M34 29 q3 -5 6 0 M25 33 q5 4 10 0" fill="none" stroke="#ffd23f" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M47 51 L57 29 L62 31 L52 53 L46 57 Z" fill="#ff9426" stroke="#1d2a5c" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Doodle Dash (docs/DOODLEDASH-PLAN.md; id doodledash, as `doodle` is Doodle Drive): two pupils on two devices draw the same word,
 * and the first drawing Nib can guess wins it; or 24 rivals and the Marathon on your own (from doodle-dash by
 * chillshreyansh-netizen, MIT). Two ladder questions each before every second word. On the shared two-player rooms
 * (docs/game-guide/12-two-player-live.md).
 */
export const doodledash: GameDefinition = {
  order: 890,
  on: doodledashOn,
  id: 'doodledash',
  name: 'Doodle Dash',
  tagline: 'Race a friend to draw what Nib the robot can guess',
  colours: ['#d9348a', '#2f6be8'],
  Icon: DashIcon,
  Play: DashPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useDoodledashClassSwitch, save: saveDoodledashClassSwitch, about: DASH_ABOUT },
    useSummary: useDoodledashSummary,
    progressColumns: { note: 'matches', useCells: useDoodledashCells },
  },
};

export default doodledash;
