import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { MENAGERIE_ABOUT, saveMenagerieClassSwitch, useMenagerieCells, useMenagerieClassSwitch, useMenagerieSummary } from './teacher';
import { menagerieOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick (the 3D stack and its physics come with it).
const MenageriePlay = lazy(() => import('./MenageriePlay').then((m) => ({ default: m.MenageriePlay })));

/** A little stack: a green tortoise with an orange capybara on top, in a soap bubble. */
function MenagerieIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#dce8dd" />
      <ellipse cx="32" cy="54" rx="22" ry="5" fill="#f1f0e7" />
      <ellipse cx="32" cy="46" rx="17" ry="8" fill="#3f9a6b" />
      <circle cx="49" cy="46" r="4" fill="#3f9a6b" />
      <rect x="20" y="28" width="24" height="12" rx="6" fill="#d9833f" />
      <circle cx="40" cy="31" r="1.6" fill="#1b2a2a" />
      <circle cx="32" cy="20" r="13" fill="#ffffff" fillOpacity="0.25" stroke="#3a8179" strokeOpacity="0.5" />
      <path d="M26 14 q3 -3 7 -2" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Menagerie (docs/MENAGERIE-PLAN.md; id menagerie): turn, pop and stack 3D animals into a tower (from Fidget Robot's MIT
 * Menagerie); a rescue, a glue pot and a swap each need a right answer. The `menagerie` server function makes and marks every
 * question from the pupil's maths focus. On the dashboard only while `menagerieOn()` is true and the teacher has the game on
 * for the pupil's class.
 */
export const menagerie: GameDefinition = {
  order: 495,
  on: menagerieOn,
  id: 'menagerie',
  name: 'Menagerie',
  tagline: 'Turn, pop and stack a tower of animals',
  colours: ['#3f9a6b', '#173c3a'],
  Icon: MenagerieIcon,
  Play: MenageriePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'puzzle',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useMenagerieClassSwitch, save: saveMenagerieClassSwitch, about: MENAGERIE_ABOUT },
    useSummary: useMenagerieSummary,
    progressColumns: { note: 'zoo crates', useCells: useMenagerieCells },
  },
};

export { menagerieOn } from './switch';

export default menagerie;
