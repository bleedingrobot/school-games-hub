import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { SKIJUMP_ABOUT, saveSkiJumpClassSwitch, useSkiJumpCells, useSkiJumpClassSwitch, useSkiJumpSummary } from './teacher';
import { skijumpOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const SkiJumpPlay = lazy(() => import('./SkiJumpPlay').then((m) => ({ default: m.SkiJumpPlay })));

/** A ski jumper in a V over a snowy hill, with the gold line. */
function SkiJumpIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#3f9be8" />
      <path d="M0 24 Q14 30 20 40 Q38 58 64 56 V50 a14 14 0 0 1 0 0 V50 A14 14 0 0 1 50 64 H14 A14 14 0 0 1 0 50 Z" fill="#fff" />
      <path d="M0 21 Q12 26 19 37" fill="none" stroke="#e5383b" strokeWidth="5" />
      <path d="M41 53 l9 -3" stroke="#ffc933" strokeWidth="5" strokeLinecap="round" />
      <g transform="rotate(-24 40 24)">
        <path d="M22 31 H56 M24 35 L56 30" stroke="#16305a" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M34 29 L50 18" stroke="#e5383b" strokeWidth="8" strokeLinecap="round" />
        <circle cx="54" cy="14" r="5.5" fill="#ffd23f" />
      </g>
    </svg>
  );
}

/**
 * Extreme Ski Jumping (docs/SKIJUMP-PLAN.md; id skijump): a 3D ski jumping tour of 20 hills with a cup in each of five places, and
 * Endless Hills (Extreme Ski Jumping by djancz, MIT). Rocket wax, saving a fall, gold stars and new skis need a right answer;
 * the `skijump` server function makes and marks every question from the pupil's maths focus. On the dashboard while
 * `skijumpOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const skijump: GameDefinition = {
  order: 662,
  on: skijumpOn,
  id: 'skijump',
  name: 'Extreme Ski Jumping',
  tagline: 'Fly from a tiny bump to a 5 km leap in space',
  colours: ['#3f9be8', '#e5383b'],
  Icon: SkiJumpIcon,
  Play: SkiJumpPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useSkiJumpClassSwitch, save: saveSkiJumpClassSwitch, about: SKIJUMP_ABOUT },
    useSummary: useSkiJumpSummary,
    progressColumns: { note: 'goes', useCells: useSkiJumpCells },
  },
};

export { skijumpOn } from './switch';

export default skijump;
