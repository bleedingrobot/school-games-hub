import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { FRUIT_ABOUT, saveFruitClassSwitch, useFruitCells, useFruitClassSwitch, useFruitSummary } from './teacher';
import { fruitOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const FruitPlay = lazy(() => import('./FruitPlay').then((m) => ({ default: m.FruitPlay })));

/** A watermelon sliced in two, with a swipe line. */
function FruitIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#dff3e6" />
      <g transform="rotate(-18 22 36)">
        <path d="M6 34a16 16 0 0 0 32 0Z" fill="#2f9e44" />
        <path d="M9 34a13 13 0 0 0 26 0Z" fill="#f2f8e8" />
        <path d="M11 34a11 11 0 0 0 22 0Z" fill="#ee4f5f" />
        <circle cx="17" cy="38" r="1.3" fill="#17312b" /><circle cx="22" cy="41" r="1.3" fill="#17312b" /><circle cx="27" cy="38" r="1.3" fill="#17312b" />
      </g>
      <g transform="rotate(22 44 30)">
        <path d="M28 28a16 16 0 0 0 32 0Z" fill="#2f9e44" />
        <path d="M31 28a13 13 0 0 0 26 0Z" fill="#f2f8e8" />
        <path d="M33 28a11 11 0 0 0 22 0Z" fill="#ee4f5f" />
        <circle cx="39" cy="32" r="1.3" fill="#17312b" /><circle cx="44" cy="35" r="1.3" fill="#17312b" /><circle cx="49" cy="32" r="1.3" fill="#17312b" />
      </g>
      <path d="M10 52 54 10" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Fruit Slice Party (docs/FRUIT-PLAN.md; id fruit): swipe to slice flying fruit and dodge the bombs (Kevin
 * Alliswell's MIT Fruit Slice Party) on three speeds. Keeping going after a bomb, extra time, a juice boost and a new
 * blade need a right answer; the
 * `fruit` server function makes and marks every question from the pupil's maths focus. On the dashboard only while
 * `fruitOn()` is true and the teacher has the game on for the pupil's class.
 */
export const fruit: GameDefinition = {
  order: 550,
  on: fruitOn,
  id: 'fruit',
  name: 'Fruit Slice Party',
  tagline: 'Swipe the fruit, dodge the bombs',
  colours: ['#ee4f5f', '#2f9e44'],
  Icon: FruitIcon,
  Play: FruitPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useFruitClassSwitch, save: saveFruitClassSwitch, about: FRUIT_ABOUT },
    useSummary: useFruitSummary,
    progressColumns: { note: 'maths sets', useCells: useFruitCells },
  },
};

export { fruitOn } from './switch';

export default fruit;
