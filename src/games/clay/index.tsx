import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { CLAY_ABOUT, saveClayClassSwitch, useClayCells, useClayClassSwitch, useClaySummary } from './teacher';
import { clayOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const ClayPlay = lazy(() => import('./ClayPlay').then((m) => ({ default: m.ClayPlay })));

/** A green clay soldier with a star on his helmet, marching at a blue gate. */
function ClayIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#e3b878" />
      <path d="M8 60 V28 a24 20 0 0 1 48 0 V60" fill="none" stroke="#3d8ed9" strokeWidth="8" strokeLinecap="round" />
      <rect x="22" y="48" width="8" height="12" rx="4" fill="#4d6a2c" />
      <rect x="34" y="48" width="8" height="12" rx="4" fill="#4d6a2c" />
      <rect x="20" y="36" width="24" height="17" rx="8" fill="#6f8f3c" />
      <circle cx="32" cy="31" r="10" fill="#efb98d" />
      <path d="M18 29 a14 13 0 0 1 28 0 q-14 5 -28 0 z" fill="#8aa84c" />
      <circle cx="28.5" cy="33" r="1.8" fill="#22232a" />
      <circle cx="35.5" cy="33" r="1.8" fill="#22232a" />
      <path d="M32 18 l1.7 3.3 3.7 .5 -2.7 2.6 .7 3.6 -3.4 -1.7 -3.4 1.7 .7 -3.6 -2.7 -2.6 3.7 -.5 z" fill="#fff6dc" />
    </svg>
  );
}

/**
 * Clay Brigade (docs/CLAY-PLAN.md; id clay): march a green clay soldier up the road, shoot gates blue, grow a toy army and
 * storm the red clay fortress (Clay Brigade by storybook808, MIT; our own toys, music and words). A Supply drop, a Second
 * chance, Double coins and each new Command Strike need a right answer; the `clay` server function makes and marks every
 * question from the pupil's maths focus. On the dashboard while `clayOn()` is true and the teacher has the game on for the
 * pupil's class (it starts on).
 */
export const clay: GameDefinition = {
  order: 662,
  on: clayOn,
  id: 'clay',
  name: 'Clay Brigade',
  tagline: 'March your toy army to the red clay fortress',
  colours: ['#8aa84c', '#cf3b34'],
  Icon: ClayIcon,
  Play: ClayPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useClayClassSwitch, save: saveClayClassSwitch, about: CLAY_ABOUT },
    useSummary: useClaySummary,
    progressColumns: { note: 'sets', useCells: useClayCells },
  },
};

export { clayOn } from './switch';

export default clay;
