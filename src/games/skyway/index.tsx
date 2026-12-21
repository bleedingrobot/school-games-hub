import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { SKYWAY_ABOUT, saveSkywayClassSwitch, useSkywayCells, useSkywayClassSwitch, useSkywaySummary } from './teacher';
import { skywayOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const SkywayPlay = lazy(() => import('./SkywayPlay').then((m) => ({ default: m.SkywayPlay })));

/** A chunky orange monster truck on big wheels, flying off a ramp under a blue sky. */
function SkywayIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#5cc4f0" />
      <circle cx="50" cy="13" r="6" fill="#ffe27a" />
      <path d="M0 52 L22 40 L22 64 L0 64 z" fill="#f08a2a" />
      <rect x="0" y="56" width="64" height="8" fill="#4a9a4a" />
      <g transform="rotate(-10 34 34)">
        <path d="M18 30 h10 l4 -7 h10 l4 7 h4 v8 h-32 z" fill="#ff7547" stroke="#7a2e14" strokeWidth="1.5" />
        <rect x="33" y="25" width="8" height="5" rx="1" fill="#bfe8ff" />
        <circle cx="23" cy="42" r="8" fill="#2a2a33" />
        <circle cx="23" cy="42" r="3" fill="#ffd25a" />
        <circle cx="45" cy="42" r="8" fill="#2a2a33" />
        <circle cx="45" cy="42" r="3" fill="#ffd25a" />
      </g>
    </svg>
  );
}

/**
 * Monster Skyway (docs/SKYWAY-PLAN.md; id skyway): drive a monster truck along a sky track, squash toy cars,
 * turbo and turn into a flying robot (Monster Skyway, MIT). A Mega turbo, a Star bonus and each new monster truck need a right answer; the `skyway` server
 * function makes and marks every question from the pupil's maths focus. On the dashboard while `skywayOn()` is true and
 * the teacher has the game on for the pupil's class (it starts on).
 */
export const skyway: GameDefinition = {
  order: 607,
  on: skywayOn,
  id: 'skyway',
  name: 'Monster Skyway',
  tagline: 'Squash toy cars, turbo and fly in a monster truck',
  colours: ['#ff7547', '#5cc4f0'],
  Icon: SkywayIcon,
  Play: SkywayPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useSkywayClassSwitch, save: saveSkywayClassSwitch, about: SKYWAY_ABOUT },
    useSummary: useSkywaySummary,
    progressColumns: { note: 'sets', useCells: useSkywayCells },
  },
};

export { skywayOn } from './switch';

export default skyway;
