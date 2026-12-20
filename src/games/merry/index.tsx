import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { MERRY_ABOUT, saveMerryClassSwitch, useMerryCells, useMerryClassSwitch, useMerrySummary } from './teacher';
import { merryOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const MerryPlay = lazy(() => import('./MerryPlay').then((m) => ({ default: m.MerryPlay })));

/** A happy whippet's face peeking over a garden gate on a cream watercolour tile. */
function MerryIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#f6efe0" />
      <circle cx="50" cy="14" r="7" fill="#f3c969" opacity="0.8" />
      <path d="M0 50 q16 -6 32 0 t32 0 v14 h-64 z" fill="#9cc47a" />
      <path d="M20 22 q-8 2 -9 14 q6 -2 9 -8 z" fill="#8a5a3c" />
      <path d="M44 22 q8 2 9 14 q-6 -2 -9 -8 z" fill="#8a5a3c" />
      <ellipse cx="32" cy="30" rx="12" ry="13" fill="#c98a5a" />
      <path d="M32 18 v24" stroke="#f3e4d0" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="32" cy="39" rx="6" ry="4.5" fill="#f3e4d0" />
      <ellipse cx="32" cy="37" rx="2.6" ry="2" fill="#2a1d16" />
      <circle cx="26.5" cy="28" r="2" fill="#2a1d16" />
      <circle cx="37.5" cy="28" r="2" fill="#2a1d16" />
      <rect x="6" y="42" width="52" height="5" rx="2" fill="#efe2c8" stroke="#6b5642" strokeWidth="1.2" />
      {[10, 20, 30, 40, 50].map((x) => <rect key={x} x={x} y="38" width="4" height="22" rx="1.5" fill="#efe2c8" stroke="#6b5642" strokeWidth="1.2" />)}
    </svg>
  );
}

/**
 * Merry's Big Escape (docs/MERRY-PLAN.md; id merry): a 3D watercolour dog adventure (Chris--A's MIT game, run in a frame
 * from public/merry/). Double stars! after a big win, talking Doug the dog warden round and the Treat tin need a right
 * answer; the `merry` server function makes and marks every question from the pupil's maths focus. On the dashboard only
 * while `merryOn()` is true and the teacher has the game on for the pupil's class.
 */
export const merryEscape: GameDefinition = {
  order: 499,
  on: merryOn,
  id: 'merry',
  name: 'Merry’s Big Escape',
  tagline: 'Escape the garden and sniff out the whole town',
  colours: ['#c98a5a', '#f6efe0'],
  Icon: MerryIcon,
  Play: MerryPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useMerryClassSwitch, save: saveMerryClassSwitch, about: MERRY_ABOUT },
    useSummary: useMerrySummary,
    progressColumns: { note: 'walks', useCells: useMerryCells },
  },
};

export { merryOn } from './switch';

export default merryEscape;
