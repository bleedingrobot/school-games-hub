import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { FLUFF_ABOUT, saveFluffClassSwitch, useFluffCells, useFluffClassSwitch, useFluffSummary } from './teacher';
import { fluffOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const FluffPlay = lazy(() => import('./FluffPlay').then((m) => ({ default: m.FluffPlay })));

/** A teddy bear's face with a red scarf. */
function FluffIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#ffd9a0" />
      <circle cx="17" cy="17" r="9" fill="#a9693c" />
      <circle cx="47" cy="17" r="9" fill="#a9693c" />
      <circle cx="17" cy="17" r="4" fill="#e9b98a" />
      <circle cx="47" cy="17" r="4" fill="#e9b98a" />
      <circle cx="32" cy="31" r="20" fill="#b9774a" />
      <ellipse cx="32" cy="38" rx="10" ry="8" fill="#f0cfa6" />
      <circle cx="25" cy="28" r="2.8" fill="#3a2416" />
      <circle cx="39" cy="28" r="2.8" fill="#3a2416" />
      <ellipse cx="32" cy="34.5" rx="3.6" ry="2.6" fill="#3a2416" />
      <path d="M28 40 q4 3 8 0" stroke="#3a2416" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M13 48 q19 9 38 0 v8 q-19 8 -38 0 z" fill="#d6322f" />
      <path d="M40 53 l8 2 -3 9 -8 -2 z" fill="#b9231f" />
    </svg>
  );
}

/**
 * Fists of Fluff (docs/FLUFF-PLAN.md; id fluff): a teddy-bear beat 'em up toy rescue, 36 levels in six districts
 * (based on Fists of Fluff by Lumi Pakkanen, MIT). Super Fluff, Patch up, Back on your paws, each new hero and the Gold
 * ribbon need a right answer; the `fluff` server function makes and marks every question from the pupil's maths focus,
 * and keeps the levels (in order, 2 new a day). On the dashboard while `fluffOn()` is true and the teacher has the game
 * on for the pupil's class (it starts on).
 */
export const fluff: GameDefinition = {
  order: 683,
  on: fluffOn,
  id: 'fluff',
  name: 'Fists of Fluff',
  tagline: 'Rescue the lost toys, one bop at a time',
  colours: ['#b9774a', '#d6322f'],
  Icon: FluffIcon,
  Play: FluffPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useFluffClassSwitch, save: saveFluffClassSwitch, about: FLUFF_ABOUT },
    useSummary: useFluffSummary,
    progressColumns: { note: 'toys rescued', useCells: useFluffCells },
  },
};

export { fluffOn } from './switch';

export default fluff;
