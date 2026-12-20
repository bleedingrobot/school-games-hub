import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { CINDERWATCH_ABOUT, saveCinderwatchEnabled, useCinderwatchCells, useCinderwatchClassSwitch, useCinderwatchSummary } from './teacher';
import { cinderwatchOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const CinderwatchPlay = lazy(() => import('./CinderwatchPlay').then((m) => ({ default: m.CinderwatchPlay })));

/** A stone beacon tower with a big flame on a dark night tile. */
function CinderwatchIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id="cw-icon-glow" cx="0.5" cy="0.32" r="0.6">
          <stop offset="0" stopColor="#ffb347" stopOpacity="0.9" />
          <stop offset="1" stopColor="#1a1430" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="#1a1430" />
      <rect width="64" height="64" rx="14" fill="url(#cw-icon-glow)" />
      <path d="M22 58 L26 30 H38 L42 58 Z" fill="#5d5a6e" stroke="#2c2838" strokeWidth="2" strokeLinejoin="round" />
      <rect x="22" y="26" width="20" height="6" rx="1.5" fill="#7a768c" stroke="#2c2838" strokeWidth="2" />
      <path d="M27 40 h4 M33 46 h4 M28 52 h4" stroke="#3b3848" strokeWidth="2" strokeLinecap="round" />
      <path d="M32 6 C40 14 40 20 37 25 H27 C24 20 25 13 32 6 Z" fill="#ff8a3c" stroke="#c2461a" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M32 13 C36 18 35 22 34 25 H30 C29 22 29 18 32 13 Z" fill="#ffe2a0" />
    </svg>
  );
}

/**
 * Cinderwatch (docs/CINDERWATCH-PLAN.md; id cinderwatch): a 3D tower defence over twenty lands, from the open-source game by
 * kevintngo (MIT). Every tower built or upgraded needs a right answer; the `cinderwatch` server function makes and marks them
 * and checks every battle. On the dashboard only while `cinderwatchOn()` is true and the teacher has it on for the class.
 */
export const cinderwatch: GameDefinition = {
  order: 470,
  on: cinderwatchOn,
  id: 'cinderwatch',
  name: 'Cinderwatch',
  tagline: 'Build towers with maths and guard the beacon from monsters',
  colours: ['#c2461a', '#2a1f4a'],
  Icon: CinderwatchIcon,
  Play: CinderwatchPlay,
  ranked: false,
  noBots: true,
  group: 'complex-maths',
  kind: 'build',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useCinderwatchClassSwitch, save: saveCinderwatchEnabled, about: CINDERWATCH_ABOUT },
    useSummary: useCinderwatchSummary,
    progressColumns: { note: 'lands won', useCells: useCinderwatchCells },
  },
};

export default cinderwatch;
