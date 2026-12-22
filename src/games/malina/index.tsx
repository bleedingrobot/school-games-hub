import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { malinaOn } from './switch';
import { MALINA_ABOUT, saveMalinaClassSwitch, useMalinaCells, useMalinaClassSwitch, useMalinaSummary } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick.
const MalinaPlay = lazy(() => import('./MalinaPlay').then((m) => ({ default: m.MalinaPlay })));

/** A big raspberry with leaves in front of a round tower. */
function MalinaIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#2f7d4a" />
      <circle cx="50" cy="13" r="6" fill="#ffe38a" />
      <path d="M8 52 V30 h4 v-5 h5 v5 h4 v-5 h5 v5 h3 v22 z" fill="#e8d9b8" />
      <rect x="14" y="36" width="7" height="10" rx="3.5" fill="#6b4a34" />
      {[[36, 32], [44, 32], [52, 32], [33, 39], [40.5, 39.5], [48.5, 39.5], [55, 39], [36, 46], [44, 47], [52, 46], [40, 53], [48, 53], [44, 58]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="5" fill="#e2305f" />
          <circle cx={x - 1.4} cy={y - 1.6} r="1.4" fill="#ff9db5" />
        </g>
      ))}
      <path d="M44 30 q-10 -1 -13 -8 q8 -1 13 4 q5 -6 13 -4 q-3 8 -13 8 z" fill="#8ee06a" />
      <path d="M44 27 v-8" stroke="#8ee06a" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Malina (docs/MALINA-PLAN.md; id malina): two garden heroes keep nibblers off the raspberry bush with towers and tools in 30
 * battles and the Long Night, live for two pupils on two devices or with a computer partner (rebuilt from malina by Andrey
 * Blinov, MIT). Ladder questions at the start and halfway, and any time for a Berry Burst. On the shared two-player rooms
 * (docs/game-guide/12-two-player-live.md).
 */
export const malina: GameDefinition = {
  order: 1030,
  on: malinaOn,
  id: 'malina',
  name: 'Malina',
  tagline: 'Two friends, one raspberry bush: build towers and swat the nibblers',
  colours: ['#c2274f', '#2f7d4a'],
  Icon: MalinaIcon,
  Play: MalinaPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useMalinaClassSwitch, save: saveMalinaClassSwitch, about: MALINA_ABOUT },
    useSummary: useMalinaSummary,
    progressColumns: { note: 'battles', useCells: useMalinaCells },
  },
};

export default malina;
