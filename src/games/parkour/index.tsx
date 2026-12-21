import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { PARKOUR_ABOUT, saveParkourClassSwitch, useParkourCells, useParkourClassSwitch, useParkourSummary } from './teacher';
import { parkourOn } from './switch';

// Loaded only when someone opens the game, so the dashboard (and the 3D engine) stays quick.
const ParkourPlay = lazy(() => import('./ParkourPlay').then((m) => ({ default: m.ParkourPlay })));

/** A little space runner jumping between floating platforms under a starry sky. */
function ParkourIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#1b1550" />
      <circle cx="12" cy="12" r="1.3" fill="#fff" /><circle cx="50" cy="9" r="1" fill="#fff" /><circle cx="44" cy="22" r="1.2" fill="#cfe" /><circle cx="20" cy="26" r="0.9" fill="#fff" />
      <rect x="4" y="50" width="20" height="5" rx="1.5" fill="#22c3b4" />
      <rect x="40" y="40" width="20" height="5" rx="1.5" fill="#ff6fcf" />
      <path d="M14 48 q14 -30 34 -10" stroke="#ffd54a" strokeWidth="1.6" strokeDasharray="3 3" fill="none" />
      <rect x="27" y="22" width="10" height="11" rx="2" fill="#22c3b4" />
      <circle cx="32" cy="18" r="5" fill="#f4f7fb" />
      <rect x="29" y="16.5" width="6" height="2.6" rx="1" fill="#2a6bff" />
      <path d="M28 33 l-4 7 M36 33 l5 5" stroke="#f4f7fb" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M27 25 l-5 -4 M37 25 l5 -5" stroke="#f4f7fb" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Parkour Universe (docs/PARKOUR-PLAN.md; id parkour): a 3D parkour obby of floating courses, seeded levels and space
 * worlds with build mode (Parkour Universe by Isaac Olmstead, MIT). Rocket boots, a Time bonus, each new world and each
 * new runner need a right answer; the `parkour` server function makes and marks every question from the pupil's maths
 * focus. On the dashboard only while `parkourOn()` is true and the teacher has the game on for the pupil's class.
 */
export const parkour: GameDefinition = {
  order: 590,
  on: parkourOn,
  id: 'parkour',
  name: 'Parkour Universe',
  tagline: 'Jump, sprint and turbo bounce across space courses',
  colours: ['#22c3b4', '#7a3fd6'],
  Icon: ParkourIcon,
  Play: ParkourPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useParkourClassSwitch, save: saveParkourClassSwitch, about: PARKOUR_ABOUT },
    useSummary: useParkourSummary,
    progressColumns: { note: 'sets', useCells: useParkourCells },
  },
};

export { parkourOn } from './switch';

export default parkour;
