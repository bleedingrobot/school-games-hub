import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { SLIME_ABOUT, saveSlimeClassSwitch, useSlimeCells, useSlimeClassSwitch, useSlimeSummary } from './teacher';
import { slimeOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const SlimePlay = lazy(() => import('./SlimePlay').then((m) => ({ default: m.SlimePlay })));

/** A smiling jelly slime with a leaf on its head. */
function SlimeIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#c9f2ff" />
      <ellipse cx="32" cy="54" rx="22" ry="4" fill="#8fcfe0" />
      <path d="M32 14 C20 14 10 32 10 42 C10 51 19 54 32 54 C45 54 54 51 54 42 C54 32 44 14 32 14 Z" fill="#5fd08a" />
      <path d="M17 40 C17 32 22 24 27 21" stroke="#c4f5d4" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M32 15 C31 9 35 5 42 5 C42 11 38 14 32 15 Z" fill="#2f9e5b" />
      <circle cx="25" cy="37" r="3.4" fill="#1d3b2a" />
      <circle cx="39" cy="37" r="3.4" fill="#1d3b2a" />
      <circle cx="26.2" cy="35.8" r="1.1" fill="#fff" />
      <circle cx="40.2" cy="35.8" r="1.1" fill="#fff" />
      <path d="M28 43 q4 4 8 0" stroke="#1d3b2a" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="19.5" cy="42.5" r="2.4" fill="#ff9db0" />
      <circle cx="44.5" cy="42.5" r="2.4" fill="#ff9db0" />
    </svg>
  );
}

/**
 * Slime Tamer (docs/SLIME-PLAN.md; id slime): walk through ten Wobble Gates, make friends with 200 slimes, raise and
 * fuse them (based on ywchen0711's MIT Slime Tamer). Wobble Power, Friend Treats, Rescues, Perfect Fusions and Golden
 * Chests need a right answer; the `slime` server function makes and marks every question from the pupil's maths focus,
 * and keeps the 33 gate floors (in order, 2 new a day). On the dashboard while `slimeOn()` is true and the teacher has
 * the game on for the pupil's class (it starts on).
 */
export const slime: GameDefinition = {
  order: 772,
  on: slimeOn,
  id: 'slime',
  name: 'Slime Tamer',
  tagline: 'Befriend, raise and fuse 200 wobbly slimes',
  colours: ['#5fd08a', '#3aa6c9'],
  Icon: SlimeIcon,
  Play: SlimePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'build',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useSlimeClassSwitch, save: saveSlimeClassSwitch, about: SLIME_ABOUT },
    useSummary: useSlimeSummary,
    progressColumns: { note: 'gate floors', useCells: useSlimeCells },
  },
};

export { slimeOn } from './switch';

export default slime;
