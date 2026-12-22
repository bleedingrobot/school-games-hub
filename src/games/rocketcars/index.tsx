import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { ROCKETCARS_ABOUT, saveRocketCarsClassSwitch, useRocketCarsCells, useRocketCarsClassSwitch, useRocketCarsSummary } from './teacher';
import { rocketcarsOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const RocketCarsPlay = lazy(() => import('./RocketCarsPlay').then((m) => ({ default: m.RocketCarsPlay })));

/** A red and white rocket car flying past a floating island. */
function RocketCarsIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" shapeRendering="crispEdges">
      <rect width="64" height="64" rx="14" fill="#23306b" />
      <path d="M8 12 h2 v2 h-2 z M50 8 h2 v2 h-2 z M30 14 h2 v2 h-2 z M56 26 h2 v2 h-2 z" fill="#fff" />
      <path d="M12 48 h40 v4 h-6 v4 h-8 v4 h-12 v-4 h-8 v-4 h-6 z" fill="#8a5a3a" /><path d="M10 44 h44 v5 h-44 z" fill="#5fd05a" />
      <path d="M4 26 h8 v3 h-8 z M2 31 h10 v3 h-10 z" fill="#ffd23f" /><path d="M8 23 h8 v14 h-8 z" fill="#ff8a2a" />
      <path d="M16 20 h8 v-6 h4 v6 h18 v3 h6 v3 h4 v8 h-6 v4 h-34 z" fill="#f4f0ea" />
      <path d="M46 20 h2 v3 h6 v3 h4 v8 h-6 v4 h-6 z M18 14 h6 v6 h-6 z" fill="#ff4d3a" />
      <path d="M28 23 h6 v6 h-6 z M37 23 h6 v6 h-6 z" fill="#6adcff" />
      <circle cx="25" cy="38" r="5" fill="#1a1d2b" /><circle cx="45" cy="38" r="5" fill="#1a1d2b" /><circle cx="25" cy="38" r="2" fill="#b9bfd4" /><circle cx="45" cy="38" r="2" fill="#b9bfd4" />
    </svg>
  );
}

/**
 * Rocket Cars (docs/ROCKETCARS-PLAN.md; id rocketcars): rocket car racing: the Rocket Cup (20 races in five cups, a boss at the end
 * of each), Quick race, Pilot School and a garage (from Tryskoauta by Jiří Rajský, MIT). Rocket Boost, a tow, gold stars and new
 * looks need a right answer; the `rocketcars` server function makes and marks every question from the pupil's maths
 * focus. On the dashboard while `rocketcarsOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const rocketcars: GameDefinition = {
  order: 805,
  on: rocketcarsOn,
  id: 'rocketcars',
  name: 'Rocket Cars',
  tagline: 'Race flying cars through caves, ice and volcanoes',
  colours: ['#ffb347', '#23306b'],
  Icon: RocketCarsIcon,
  Play: RocketCarsPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'race',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useRocketCarsClassSwitch, save: saveRocketCarsClassSwitch, about: ROCKETCARS_ABOUT },
    useSummary: useRocketCarsSummary,
    progressColumns: { note: 'races', useCells: useRocketCarsCells },
  },
};

export { rocketcarsOn } from './switch';

export default rocketcars;
