import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { RUGBY_ABOUT, saveRugbyClassSwitch, useRugbyCells, useRugbyClassSwitch, useRugbySummary } from './teacher';
import { rugbyOn } from './switch';

// Loaded only when someone opens the game, so the dashboard (and the 3D engine) stays quick.
const RugbyPlay = lazy(() => import('./RugbyPlay').then((m) => ({ default: m.RugbyPlay })));

/** Rugby posts on a sunny green park with a ball flying between them. */
function RugbyIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#7cc4f2" />
      <circle cx="52" cy="12" r="6" fill="#ffe27a" />
      <path d="M0 40 q16 -8 32 -4 t32 -2 v30 h-64 z" fill="#5a9a3e" />
      <path d="M0 46 h64 v18 h-64 z" fill="#5fae3e" />
      <path d="M20 14 v38 M44 14 v38" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      <path d="M20 34 h24" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
      <rect x="18" y="44" width="4" height="8" rx="1" fill="#1c1c1c" />
      <rect x="42" y="44" width="4" height="8" rx="1" fill="#1c1c1c" />
      <ellipse cx="32" cy="22" rx="6.5" ry="4" transform="rotate(-30 32 22)" fill="#f5f2ea" stroke="#8a5a10" strokeWidth="1.2" />
      <path d="M28.5 24 l7 -4" stroke="#c8102e" strokeWidth="1.6" />
    </svg>
  );
}

/**
 * Rugby Goal Kick (docs/RUGBY-PLAN.md; id rugby): kick conversions at a sunny Kiwi park, reading the wind (Rugby Goal Kick
 * by Neo Malesa, MIT). A Coach's tip, a Second chance and each new ball need a right answer; the `rugby` server function
 * makes and marks every question from the pupil's maths focus. On the dashboard only while `rugbyOn()` is true and the
 * teacher has the game on for the pupil's class.
 */
export const rugbyGoalKick: GameDefinition = {
  order: 567,
  on: rugbyOn,
  id: 'rugby',
  name: 'Rugby Goal Kick',
  tagline: 'Read the wind and kick goals at a sunny Kiwi park',
  colours: ['#5fae3e', '#1c1c1c'],
  Icon: RugbyIcon,
  Play: RugbyPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useRugbyClassSwitch, save: saveRugbyClassSwitch, about: RUGBY_ABOUT },
    useSummary: useRugbySummary,
    progressColumns: { note: 'sets', useCells: useRugbyCells },
  },
};

export { rugbyOn } from './switch';

export default rugbyGoalKick;
