import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { saveTussleClassSwitch, TUSSLE_ABOUT, useTussleCells, useTussleClassSwitch, useTussleSummary } from './teacher';
import { tussleOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const TusslePlay = lazy(() => import('./TusslePlay').then((m) => ({ default: m.TusslePlay })));

/** Two towers, one taller, with a star above. */
function TussleIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#9fdcff" />
      <path d="M0 50 Q16 42 32 48 T64 46 V50 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 Z" fill="#5cb85a" />
      <rect x="10" y="24" width="16" height="30" fill="#d9694f" />
      <path d="M10 32 h16 M10 40 h16 M10 48 h16 M18 24 v8 M14 32 v8 M22 32 v8 M18 40 v8" stroke="#a5432f" strokeWidth="1.500" />
      <path d="M7 24 L18 8 L29 24 Z" fill="#e5484d" />
      <rect x="40" y="36" width="15" height="18" fill="#7fd6b0" />
      <path d="M40 45 h15 M47 36 v9 M44 45 v9 M51 45 v9" stroke="#469a78" strokeWidth="1.500" />
      <path d="M37 36 a10.500 10.500 0 0 1 21 0 Z" fill="#3f8ae0" />
      <path d="M44 9 l2.300 4.800 5.200 .7 -3.800 3.600 .9 5.200 -4.600 -2.500 -4.600 2.500 .9 -5.200 -3.800 -3.600 5.200 -.7 Z" fill="#ffd23f" stroke="#c98a07" strokeWidth="1.200" />
    </svg>
  );
}

/**
 * Tower Tussle (docs/TUSSLE-PLAN.md; id tussle): a quick card duel, live against a friend on their own device or against 20
 * rivals. Cards build your tower or bump theirs (rules after ArcoMage HD by Tom Chen, MIT; cards and pictures our own). Stars
 * for powers come from the pupil's own ladder questions, made and marked by the shared `duo` server function. On the dashboard
 * while `tussleOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const tussle: GameDefinition = {
  order: 1080,
  on: tussleOn,
  id: 'tussle',
  name: 'Tower Tussle',
  tagline: 'Play cards to build your tower and bump theirs, with a friend or against 20 silly rivals',
  colours: ['#c2492f', '#6a2a7c'],
  Icon: TussleIcon,
  Play: TusslePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'board',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useTussleClassSwitch, save: saveTussleClassSwitch, about: TUSSLE_ABOUT },
    useSummary: useTussleSummary,
    progressColumns: { note: 'matches', useCells: useTussleCells },
  },
};

export { tussleOn } from './switch';

export default tussle;
