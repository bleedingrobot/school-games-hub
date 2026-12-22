import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { matesOn } from './switch';
import { MATES_ABOUT, saveMatesClassSwitch, useMatesCells, useMatesClassSwitch, useMatesSummary } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick.
const MatesPlay = lazy(() => import('./MatesPlay').then((m) => ({ default: m.MatesPlay })));

/** An orange robot and a blue robot with a red horseshoe magnet between them. */
function MatesIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#2b2f66" />
      {[{ x: 4, body: '#ff8a1f' }, { x: 38, body: '#2f8cff' }].map((r) => (
        <g key={r.x} transform={`translate(${r.x} 26)`}>
          <rect x="2" y="0" width="18" height="18" rx="7" fill={r.body} />
          <rect x="5" y="4" width="12" height="9" rx="4" fill="#14182e" />
          <circle cx="8.5" cy="8.5" r="1.7" fill="#8ff6ff" />
          <circle cx="13.5" cy="8.5" r="1.7" fill="#8ff6ff" />
          <rect x="4" y="19" width="14" height="11" rx="5" fill={r.body} />
          <path d="M7 30 v4 M15 30 v4" stroke="#dfe4ff" strokeWidth="4" strokeLinecap="round" />
        </g>
      ))}
      <path d="M22 8 v9 a10 10 0 0 0 20 0 v-9 h-7 v9 a3 3 0 0 1 -6 0 v-9 z" fill="#e8342f" />
      <path d="M22 8 h7 v5 h-7 z M35 8 h7 v5 h-7 z" fill="#f1f4ff" />
    </svg>
  );
}

/**
 * Magnet Mates (docs/MATES-PLAN.md; id mates): two robots with magnets get through 30 teamwork levels and Mate Rush, live for
 * two pupils on two devices or with a robot helper (rebuilt from it-takes-two by YangLiu68, MIT). Two ladder questions each at
 * the start and halfway. On the shared two-player rooms (docs/game-guide/12-two-player-live.md).
 */
export const mates: GameDefinition = {
  order: 970,
  on: matesOn,
  id: 'mates',
  name: 'Magnet Mates',
  tagline: 'Two robots, one team: swing, pull and help each other to the finish',
  colours: ['#e8730c', '#2f6fe0'],
  Icon: MatesIcon,
  Play: MatesPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useMatesClassSwitch, save: saveMatesClassSwitch, about: MATES_ABOUT },
    useSummary: useMatesSummary,
    progressColumns: { note: 'levels', useCells: useMatesCells },
  },
};

export default mates;
