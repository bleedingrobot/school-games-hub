import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { EMBER_ABOUT, saveEmberClassSwitch, useEmberCells, useEmberClassSwitch, useEmberSummary } from './teacher';
import { emberOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const EmberPlay = lazy(() => import('./EmberPlay').then((m) => ({ default: m.EmberPlay })));

/** A red rescue helicopter with a ring on a rope, over a flame. */
function EmberIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#2b1650" />
      <path d="M8 58 q-3 -10 6 -17 q0 6 4 7 q0 -8 7 -13 q-1 8 5 11 q4 6 0 12 z" fill="#ff8a1e" />
      <path d="M13 58 q-1 -6 4 -9 q2 4 5 3 q3 3 1 6 z" fill="#ffe066" />
      <path d="M12 13 h36" stroke="#cfd8ea" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M30 13 v6" stroke="#cfd8ea" strokeWidth="3" />
      <path d="M40 23 l17 -3 l1 -6 h3 l-1 13 l-19 4 z" fill="#ffd23e" />
      <ellipse cx="31" cy="28" rx="15" ry="10.5" fill="#e8402c" />
      <path d="M17.5 32 h27 q-3 4 -8 5.5 h-11 q-5 -1.5 -8 -5.5 z" fill="#ffd23e" />
      <path d="M16.5 27 q2 -8 12 -9 v9 z" fill="#9fe4ff" />
      <path d="M22 42 h20" stroke="#cfd8ea" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M44 41 v7" stroke="#fff" strokeWidth="1.5" />
      <circle cx="44" cy="53" r="4.5" fill="none" stroke="#ff7a1e" strokeWidth="3" />
    </svg>
  );
}

/**
 * Ember Rescue (docs/EMBER-PLAN.md; id ember): fly a rescue helicopter through 20 missions in 5 lands, and an endless Long
 * Shift (based on Ember Rescue by Fitri Wulandari, MIT). Hero Time, a full tank, getting back in the air, each new
 * helicopter and double coins need a right answer; the `ember` server function makes and marks every question from the
 * pupil's maths focus, and keeps the missions (in order, 3 on the first day and then a new one a day). On the dashboard while
 * `emberOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const ember: GameDefinition = {
  order: 800,
  on: emberOn,
  id: 'ember',
  name: 'Ember Rescue',
  tagline: 'Fly the rescue helicopter! Save people, splash fires',
  colours: ['#c8341f', '#5a2a86'],
  Icon: EmberIcon,
  Play: EmberPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useEmberClassSwitch, save: saveEmberClassSwitch, about: EMBER_ABOUT },
    useSummary: useEmberSummary,
    progressColumns: { note: 'missions finished', useCells: useEmberCells },
  },
};

export { emberOn } from './switch';

export default ember;
