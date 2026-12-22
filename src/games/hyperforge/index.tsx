import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { HYPERFORGE_ABOUT, saveHyperforgeClassSwitch, useHyperforgeCells, useHyperforgeClassSwitch, useHyperforgeSummary } from './teacher';
import { hyperforgeOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const HyperforgePlay = lazy(() => import('./HyperforgePlay').then((m) => ({ default: m.HyperforgePlay })));

/** An orange hovercraft flying out of a silver loop. */
function HyperforgeIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#1c5fc0" />
      <circle cx="50" cy="13" r="6" fill="#ffd84a" />
      <path d="M2 54 C20 54 30 50 38 40 C48 27 42 10 30 10 C17 10 13 28 24 39 C33 49 46 54 62 54" fill="none" stroke="#0a1c50" strokeWidth="13" />
      <path d="M2 54 C20 54 30 50 38 40 C48 27 42 10 30 10 C17 10 13 28 24 39 C33 49 46 54 62 54" fill="none" stroke="#dcecff" strokeWidth="9" />
      <path d="M2 54 C20 54 30 50 38 40 C48 27 42 10 30 10 C17 10 13 28 24 39 C33 49 46 54 62 54" fill="none" stroke="#5f7fc8" strokeWidth="5" />
      <g transform="translate(43 47) rotate(8)">
        <path d="M-12 0 l-11 -3 l5 3 l-5 3 z" fill="#5ad8ff" />
        <path d="M18 1 L-8 -10 L-12 -2 L-12 4 L-8 9 z" fill="#ff8a1e" />
        <path d="M18 1 L-12 -2 L-12 4 z" fill="#ffb45a" />
        <path d="M6 0 L-4 -4 L-7 1 L-4 4 z" fill="#123048" />
      </g>
    </svg>
  );
}

/**
 * Hyperforge (docs/HYPERFORGE-PLAN.md; id hyperforge): hover racing on 3D tracks with loops, twisters and jumps. Five Star Cups of four races,
 * the last of each on a track the pupil draws for the champion; My tracks (draw, race and time your own), Time trial, upgrades and craft (from
 * Hyperforge by rickey1990, MIT). A Hyper boost, shields back, gold stars and new craft and paints need a right answer; the `hyperforge`
 * server function makes and marks every question from the pupil's maths focus. On the dashboard while `hyperforgeOn()` is true and the
 * teacher has the game on for the pupil's class (it starts on).
 */
export const hyperforge: GameDefinition = {
  order: 776,
  on: hyperforgeOn,
  id: 'hyperforge',
  name: 'Hyperforge',
  tagline: 'Draw your own 3D racetrack, then race it',
  colours: ['#2a8cf0', '#123070'],
  Icon: HyperforgeIcon,
  Play: HyperforgePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'race',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useHyperforgeClassSwitch, save: saveHyperforgeClassSwitch, about: HYPERFORGE_ABOUT },
    useSummary: useHyperforgeSummary,
    progressColumns: { note: 'races', useCells: useHyperforgeCells },
  },
};

export { hyperforgeOn } from './switch';

export default hyperforge;
