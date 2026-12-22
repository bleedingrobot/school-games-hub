import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { dashOn } from './switch';
import { DASH_ABOUT, saveDashClassSwitch, useDashCells, useDashClassSwitch, useDashSummary } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick.
const DashPlay = lazy(() => import('./DashPlay').then((m) => ({ default: m.DashPlay })));

/** A yellow taxi with a parcel on its roof, under a city skyline. */
function DashIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#2f86e0" />
      <path d="M0 40 V24 H9 V14 H19 V28 H27 V18 H36 V26 H44 V11 H54 V22 H64 V40 Z" fill="#1c5cab" />
      <path d="M0 40 H64 V50 Q64 64 50 64 H14 Q0 64 0 50 Z" fill="#3a4356" />
      <path d="M6 57 h12 M26 57 h12 M46 57 h12" stroke="#ffe27a" strokeWidth="3" strokeLinecap="round" />
      <rect x="24" y="17" width="17" height="11" rx="2" fill="#d9913a" />
      <path d="M32.5 17 v11" stroke="#fff1c9" strokeWidth="3.5" />
      <path d="M8 48 V41 Q8 37 13 36 L18 29 Q20 27 23 27 H42 Q45 27 47 30 L51 36 Q58 37 58 42 V48 Z" fill="#ffc61a" />
      <path d="M20 36 L23.5 31 H31 V36 Z M34 36 V31 H42 L45.5 36 Z" fill="#17325c" />
      <path d="M10 42 h5 M51 42 h6" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="19" cy="48" r="6" fill="#1b2230" /><circle cx="19" cy="48" r="2.5" fill="#d5dce6" />
      <circle cx="47" cy="48" r="6" fill="#1b2230" /><circle cx="47" cy="48" r="2.5" fill="#d5dce6" />
    </svg>
  );
}

/**
 * Delivery Dash (docs/DASH-PLAN.md; id dash): a 3D city to race through, live for two pupils on two devices or against 20 rivals (from
 * delivery-dash by Lucas Arango, MIT). Two ladder questions each before every race. On the shared two-player rooms
 * (docs/game-guide/12-two-player-live.md).
 */
export const dash: GameDefinition = {
  order: 890,
  on: dashOn,
  id: 'dash',
  name: 'Delivery Dash',
  tagline: 'Race a friend through the city: gates, parcels and giant jumps',
  colours: ['#2f86e0', '#ffb400'],
  Icon: DashIcon,
  Play: DashPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'race',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useDashClassSwitch, save: saveDashClassSwitch, about: DASH_ABOUT },
    useSummary: useDashSummary,
    progressColumns: { note: 'matches', useCells: useDashCells },
  },
};

export default dash;
