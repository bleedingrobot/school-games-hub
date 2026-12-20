import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { BRAWL_ABOUT, saveBrawlEnabled, useBrawlCells, useBrawlClassSwitch, useBrawlSummary } from './teacher';
import { brawlOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const BrawlPlay = lazy(() => import('./BrawlPlay').then((m) => ({ default: m.BrawlPlay })));
const BrawlTeacherSettings = lazy(() => import('./TeacherBrawl').then((m) => ({ default: m.BrawlTeacherSettings })));

/** Two little toy robots squaring up, one orange and one teal, on a dark neon tile. */
function BrawlIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="bb-icon-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a2aa8" />
          <stop offset="1" stopColor="#1b0f3d" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#bb-icon-bg)" />
      <rect x="0" y="50" width="64" height="14" rx="4" fill="#ff3fa4" opacity="0.5" />
      {/* orange robot, left */}
      <rect x="9" y="30" width="16" height="18" rx="3" fill="#ff8a1f" stroke="#7a3a00" strokeWidth="1.6" />
      <circle cx="17" cy="23" r="7" fill="#ffa84a" stroke="#7a3a00" strokeWidth="1.6" />
      <rect x="12" y="21" width="10" height="4" rx="2" fill="#1a1030" />
      <path d="M17 16 V11" stroke="#7a3a00" strokeWidth="1.6" /><circle cx="17" cy="10" r="2" fill="#ffe14a" />
      <circle cx="30" cy="36" r="6" fill="#ff5a3a" stroke="#7a1a00" strokeWidth="1.6" />
      {/* teal robot, right */}
      <rect x="39" y="30" width="16" height="18" rx="3" fill="#1fb5a8" stroke="#0b4f48" strokeWidth="1.6" />
      <circle cx="47" cy="23" r="7" fill="#46d6c9" stroke="#0b4f48" strokeWidth="1.6" />
      <rect x="42" y="21" width="10" height="4" rx="2" fill="#1a1030" />
      <path d="M47 16 V11" stroke="#0b4f48" strokeWidth="1.6" /><circle cx="47" cy="10" r="2" fill="#ff7ad0" />
      <circle cx="34" cy="38" r="6" fill="#3a8fff" stroke="#10306a" strokeWidth="1.6" />
      <path d="M32 24 l2 -5 l2 5 l5 1 l-4 3 l1 5 l-4 -3 l-4 3 l1 -5 l-4 -3 z" fill="#fff6a0" opacity="0.9" transform="translate(-1 -6) scale(0.7)" />
    </svg>
  );
}

/**
 * Bolt Brawlers (docs/BRAWL-PLAN.md; id brawl): a 1-on-1 cartoon robot fighting game over twelve rivals in three leagues,
 * with maths in the Super charge and the Garage shop. The `brawl` server function makes and marks the maths and replays every
 * fight. On the dashboard only while `brawlOn()` is true and the teacher has the game on for the pupil's class.
 */
export const brawl: GameDefinition = {
  order: 430,
  on: brawlOn,
  id: 'brawl',
  name: 'Bolt Brawlers',
  tagline: 'Build a toy robot and fight your way up the Neon Tower',
  colours: ['#7a2fd0', '#ff3fa4'],
  Icon: BrawlIcon,
  Play: BrawlPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useBrawlClassSwitch, save: saveBrawlEnabled, about: BRAWL_ABOUT },
    useSummary: useBrawlSummary,
    progressColumns: { note: 'rivals beaten', useCells: useBrawlCells },
    Settings: BrawlTeacherSettings,
  },
};

export default brawl;
