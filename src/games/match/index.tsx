import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { MATCH_ABOUT, saveMatchClassSwitch, useMatchCells, useMatchClassSwitch, useMatchSummary } from './teacher';
import { matchOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const MatchPlay = lazy(() => import('./MatchPlay').then((m) => ({ default: m.MatchPlay })));

/** A violin, a piano key strip and a drum on a purple stage, with a note above. */
function MatchIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#6c5ce7" />
      <rect x="6" y="34" width="16" height="16" rx="4" fill="#f78fb3" />
      <rect x="24" y="34" width="16" height="16" rx="4" fill="#74b9ff" />
      <rect x="42" y="34" width="16" height="16" rx="4" fill="#55efc4" />
      <rect x="6" y="16" width="16" height="16" rx="4" fill="#ffeaa7" />
      <rect x="24" y="16" width="16" height="16" rx="4" fill="#f78fb3" />
      <rect x="42" y="16" width="16" height="16" rx="4" fill="#fdcb6e" />
      <path d="M30 22 v8" stroke="#2d1b69" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="28" cy="30" r="2.6" fill="#2d1b69" />
      <path d="M30 22 q4 1 5 4" stroke="#2d1b69" strokeWidth="2" fill="none" strokeLinecap="round" />
      <rect x="27" y="37" width="2" height="10" fill="#2d1b69" />
      <rect x="31" y="37" width="2" height="10" fill="#2d1b69" />
      <rect x="35" y="37" width="2" height="10" fill="#2d1b69" />
      <circle cx="50" cy="42" r="5" fill="#00b894" stroke="#2d1b69" strokeWidth="1.5" />
      <path d="M10 42 l8 0" stroke="#2d1b69" strokeWidth="2" strokeLinecap="round" />
      <path d="M8 4 l48 0" stroke="#fff" strokeOpacity="0.2" />
    </svg>
  );
}

/**
 * Musical Match Saga (docs/MATCH-PLAN.md; id match): a match-3 game with instruments (Hannah Olbrich's MIT Musical Match
 * Saga: swap instruments into rows of three, 20 levels with goals, moves and a gentle clock). Five more moves, more time,
 * a power note and the encore bonus need a right answer; the `match` server function makes and marks every question from the
 * pupil's maths focus. On the dashboard only while `matchOn()` is true and the teacher has the game on for the pupil's
 * class.
 */
export const match: GameDefinition = {
  order: 570,
  on: matchOn,
  id: 'match',
  name: 'Musical Match Saga',
  tagline: 'Swap instruments into rows of three',
  colours: ['#a29bfe', '#6c5ce7'],
  Icon: MatchIcon,
  Play: MatchPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'puzzle',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useMatchClassSwitch, save: saveMatchClassSwitch, about: MATCH_ABOUT },
    useSummary: useMatchSummary,
    progressColumns: { note: 'maths sets', useCells: useMatchCells },
  },
};

export { matchOn } from './switch';

export default match;
