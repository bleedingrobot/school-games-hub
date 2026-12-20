import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { WHISKER_ABOUT, saveWhiskerClassSwitch, useWhiskerCells, useWhiskerClassSwitch, useWhiskerSummary } from './teacher';
import { whiskerOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const WhiskerPlay = lazy(() => import('./WhiskerPlay').then((m) => ({ default: m.WhiskerPlay })));

/** A grey pixel mouse between two wooden crates, a cheese wedge, and a sleepy cat's ears, on plum. */
function WhiskerIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#3b2550" />
      <rect x="6" y="34" width="18" height="18" rx="2" fill="#b7793f" stroke="#7a4a22" strokeWidth="2" />
      <path d="M6 34 L24 52 M24 34 L6 52" stroke="#7a4a22" strokeWidth="2" />
      <rect x="40" y="34" width="18" height="18" rx="2" fill="#b7793f" stroke="#7a4a22" strokeWidth="2" />
      <path d="M40 34 L58 52 M58 34 L40 52" stroke="#7a4a22" strokeWidth="2" />
      <path d="M40 8 L58 14 L40 22 Z" fill="#fcd34d" stroke="#d97706" strokeWidth="1.5" />
      <circle cx="46" cy="14" r="1.6" fill="#d97706" />
      <path d="M8 22 l3 -8 l4 6 M24 22 l-3 -8 l-4 6" fill="#f59e0b" />
      <ellipse cx="16" cy="24" rx="9" ry="6" fill="#f59e0b" />
      <path d="M11 24 q2 1.5 4 0 M17 24 q2 1.5 4 0" stroke="#1f2937" strokeWidth="1.2" fill="none" />
      <ellipse cx="32" cy="46" rx="7" ry="5.5" fill="#d9d3e6" />
      <circle cx="27" cy="39" r="3.5" fill="#d9d3e6" />
      <circle cx="37" cy="39" r="3.5" fill="#d9d3e6" />
      <circle cx="27" cy="39" r="1.8" fill="#f9a8c0" />
      <circle cx="37" cy="39" r="1.8" fill="#f9a8c0" />
      <circle cx="30" cy="45" r="1" fill="#1f2937" />
      <circle cx="34" cy="45" r="1" fill="#1f2937" />
      <circle cx="32" cy="48" r="1.2" fill="#f472b6" />
    </svg>
  );
}

/**
 * Whisker Trap (docs/WHISKER-PLAN.md; id whisker): jcackowski's MIT crate puzzle (a mouse pushes crates to box in the
 * cats; trapped cats turn to cheese). An extra life when the last is lost, a sleepy start, the cheese bonus and trying a new
 * mouse colour need a right answer; the `whisker` server function makes and marks every question from the pupil's maths
 * focus. On the dashboard only while `whiskerOn()` is true and the teacher has the game on for the pupil's class.
 */
export const whisker: GameDefinition = {
  order: 540,
  on: whiskerOn,
  id: 'whisker',
  name: 'Whisker Trap',
  tagline: 'Push crates to trap the cats',
  colours: ['#fcd34d', '#3b2550'],
  Icon: WhiskerIcon,
  Play: WhiskerPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'puzzle',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useWhiskerClassSwitch, save: saveWhiskerClassSwitch, about: WHISKER_ABOUT },
    useSummary: useWhiskerSummary,
    progressColumns: { note: 'maths sets', useCells: useWhiskerCells },
  },
};

export { whiskerOn } from './switch';

export default whisker;
