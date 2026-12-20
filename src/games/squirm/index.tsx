import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { SQUIRM_ABOUT, saveSquirmClassSwitch, useSquirmCells, useSquirmClassSwitch, useSquirmSummary } from './teacher';
import { squirmOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const SquirmPlay = lazy(() => import('./SquirmPlay').then((m) => ({ default: m.SquirmPlay })));

/** A smiling pink worm peeking out of its burrow on a green garden tile. */
function SquirmIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#8cc673" />
      <rect x="6" y="6" width="24" height="24" rx="6" fill="#b9e49e" />
      <rect x="34" y="34" width="24" height="24" rx="6" fill="#b9e49e" />
      <ellipse cx="32" cy="52" rx="17" ry="6" fill="#5e4234" />
      <path d="M22 52 C22 38 24 30 32 30 C40 30 42 38 42 52 Z" fill="#ffb3c8" stroke="#5b4436" strokeWidth="2" />
      <circle cx="32" cy="24" r="12" fill="#ffb3c8" stroke="#5b4436" strokeWidth="2" />
      <path d="M26 22 q2 -2.5 4 0 M34 22 q2 -2.5 4 0" stroke="#3b2a22" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M28 28 q4 4 8 0" stroke="#9c4459" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="24.5" cy="27" r="2" fill="#ff6f96" opacity="0.7" />
      <circle cx="39.5" cy="27" r="2" fill="#ff6f96" opacity="0.7" />
      <path d="M50 10 v14" stroke="#b98a62" strokeWidth="2" />
      <path d="M50 10 l9 3 l-9 3 z" fill="#f27da2" />
    </svg>
  );
}

/**
 * Squirm (docs/SQUIRM-PLAN.md; id squirm): steer a worm through little 3D garden patches to its burrow at exactly the
 * right length (Farzin Mirzaie's MIT Squirm, same patches, wardrobe, daily patch and meadow). A hint once the seeds run
 * out, the bonus seeds after a win, the garden gate to each new chapter and trying on a new wardrobe item need a right
 * answer; the `squirm` server function makes and marks every question from the pupil's maths focus. On the dashboard only
 * while `squirmOn()` is true and the teacher has the game on for the pupil's class.
 */
export const squirm: GameDefinition = {
  order: 498,
  on: squirmOn,
  id: 'squirm',
  name: 'Squirm',
  tagline: 'Wiggle the worm home through the garden',
  colours: ['#ffb3c8', '#8cc673'],
  Icon: SquirmIcon,
  Play: SquirmPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useSquirmClassSwitch, save: saveSquirmClassSwitch, about: SQUIRM_ABOUT },
    useSummary: useSquirmSummary,
    progressColumns: { note: 'maths sets', useCells: useSquirmCells },
  },
};

export { squirmOn } from './switch';

export default squirm;
