import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { PINGPONG_ABOUT, savePingPongClassSwitch, usePingPongCells, usePingPongClassSwitch, usePingPongSummary } from './teacher';
import { pingpongOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const PingPongPlay = lazy(() => import('./PingPongPlay').then((m) => ({ default: m.PingPongPlay })));

/** A blocky red and white plane over the clouds, with a gold power-up ring. */
function PingPongIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#4f9fe0" />
      <path d="M0 46 q10 -6 20 -2 q8 -7 18 -2 q10 -5 26 1 v21 h-64 z" fill="#eaf4ff" />
      <circle cx="49" cy="16" r="8" fill="none" stroke="#ffd84d" strokeWidth="3" />
      <rect x="10" y="27" width="42" height="7" rx="2" fill="#f2f4f8" />
      <rect x="27" y="17" width="10" height="28" rx="2" fill="#d93a32" />
      <rect x="24" y="40" width="16" height="5" rx="1.5" fill="#f2f4f8" />
      <rect x="29.5" y="12" width="5" height="6" rx="1" fill="#3a4250" />
      <rect x="28" y="22" width="8" height="5" rx="1" fill="#7fd3ff" />
      <rect x="12" y="25" width="5" height="11" rx="1" fill="#d93a32" />
      <rect x="45" y="25" width="5" height="11" rx="1" fill="#d93a32" />
    </svg>
  );
}

/**
 * Hyper Ping Pong (docs/PINGPONG-PLAN.md; id pingpong): build a plane from blocks in a hangar, then fly it against
 * endless waves of robot drones and planes, with a boss every fifth wave (Hyper Ping Pong by Larryzpl123, MIT). A Power
 * up, a Patch up, a Mission bonus and each of the six ace planes need a right answer; the `pingpong` server function makes
 * and marks every question from the pupil's maths focus. On the dashboard while `pingpongOn()` is true and the teacher has
 * the game on for the pupil's class (it starts on).
 */
export const pingpong: GameDefinition = {
  order: 652,
  on: pingpongOn,
  id: 'pingpong',
  name: 'Hyper Ping Pong',
  tagline: 'Build your own plane, then fly it against robot drones',
  colours: ['#4f9fe0', '#d93a32'],
  Icon: PingPongIcon,
  Play: PingPongPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: usePingPongClassSwitch, save: savePingPongClassSwitch, about: PINGPONG_ABOUT },
    useSummary: usePingPongSummary,
    progressColumns: { note: 'sets', useCells: usePingPongCells },
  },
};

export { pingpongOn } from './switch';

export default pingpong;
