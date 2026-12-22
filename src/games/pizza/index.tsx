import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { PIZZA_ABOUT, savePizzaClassSwitch, usePizzaCells, usePizzaClassSwitch, usePizzaSummary } from './teacher';
import { pizzaOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const PizzaPlay = lazy(() => import('./PizzaPlay').then((m) => ({ default: m.PizzaPlay })));

/** A red kart with a pizza on the back, on a city road. */
function PizzaIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#8fdcff" />
      <path d="M6 14 h14 v30 h-14 z" fill="#ff9f68" />
      <path d="M44 8 h14 v36 h-14 z" fill="#c39bff" />
      <path d="M9 18 h3 v4 h-3 z M14 18 h3 v4 h-3 z M9 26 h3 v4 h-3 z M14 26 h3 v4 h-3 z M47 13 h3 v4 h-3 z M52 13 h3 v4 h-3 z M47 21 h3 v4 h-3 z M52 21 h3 v4 h-3 z" fill="#fff" />
      <path d="M0 44 h64 v6 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 z" fill="#5b6270" />
      <path d="M22 12 L48 20 L30 34 Z" fill="#ffc93c" stroke="#c68642" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="32" cy="20" r="3" fill="#d32f2f" />
      <circle cx="33" cy="27" r="2.6" fill="#d32f2f" />
      <rect x="14" y="36" width="38" height="11" rx="3" fill="#ff3b3b" />
      <rect x="46" y="40" width="9" height="5" rx="2" fill="#ffd600" />
      <circle cx="22" cy="49" r="7" fill="#212121" />
      <circle cx="44" cy="49" r="7" fill="#212121" />
      <circle cx="22" cy="49" r="3" fill="#d5dbe0" />
      <circle cx="44" cy="49" r="3" fill="#d5dbe0" />
    </svg>
  );
}

/**
 * Block City Pizza Dash (docs/PIZZA-PLAN.md; id pizza): deliver hot pizzas by kart round a 3D block city: 20 shifts in five places with a
 * rival race in each, Pizza Rush and My City, where pupils build (Block City Pizza Dash by Trevor Banks, MIT). Turbos, second
 * chances, gold stars and new karts need a right answer; the `pizza` server function makes and marks every question from the
 * pupil's maths focus. On the dashboard while `pizzaOn()` is true and the teacher has the game on for the pupil's class (it
 * starts on).
 */
export const pizza: GameDefinition = {
  order: 760,
  on: pizzaOn,
  id: 'pizza',
  name: 'Block City Pizza Dash',
  tagline: 'Drift, jump and deliver hot pizzas before time runs out',
  colours: ['#ff9f1c', '#e2303a'],
  Icon: PizzaIcon,
  Play: PizzaPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: usePizzaClassSwitch, save: savePizzaClassSwitch, about: PIZZA_ABOUT },
    useSummary: usePizzaSummary,
    progressColumns: { note: 'drives', useCells: usePizzaCells },
  },
};

export { pizzaOn } from './switch';

export default pizza;
