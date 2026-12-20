import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { CATDUCK_ABOUT, saveCatDuckClassSwitch, useCatDuckCells, useCatDuckClassSwitch, useCatDuckSummary } from './teacher';
import { catduckOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const CatDuckPlay = lazy(() => import('./CatDuckPlay').then((m) => ({ default: m.CatDuckPlay })));

/** A silver pinball between a cat face and a duck on a teal pond, with a flipper below. */
function CatDuckIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#0e7490" />
      <circle cx="16" cy="18" r="9" fill="#22c55e" />
      <circle cx="46" cy="40" r="7" fill="#22c55e" />
      <path d="M6 20 l3 -9 l5 5 M26 20 l-3 -9 l-5 5" fill="#f59e0b" />
      <circle cx="16" cy="21" r="8" fill="#f59e0b" />
      <circle cx="13" cy="20" r="1.4" fill="#1f2937" />
      <circle cx="19" cy="20" r="1.4" fill="#1f2937" />
      <ellipse cx="48" cy="18" rx="9" ry="6" fill="#fde047" />
      <circle cx="53" cy="13" r="4.5" fill="#fde047" />
      <path d="M57 13 l5 1.5 l-5 1.5 z" fill="#f97316" />
      <circle cx="54" cy="12" r="1" fill="#1f2937" />
      <circle cx="32" cy="34" r="7" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
      <circle cx="30" cy="32" r="2" fill="#fff" />
      <path d="M10 56 L30 50" stroke="#f97316" strokeWidth="6" strokeLinecap="round" />
      <path d="M54 56 L38 50" stroke="#f97316" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

/**
 * CatDuck Pinball (docs/CATDUCK-PLAN.md; id catduck): pond pinball (bindy's MIT CatDuck Pinball: lily-pad bumpers,
 * C-A-T and D-U-C-K lights, ramps) with touch flippers. A rescue ball when the last ball drains, a lucky start, the pond
 * bonus and trying a new ball need a right answer; the `catduck` server function makes and marks every question from the
 * pupil's maths focus. On the dashboard only while `catduckOn()` is true and the teacher has the game on for the pupil's
 * class.
 */
export const catduck: GameDefinition = {
  order: 510,
  on: catduckOn,
  id: 'catduck',
  name: 'CatDuck Pinball',
  tagline: 'Flip the ball round the cat and duck pond',
  colours: ['#fde047', '#0e7490'],
  Icon: CatDuckIcon,
  Play: CatDuckPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'puzzle',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useCatDuckClassSwitch, save: saveCatDuckClassSwitch, about: CATDUCK_ABOUT },
    useSummary: useCatDuckSummary,
    progressColumns: { note: 'maths sets', useCells: useCatDuckCells },
  },
};

export { catduckOn } from './switch';

export default catduck;
