import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { PINGPONG_ABOUT, savePingPongClassSwitch, usePingPongCells, usePingPongClassSwitch, usePingPongSummary } from './teacher';
import { pingpongOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const PingPongPlay = lazy(() => import('./PingPongPlay').then((m) => ({ default: m.PingPongPlay })));

/** A red bat and a white ball over a blue table with its net. */
function PingPongIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#1b2f7a" />
      <path d="M0 40 h64 v10 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 z" fill="#2a8fd8" />
      <path d="M0 40 h64 M32 40 v24" stroke="#fff" strokeWidth="2" />
      <g transform="rotate(35 28 28)">
        <rect x="24" y="38" width="8" height="18" rx="3" fill="#d99a52" />
        <circle cx="28" cy="25" r="16" fill="#e2303a" />
        <path d="M15 34 h26" stroke="#d99a52" strokeWidth="4" />
      </g>
      <circle cx="50" cy="16" r="6" fill="#fff" />
      <path d="M40 24 l-5 5 M44 28 l-4 6" stroke="#ffd23f" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Hyper Ping Pong (docs/PINGPONG-PLAN.md; id pingpong): 3D table tennis against robots: a World Tour of 20 players with a boss in
 * each cup, Quick match and Hyper Rally (Hyper Ping Pong by Danji Tosaka, MIT). The Power bat, playing a lost point again, gold
 * stars and new bats need a right answer; the `pingpong` server function makes and marks every question from the pupil's
 * maths focus. On the dashboard while `pingpongOn()` is true and the teacher has the game on for the pupil's class (it
 * starts on).
 */
export const pingpong: GameDefinition = {
  order: 656,
  on: pingpongOn,
  id: 'pingpong',
  name: 'Hyper Ping Pong',
  tagline: 'Smash and curve your way round a robot World Tour',
  colours: ['#2a8fd8', '#e2303a'],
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
    progressColumns: { note: 'matches', useCells: usePingPongCells },
  },
};

export { pingpongOn } from './switch';

export default pingpong;
