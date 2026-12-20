import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { BOAT_ABOUT, saveBoatClassSwitch, useBoatCells, useBoatClassSwitch, useBoatSummary } from './teacher';
import { boatOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const BoatPlay = lazy(() => import('./BoatPlay').then((m) => ({ default: m.BoatPlay })));

/** A folded paper boat with a glowing lantern on a rainy night-blue tile. */
function BoatIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#0d1830" />
      <path d="M0 44 q8 -4 16 0 t16 0 t16 0 t16 0 v20 h-64 z" fill="#1d3d6e" />
      <circle cx="49" cy="18" r="9" fill="#ffb347" opacity="0.35" />
      <rect x="45" y="14" width="8" height="8" rx="2" fill="#ffd27a" />
      <path d="M12 38 h40 l-7 9 h-26 z" fill="#efe4d0" stroke="#2a2420" strokeWidth="1.2" />
      <path d="M22 38 l10 -20 l10 20 z" fill="#fffbf0" stroke="#2a2420" strokeWidth="1.2" />
      <path d="M32 18 v20" stroke="#b9ab90" strokeWidth="1.2" />
      <path d="M8 10 l-2 6 M20 6 l-2 6 M30 12 l-2 6 M58 30 l-2 6" stroke="#9ec8ff" strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

/**
 * Paper Boat (docs/BOAT-PLAN.md; id boat): steer a paper boat down a rainy neon street, catching lanterns and dodging
 * debris (heybono's MIT Paper Boat, same water, rules and sounds). Bailing out when it sinks, a lock gate on the way,
 * the lantern bonus after a sail and every Boat Shed buy need a right answer; the `boat` server function makes and marks
 * every question from the pupil's maths focus. On the dashboard only while `boatOn()` is true and the teacher has the game
 * on for the pupil's class.
 */
export const paperBoat: GameDefinition = {
  order: 497,
  on: boatOn,
  id: 'boat',
  name: 'Paper Boat',
  tagline: 'Sail the rainy street and catch the lanterns',
  colours: ['#ffb347', '#0d1830'],
  Icon: BoatIcon,
  Play: BoatPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'race',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useBoatClassSwitch, save: saveBoatClassSwitch, about: BOAT_ABOUT },
    useSummary: useBoatSummary,
    progressColumns: { note: 'voyages', useCells: useBoatCells },
  },
};

export { boatOn } from './switch';

export default paperBoat;
