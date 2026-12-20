import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { HIVEBOUND_ABOUT, saveHiveboundClassSwitch, useHiveboundCells, useHiveboundClassSwitch, useHiveboundSummary } from './teacher';
import { hiveboundOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const HiveboundPlay = lazy(() => import('./HiveboundPlay').then((m) => ({ default: m.HiveboundPlay })));

/** A round honey bee over a honeycomb hex on a sky-blue tile. */
function HiveboundIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#ffb627" />
      <rect x="5" y="5" width="54" height="54" rx="11" fill="#cfeaf5" />
      <path d="M32 30 l14 8 v16 l-14 8 l-14 -8 v-16 z" fill="#ffcf4a" stroke="#a8641a" strokeWidth="2.4" strokeLinejoin="round" transform="translate(0 -4)" />
      <path d="M32 38 l6 3.5 v7 l-6 3.5 l-6 -3.5 v-7 z" fill="#f2a33a" stroke="#a8641a" strokeWidth="1.6" transform="translate(0 -4)" />
      <ellipse cx="22" cy="14" rx="7" ry="5" fill="#ffffff" stroke="#3b2a22" strokeWidth="1.6" opacity="0.95" />
      <ellipse cx="36" cy="13" rx="7" ry="5" fill="#ffffff" stroke="#3b2a22" strokeWidth="1.6" opacity="0.95" />
      <ellipse cx="29" cy="22" rx="11" ry="8.5" fill="#ffc928" stroke="#3b2a22" strokeWidth="2.2" />
      <path d="M26 14.5 q-2 7.5 0 15 M32 14 q-2 8 0 16" stroke="#3b2a22" strokeWidth="3" fill="none" />
      <circle cx="37" cy="20" r="1.8" fill="#3b2a22" />
    </svg>
  );
}

/**
 * Hivebound (docs/HIVEBOUND-PLAN.md; id hivebound): a cozy 3D bee game (zernonia's MIT Hivebound): fly hex to hex, gather
 * nectar, befriend wild bees and build the Queen's hive. A Busy Buzz, coaxing a shy bee back and more golden pollen need a
 * right answer; the `hivebound` server function makes and marks every question from the pupil's maths focus and counts
 * pouches flown home. On the dashboard only while `hiveboundOn()` is true and the teacher has the game on for the class.
 */
export const hivebound: GameDefinition = {
  order: 567,
  on: hiveboundOn,
  id: 'hivebound',
  name: 'Hivebound',
  tagline: 'Fly, gather and build the Queen’s hive',
  colours: ['#ffb627', '#6aae4f'],
  Icon: HiveboundIcon,
  Play: HiveboundPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'build',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useHiveboundClassSwitch, save: saveHiveboundClassSwitch, about: HIVEBOUND_ABOUT },
    useSummary: useHiveboundSummary,
    progressColumns: { note: 'pouches flown home', useCells: useHiveboundCells },
  },
};

export { hiveboundOn } from './switch';

export default hivebound;
