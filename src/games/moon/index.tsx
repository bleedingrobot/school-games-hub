import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { MOON_ABOUT, saveMoonClassSwitch, useMoonCells, useMoonClassSwitch, useMoonSummary } from './teacher';
import { moonOn } from './switch';

// Loaded only when someone opens the game, so the dashboard (and the 3D engine) stays quick.
const MoonPlay = lazy(() => import('./MoonPlay').then((m) => ({ default: m.MoonPlay })));

/** A little gold lander over a grey Moon with the Earth in a dark sky. */
function MoonIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#0b1030" />
      <circle cx="50" cy="13" r="6" fill="#4aa3ff" />
      <path d="M46 11 q3 -2 5 1 q-2 3 -5 2 z" fill="#3fbf6a" />
      <circle cx="10" cy="10" r="1.2" fill="#fff" opacity="0.8" />
      <circle cx="24" cy="18" r="1" fill="#fff" opacity="0.7" />
      <path d="M0 52 q16 -6 32 -2 t32 -1 v15 h-64 z" fill="#9a9aa6" />
      <ellipse cx="18" cy="56" rx="5" ry="1.6" fill="#7b7b88" />
      <ellipse cx="46" cy="58" rx="4" ry="1.3" fill="#7b7b88" />
      <ellipse cx="32" cy="50" rx="9" ry="2" fill="#7fff9a" opacity="0.5" />
      <path d="M22 40 l-5 9 M42 40 l5 9" stroke="#d9dde8" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M22 30 h20 l2 10 h-24 z" fill="#e2a93c" stroke="#8a5a10" strokeWidth="1.2" />
      <rect x="25" y="19" width="14" height="11" rx="4" fill="#efeae0" stroke="#6b6b78" strokeWidth="1.2" />
      <circle cx="32" cy="24" r="3" fill="#14214a" />
      <path d="M29 41 h6 l-1 4 h-4 z" fill="#4a4e63" />
    </svg>
  );
}

/**
 * Moon Touchdown (docs/MOON-PLAN.md; id moon): fly a little lander down to six real Moon sites and touch down gently
 * (Moon Touchdown by 499apps, MIT; NASA LOLA heights, public domain). Extra fuel, emergency fuel and new lander paint need
 * a right answer; the `moon` server function makes and marks every question from the pupil's maths focus. On the
 * dashboard only while `moonOn()` is true and the teacher has the game on for the pupil's class.
 */
export const moonTouchdown: GameDefinition = {
  order: 560,
  on: moonOn,
  id: 'moon',
  name: 'Moon Touchdown',
  tagline: 'Fly a lander down to the Moon and touch down gently',
  colours: ['#e2a93c', '#0b1030'],
  Icon: MoonIcon,
  Play: MoonPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'race',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useMoonClassSwitch, save: saveMoonClassSwitch, about: MOON_ABOUT },
    useSummary: useMoonSummary,
    progressColumns: { note: 'missions', useCells: useMoonCells },
  },
};

export { moonOn } from './switch';

export default moonTouchdown;
