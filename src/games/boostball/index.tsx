import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { BOOSTBALL_ABOUT, saveBoostballEnabled, useBoostballCells, useBoostballClassSwitch, useBoostballSummary } from './teacher';
import { boostballOn } from './switch';

// Loaded only when someone opens the game (three.js and the stadium are big), so the dashboard stays quick.
const BoostBallPlay = lazy(() => import('./BoostBallPlay').then((m) => ({ default: m.BoostBallPlay })));

/** A blue rocket car with an orange flame, nudging a big ball on a green pitch tile. */
function BoostBallIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="bb-icon-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fb8ff" />
          <stop offset="0.55" stopColor="#bfe6ff" />
          <stop offset="0.56" stopColor="#4fbf4a" />
          <stop offset="1" stopColor="#2f8f34" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#bb-icon-sky)" />
      <path d="M2 52 L62 52" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="1.5" />
      <circle cx="45" cy="30" r="13" fill="#f4f6fb" stroke="#24324a" strokeWidth="2" />
      <path d="M45 19 l4 5 -2 6 h-4 l-2 -6 z M35 27 l4 -1 3 5 -2 4 -5 -2z M55 27 l-4 -1 -3 5 2 4 5 -2z" fill="#24324a" />
      <path d="M4 44 L13 40 L13 48 Z" fill="#ffb02e" />
      <path d="M7 44 L13 42 L13 46 Z" fill="#fff3a8" />
      <path d="M12 47 L14 38 Q16 34 22 34 L28 34 L34 39 L38 40 Q40 41 40 44 L40 47 Z" fill="#2f7bff" stroke="#10306e" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M19 38 L22 35.5 L27 35.5 L31 39 Z" fill="#bfe6ff" />
      <circle cx="18" cy="48" r="4.2" fill="#1d222b" stroke="#0b0d12" strokeWidth="1" />
      <circle cx="34" cy="48" r="4.2" fill="#1d222b" stroke="#0b0d12" strokeWidth="1" />
      <circle cx="18" cy="48" r="1.6" fill="#9aa4b4" />
      <circle cx="34" cy="48" r="1.6" fill="#9aa4b4" />
    </svg>
  );
}

/**
 * Boost Ball (docs/BOOSTBALL-PLAN.md; id boostball): rocket-car football against computer teams, built on KICKOFF (MIT). Maths
 * before every kickoff (full boost), on glowing pads mid-match (Turbo) and in the Garage. The `boostball` server function makes
 * and marks the maths and checks each match. On the dashboard only while `boostballOn()` is true and the teacher has the game on.
 */
export const boostball: GameDefinition = {
  order: 430,
  on: boostballOn,
  id: 'boostball',
  name: 'Boost Ball',
  tagline: 'Rocket-car football: boost, jump and score',
  colours: ['#2f7bff', '#ff8a1f'],
  Icon: BoostBallIcon,
  Play: BoostBallPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'race',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useBoostballClassSwitch, save: saveBoostballEnabled, about: BOOSTBALL_ABOUT },
    useSummary: useBoostballSummary,
    progressColumns: { note: 'cups won', useCells: useBoostballCells },
  },
};

export default boostball;
