import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { tandemOn } from './switch';
import { saveTandemClassSwitch, TANDEM_ABOUT, useTandemCells, useTandemClassSwitch, useTandemSummary } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick.
const TandemPlay = lazy(() => import('./TandemPlay').then((m) => ({ default: m.TandemPlay })));

/** A red buggy with a fox and a penguin in it, and a big steering wheel above. */
function TandemIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#2f9df4" />
      <path d="M0 48 h64 v2 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 z" fill="#4bb343" />
      <circle cx="23" cy="25" r="9" fill="#f07a1f" />
      <path d="M15 20 l1 -9 l6 5 z M31 20 l-1 -9 l-6 5 z" fill="#f07a1f" />
      <circle cx="42" cy="25" r="9" fill="#2f5fd0" />
      <circle cx="42" cy="27" r="6" fill="#fff" />
      <path d="M39 27 h6 l-3 4 z" fill="#ff9a1f" />
      <ellipse cx="23" cy="29" rx="5" ry="3.6" fill="#fff0dc" />
      {[20, 26, 39.5, 44.5].map((x) => <circle key={x} cx={x} cy="24" r="1.5" fill="#1f2a44" />)}
      <path d="M7 36 q0 -5 6 -5 h38 q6 0 6 5 v10 h-50 z" fill="#f0432f" />
      <rect x="7" y="38" width="50" height="4" fill="#ffd23f" />
      {[18, 46].map((x) => (
        <g key={x}>
          <circle cx={x} cy="48" r="8" fill="#2a2f42" />
          <circle cx={x} cy="48" r="3.6" fill="#fff" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Tandem Drift (docs/TANDEM-PLAN.md; id tandem): one car, two drivers. One pupil steers and the other does the pedals, live on
 * two devices or with the computer (rebuilt from tandem-drift by Deekshant, MIT). Two ladder questions each at the start and
 * halfway. On the shared two-player rooms (docs/game-guide/12-two-player-live.md).
 */
export const tandem: GameDefinition = {
  order: 1000,
  on: tandemOn,
  id: 'tandem',
  name: 'Tandem Drift',
  tagline: 'One car, two drivers: you steer, your friend does the pedals',
  colours: ['#d8361f', '#1f86e0'],
  Icon: TandemIcon,
  Play: TandemPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'race',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useTandemClassSwitch, save: saveTandemClassSwitch, about: TANDEM_ABOUT },
    useSummary: useTandemSummary,
    progressColumns: { note: 'drives', useCells: useTandemCells },
  },
};

export default tandem;
