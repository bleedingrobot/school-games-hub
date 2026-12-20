import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { DOODLE_ABOUT, saveDoodleClassSwitch, useDoodleCells, useDoodleClassSwitch, useDoodleSummary } from './teacher';
import { doodleOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const DoodlePlay = lazy(() => import('./DoodlePlay').then((m) => ({ default: m.DoodlePlay })));

/** A hand-drawn red car with two wheels on a yellow paper tile, driving towards a little flag. */
function DoodleIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#ffc928" />
      <rect x="5" y="5" width="54" height="54" rx="11" fill="#fbf6ea" />
      <path d="M6 50 q14 -6 26 -2 t26 -3 v8 a6 6 0 0 1 -6 6 h-40 a6 6 0 0 1 -6 -6 z" fill="#17b884" stroke="#17150f" strokeWidth="2" />
      <path d="M12 38 q1 -9 9 -10 l5 -6 q8 -3 14 1 l4 6 q6 0 6 8 l-1 3 h-36 z" fill="#ff4b33" stroke="#17150f" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M28 24 l9 0 l3 5 h-15 z" fill="#3b82ff" stroke="#17150f" strokeWidth="1.6" />
      <circle cx="21" cy="42" r="5.5" fill="#17150f" /><circle cx="21" cy="42" r="2" fill="#fbf6ea" />
      <circle cx="42" cy="42" r="5.5" fill="#17150f" /><circle cx="42" cy="42" r="2" fill="#fbf6ea" />
      <rect x="51" y="14" width="2" height="26" fill="#17150f" />
      <path d="M53 14 h7 v3 h-3.5 v3 h3.5 v3 h-7 z" fill="#17150f" /><path d="M53 17 h3.5 v3 h-3.5 z M56.5 20 h3.5 v3 h-3.5 z" fill="#fbf6ea" />
    </svg>
  );
}

/**
 * Doodle Drive (docs/DOODLE-PLAN.md; id doodle): draw any machine with a finger, press Go, and real physics drives it over
 * hills to the flag (Pratyush Shivam's MIT Doodle Drive, its ten courses and physics, plus five harder ones). A turbo, the tow truck and the first
 * go with a new magic paint need a right answer; the `doodle` server function makes and marks every question from the
 * pupil's maths focus and counts finished courses. On the dashboard only while `doodleOn()` is true and the teacher has the
 * game on for the pupil's class.
 */
export const doodle: GameDefinition = {
  order: 566,
  on: doodleOn,
  id: 'doodle',
  name: 'Doodle Drive',
  tagline: 'Draw a machine and drive it to the flag',
  colours: ['#ffc928', '#ff4b33'],
  Icon: DoodleIcon,
  Play: DoodlePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'race',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useDoodleClassSwitch, save: saveDoodleClassSwitch, about: DOODLE_ABOUT },
    useSummary: useDoodleSummary,
    progressColumns: { note: 'courses finished', useCells: useDoodleCells },
  },
};

export { doodleOn } from './switch';

export default doodle;
