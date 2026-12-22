import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { tiedOn } from './switch';
import { TIED_ABOUT, saveTiedClassSwitch, useTiedCells, useTiedClassSwitch, useTiedSummary } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick.
const TiedPlay = lazy(() => import('./TiedPlay').then((m) => ({ default: m.TiedPlay })));

/** Tall blue Noodle and small red Bean with a yellow rope between them. */
function TiedIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#8fd6ff" />
      <path d="M0 50 h64 a14 14 0 0 1 -14 14 H14 A14 14 0 0 1 0 50 z" fill="#63c23f" />
      <path d="M22 36 Q34 52 46 42" fill="none" stroke="#7a4a00" strokeWidth="6.5" strokeLinecap="round" />
      <path d="M22 36 Q34 52 46 42" fill="none" stroke="#ffc93c" strokeWidth="4" strokeLinecap="round" />
      <rect x="9" y="12" width="19" height="40" rx="9" fill="#2f8fe8" stroke="#12305c" strokeWidth="2" />
      <ellipse cx="47" cy="42" rx="10" ry="10.5" fill="#f0483e" stroke="#5c1512" strokeWidth="2" />
      <path d="M47 31 q-7 -8 -1 -9 q5 1 1 9 q4 -8 8 -4 q1 5 -8 4" fill="#4cc24a" stroke="#1e6b2b" strokeWidth="1.5" />
      {[[16, 22], [23, 22], [43, 40], [50, 40]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="2.9" fill="#fff" /><circle cx={x + 0.4} cy={y + 0.3} r="1.5" fill="#17131f" /></g>)}
      <path d="M17 28 q2.5 2.5 5 0 M44 46 q2.5 2.5 5 0" fill="none" stroke="#17131f" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Tied Together (docs/TIED-PLAN.md; id tied): two friends on one rope get through 30 jumping and puzzle levels and Rope Rush, live
 * for two pupils on two devices or with a computer partner (rebuilt from Tied Together by James Dam, MIT). Two ladder questions
 * each at the start and halfway. On the shared two-player rooms (docs/game-guide/12-two-player-live.md).
 */
export const tied: GameDefinition = {
  order: 1060,
  on: tiedOn,
  id: 'tied',
  name: 'Tied Together',
  tagline: 'Two friends, one rope: climb, swing and pull each other to the finish',
  colours: ['#2f8fe8', '#f0483e'],
  Icon: TiedIcon,
  Play: TiedPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useTiedClassSwitch, save: saveTiedClassSwitch, about: TIED_ABOUT },
    useSummary: useTiedSummary,
    progressColumns: { note: 'levels', useCells: useTiedCells },
  },
};

export default tied;
