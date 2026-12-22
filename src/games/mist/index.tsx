import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { MIST_ABOUT, saveMistClassSwitch, useMistCells, useMistClassSwitch, useMistSummary } from './teacher';
import { mistOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const MistPlay = lazy(() => import('./MistPlay').then((m) => ({ default: m.MistPlay })));

/** A shiny chrome marble rolling down a floating ramp, out of the fog. */
function MistIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#6d8fb3" />
      <path d="M6 30 L40 44 L58 36 L24 22 Z" fill="#f2b56b" stroke="#7a4a1e" strokeWidth="2" strokeLinejoin="round" />
      <path d="M6 30 v7 L40 51 v-7 Z" fill="#c9813c" stroke="#7a4a1e" strokeWidth="2" strokeLinejoin="round" />
      <path d="M40 44 v7 L58 43 v-7 Z" fill="#a9652a" stroke="#7a4a1e" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="32" cy="24" r="12" fill="#dfe6ee" stroke="#3b4a5e" strokeWidth="2" />
      <path d="M21 27 a12 12 0 0 0 22 0 q-11 5 -22 0 z" fill="#8a9bb0" />
      <circle cx="28" cy="19" r="3.4" fill="#fff" />
      <g fill="#fff" opacity="0.85">
        <circle cx="10" cy="56" r="9" /><circle cx="24" cy="59" r="9" /><circle cx="40" cy="60" r="8" /><circle cx="55" cy="57" r="9" />
      </g>
    </svg>
  );
}

/**
 * Marble Mist (docs/MIST-PLAN.md; id mist): steer a marble down 44 floating courses in thick fog against ten others, or bet
 * play coins on who wins (nearbycoder's MIT Marble Mist, the same courses). A turbo roll, bubbles, bonus coins and new
 * marbles need a right answer; the `mist` server function makes and marks every question from the pupil's maths focus and
 * counts finished races. On the dashboard only while `mistOn()` is true and the teacher has the game on for the pupil's class.
 */
export const mist: GameDefinition = {
  order: 690,
  on: mistOn,
  id: 'mist',
  name: 'Marble Mist',
  tagline: 'Race your marble down foggy sky courses',
  colours: ['#6d8fb3', '#f2a03d'],
  Icon: MistIcon,
  Play: MistPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'race',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useMistClassSwitch, save: saveMistClassSwitch, about: MIST_ABOUT },
    useSummary: useMistSummary,
    progressColumns: { note: 'races finished', useCells: useMistCells },
  },
};

export { mistOn } from './switch';

export default mist;
