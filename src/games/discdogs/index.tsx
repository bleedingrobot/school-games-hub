import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { DISCDOGS_ABOUT, saveDiscDogsClassSwitch, useDiscDogsCells, useDiscDogsClassSwitch, useDiscDogsSummary } from './teacher';
import { discdogsOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const DiscDogsPlay = lazy(() => import('./DiscDogsPlay').then((m) => ({ default: m.DiscDogsPlay })));

/** A red frisbee flying over a green park, with a dog's ears below it. */
function DiscDogsIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#8fd0ff" />
      <path d="M0 42 q16 -6 32 -3 t32 -1 v26 h-64 z" fill="#6aae4c" />
      <path d="M0 50 h64 v14 h-64 z" fill="#73b855" />
      <ellipse cx="38" cy="20" rx="14" ry="6" fill="#b83a2e" />
      <ellipse cx="38" cy="18.5" rx="14" ry="5.5" fill="#ff5a4a" />
      <ellipse cx="38" cy="18" rx="8" ry="2.5" fill="none" stroke="#ffa090" strokeWidth="1.6" />
      <path d="M12 28 q4 -2 8 0" stroke="#ffffff" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.8" />
      <path d="M8 34 q4 -2 8 0" stroke="#ffffff" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.6" />
      <path d="M18 54 l4 -12 l6 8 z" fill="#c8843a" />
      <path d="M46 54 l-4 -12 l-6 8 z" fill="#c8843a" />
      <ellipse cx="32" cy="58" rx="14" ry="8" fill="#e0a050" />
      <circle cx="27" cy="56" r="1.8" fill="#1c1c1c" />
      <circle cx="37" cy="56" r="1.8" fill="#1c1c1c" />
      <ellipse cx="32" cy="61" rx="3" ry="2" fill="#1c1c1c" />
    </svg>
  );
}

/**
 * Disc Dogs (docs/DISCDOGS-PLAN.md; id discdogs): dogs v cats ultimate frisbee in two cups (Disc Dogs by BillBaggs, MIT;
 * LittleJS; LuizMelo's CC0 dogs and cats). A point bonus, a pre-match treat, a rematch and each new disc need a right
 * answer; the `discdogs` server function makes and marks every question from the pupil's maths focus. On the dashboard
 * only while `discdogsOn()` is true and the teacher has the game on for the pupil's class.
 */
export const discDogs: GameDefinition = {
  order: 583,
  on: discdogsOn,
  id: 'discdogs',
  name: 'Disc Dogs',
  tagline: 'Throw the frisbee and become the dog who catches it',
  colours: ['#3d7dff', '#ff5a4a'],
  Icon: DiscDogsIcon,
  Play: DiscDogsPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useDiscDogsClassSwitch, save: saveDiscDogsClassSwitch, about: DISCDOGS_ABOUT },
    useSummary: useDiscDogsSummary,
    progressColumns: { note: 'sets', useCells: useDiscDogsCells },
  },
};

export { discdogsOn } from './switch';

export default discDogs;
