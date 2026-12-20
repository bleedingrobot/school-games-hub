import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { HALFPIPE_ABOUT, saveHalfpipeClassSwitch, useHalfpipeCells, useHalfpipeClassSwitch, useHalfpipeSummary } from './teacher';
import { halfpipeOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const HalfpipePlay = lazy(() => import('./HalfpipePlay').then((m) => ({ default: m.HalfpipePlay })));

/** A skateboarder's board flying over a wooden halfpipe under a blue sky. */
function HalfpipeIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#38bdf8" />
      <circle cx="50" cy="13" r="6" fill="#fde047" />
      <path d="M4 30 Q4 54 22 54 L42 54 Q60 54 60 30 L60 60 L4 60 Z" fill="#b45309" />
      <path d="M4 30 Q4 54 22 54 L42 54 Q60 54 60 30" fill="none" stroke="#78350f" strokeWidth="3" />
      <g transform="rotate(-18 32 24)">
        <rect x="18" y="21" width="28" height="5" rx="2.5" fill="#ef4444" />
        <circle cx="23" cy="29" r="2.6" fill="#1f2937" />
        <circle cx="41" cy="29" r="2.6" fill="#1f2937" />
      </g>
      <path d="M12 16 l4 3 M10 22 l5 1" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Skateboard Halfpipe (docs/HALFPIPE-PLAN.md; id halfpipe): a 3D skate park (Matthias Max's MIT Skateboard Halfpipe: halfpipe,
 * street park, BMX park; skateboard, scooter, BMX) with touch buttons. Extra time when the clock runs out, a lucky start,
 * the session bonus and the first go on a new ride or park need a right answer; the `halfpipe` server function makes and marks every question from the
 * pupil's maths focus. On the dashboard only while `halfpipeOn()` is true and the teacher has the game on for the pupil's
 * class.
 */
export const halfpipe: GameDefinition = {
  order: 560,
  on: halfpipeOn,
  id: 'halfpipe',
  name: 'Skateboard Halfpipe',
  tagline: 'Pump, spin and grab on a board, scooter or BMX',
  colours: ['#38bdf8', '#b45309'],
  Icon: HalfpipeIcon,
  Play: HalfpipePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useHalfpipeClassSwitch, save: saveHalfpipeClassSwitch, about: HALFPIPE_ABOUT },
    useSummary: useHalfpipeSummary,
    progressColumns: { note: 'maths sets', useCells: useHalfpipeCells },
  },
};

export { halfpipeOn } from './switch';

export default halfpipe;
