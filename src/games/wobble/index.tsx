import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { WOBBLE_ABOUT, saveWobbleClassSwitch, useWobbleCells, useWobbleClassSwitch, useWobbleSummary } from './teacher';
import { wobbleOn } from './switch';

// Loaded only when someone opens the game, so the dashboard (and the 3D engine) stays quick.
const WobblePlay = lazy(() => import('./WobblePlay').then((m) => ({ default: m.WobblePlay })));

/** A round wobbler with an antenna running over a bright toy course. */
function WobbleIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#7fa8ff" />
      <path d="M0 46 L64 40 V64 H0 Z" fill="#2fb3e8" />
      <path d="M0 54 L64 50 V64 H0 Z" fill="#5fd44a" />
      <rect x="6" y="20" width="22" height="6" rx="3" fill="#f5273f" transform="rotate(-12 17 23)" />
      <rect x="10" y="20" width="4" height="6" fill="#ffd400" transform="rotate(-12 17 23)" />
      <rect x="20" y="20" width="4" height="6" fill="#ffd400" transform="rotate(-12 17 23)" />
      <ellipse cx="40" cy="38" rx="12" ry="14" fill="#ff7a5c" stroke="#2a2440" strokeWidth="2.5" />
      <ellipse cx="44" cy="34" rx="3" ry="4" fill="#fff" />
      <circle cx="45" cy="35" r="1.6" fill="#2a2440" />
      <path d="M40 24 q2 -8 6 -10" stroke="#2a2440" strokeWidth="2" fill="none" />
      <circle cx="46.5" cy="13.5" r="3" fill="#ffd25e" stroke="#2a2440" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Wobble Rush (docs/WOBBLE-PLAN.md; id wobble): a toy-like 3D obstacle-course race against four computer racers
 * (Wobble Rush 3D by YeonGyu Kim, MIT). A Turbo start, a Bounce shield, a Time bonus and each new wobbler colour need a
 * right answer; the `wobble` server function makes and marks every question from the pupil's maths focus. On the
 * dashboard only while `wobbleOn()` is true and the teacher has the game on for the pupil's class.
 */
export const hotAir: GameDefinition = {
  order: 640,
  on: wobbleOn,
  id: 'wobble',
  name: 'Wobble Rush',
  tagline: 'Run, jump and dive over a toy obstacle course',
  colours: ['#ff7a5c', '#2fb3e8'],
  Icon: WobbleIcon,
  Play: WobblePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useWobbleClassSwitch, save: saveWobbleClassSwitch, about: WOBBLE_ABOUT },
    useSummary: useWobbleSummary,
    progressColumns: { note: 'sets', useCells: useWobbleCells },
  },
};

export { wobbleOn } from './switch';

export default hotAir;
