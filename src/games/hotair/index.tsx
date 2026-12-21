import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { HOTAIR_ABOUT, saveHotAirClassSwitch, useHotAirCells, useHotAirClassSwitch, useHotAirSummary } from './teacher';
import { hotairOn } from './switch';

// Loaded only when someone opens the game, so the dashboard (and the 3D engine) stays quick.
const HotAirPlay = lazy(() => import('./HotAirPlay').then((m) => ({ default: m.HotAirPlay })));

/** A striped hot-air balloon over green fields under a blue sky. */
function HotAirIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#7fb4e0" />
      <path d="M0 50 q16 -6 32 -3 t32 -2 v19 h-64 z" fill="#7aa44c" />
      <path d="M0 56 h64 v8 h-64 z" fill="#5f8f3a" />
      <path d="M32 6 c-11 0 -17 8 -17 16 c0 8 8 14 13 20 h8 c5 -6 13 -12 13 -20 c0 -8 -6 -16 -17 -16 z" fill="#d6362c" />
      <path d="M32 6 c-4 0 -7 8 -7 16 c0 8 3 14 4 20 h6 c1 -6 4 -12 4 -20 c0 -8 -3 -16 -7 -16 z" fill="#f2c230" />
      <path d="M17 24 h30" stroke="#f6f1e4" strokeWidth="3" />
      <path d="M28.5 42 l1 6 M35.5 42 l-1 6" stroke="#2a2622" strokeWidth="1.2" />
      <rect x="28" y="47" width="8" height="6" rx="1.2" fill="#8a5a2a" />
    </svg>
  );
}

/**
 * Hot Air (docs/HOTAIR-PLAN.md; id hotair): fly a hot-air balloon as far as the propane lasts and land softly (Hot Air
 * by Jakub W. Adamczyk, MIT). A Weather report, a Top up, a Landing bonus and each new balloon colour need a right answer; the `hotair` server function
 * makes and marks every question from the pupil's maths focus. On the dashboard only while `hotairOn()` is true and the
 * teacher has the game on for the pupil's class.
 */
export const hotAir: GameDefinition = {
  order: 580,
  on: hotairOn,
  id: 'hotair',
  name: 'Hot Air',
  tagline: 'Ride the winds in a hot-air balloon and land softly',
  colours: ['#d6362c', '#f2c230'],
  Icon: HotAirIcon,
  Play: HotAirPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useHotAirClassSwitch, save: saveHotAirClassSwitch, about: HOTAIR_ABOUT },
    useSummary: useHotAirSummary,
    progressColumns: { note: 'sets', useCells: useHotAirCells },
  },
};

export { hotairOn } from './switch';

export default hotAir;
