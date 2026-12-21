import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { CLAW_ABOUT, saveClawClassSwitch, useClawCells, useClawClassSwitch, useClawSummary } from './teacher';
import { clawOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick (the 3D machine and its physics come with it).
const ClawPlay = lazy(() => import('./ClawPlay').then((m) => ({ default: m.ClawPlay })));

/** A pink claw machine with a silver claw over a pile of toys. */
function ClawIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#2a1d4f" />
      <rect x="12" y="8" width="40" height="50" rx="6" fill="#ff5871" />
      <rect x="16" y="14" width="32" height="28" rx="3" fill="#bff3f3" />
      <rect x="16" y="14" width="32" height="3" fill="#c3c9d4" />
      <line x1="32" y1="17" x2="32" y2="26" stroke="#c3c9d4" strokeWidth="2" />
      <path d="M26 32 L29 26 L35 26 L38 32" stroke="#e8ecf2" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="24" cy="38" r="4" fill="#8a5a33" />
      <circle cx="33" cy="39" r="4" fill="#fbf6ea" />
      <circle cx="41" cy="38" r="4" fill="#e8b923" />
      <rect x="20" y="46" width="10" height="7" rx="2" fill="#38c6b8" />
      <circle cx="40" cy="49" r="3.5" fill="#ffd257" />
    </svg>
  );
}

/**
 * Claw Machine (docs/CLAW-PLAN.md; id claw): steer a 3D claw, drop it and win NZ plush toys for an album (from neciszhang's
 * MIT claw3d, with our own toys and claw made in code). Each go costs a play coin kept on the server; a coin top-up, a
 * Super grip and doubling a toy's stars each need a right answer. The `claw` server function makes and marks every
 * question from the pupil's maths focus. On the dashboard only while `clawOn()` is true and the teacher has the game on
 * for the pupil's class.
 */
export const claw: GameDefinition = {
  order: 578,
  on: clawOn,
  id: 'claw',
  name: 'Claw Machine',
  tagline: 'Steer the claw and win toys for your album',
  colours: ['#ff5871', '#2a1d4f'],
  Icon: ClawIcon,
  Play: ClawPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useClawClassSwitch, save: saveClawClassSwitch, about: CLAW_ABOUT },
    useSummary: useClawSummary,
    progressColumns: { note: 'coin crates', useCells: useClawCells },
  },
};

export { clawOn } from './switch';

export default claw;
