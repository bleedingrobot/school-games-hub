import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { TANKS_ABOUT, saveTanksClassSwitch, useTanksCells, useTanksClassSwitch, useTanksSummary } from './teacher';
import { tanksOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const TanksPlay = lazy(() => import('./TanksPlay').then((m) => ({ default: m.TanksPlay })));

/** A green cartoon tank on sandy ground under an orange sky. */
function TanksIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#1d4d34" />
      <path d="M0 46 h64 v18 h-64 z" fill="#2b6a45" />
      <rect x="10" y="38" width="44" height="12" rx="6" fill="#17202b" />
      <circle cx="17" cy="44" r="3" fill="#5b6675" /><circle cx="27" cy="44" r="3" fill="#5b6675" />
      <circle cx="37" cy="44" r="3" fill="#5b6675" /><circle cx="47" cy="44" r="3" fill="#5b6675" />
      <rect x="13" y="28" width="38" height="12" rx="4" fill="#159947" />
      <rect x="22" y="20" width="18" height="11" rx="5" fill="#1fb85a" />
      <rect x="38" y="23" width="18" height="5" rx="2.5" fill="#ffd166" />
      <circle cx="31" cy="25.5" r="2.5" fill="#ffd166" />
    </svg>
  );
}

/**
 * Battle Tank Arena (docs/TANKS-PLAN.md; id tanks): drive a cartoon tank, collect gems for skills and beat a boss in every
 * one of 50 stages (Battle Tank Arena by Bot-Dot-Net, MIT). A Power crate, a Second chance, Double coins and each new tank
 * paint need a right answer; the `tanks` server function makes and marks every question from the pupil's maths focus. On
 * the dashboard while `tanksOn()` is true and the teacher has the game on for the pupil's class.
 */
export const tanks: GameDefinition = {
  order: 590,
  on: tanksOn,
  id: 'tanks',
  name: 'Battle Tank Arena',
  tagline: 'Drive, collect gems, pick skills and beat a boss every stage',
  colours: ['#159947', '#ffd166'],
  Icon: TanksIcon,
  Play: TanksPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useTanksClassSwitch, save: saveTanksClassSwitch, about: TANKS_ABOUT },
    useSummary: useTanksSummary,
    progressColumns: { note: 'sets', useCells: useTanksCells },
  },
};

export { tanksOn } from './switch';

export default tanks;
