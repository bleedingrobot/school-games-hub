import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { tootOn } from './switch';
import { TOOT_ABOUT, saveTootClassSwitch, useTootCells, useTootClassSwitch, useTootSummary } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick.
const TootPlay = lazy(() => import('./TootPlay').then((m) => ({ default: m.TootPlay })));

/** Two hippo faces, blue and orange, peeping over one raft. */
function TootIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#8fe0ff" />
      <path d="M0 40 q8 -5 16 0 t16 0 t16 0 t16 0 v10 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 z" fill="#1f97e6" />
      {[{ x: 20, body: '#4aa8ff', dark: '#1f6fc4' }, { x: 44, body: '#ff9a3c', dark: '#c4600a' }].map((h) => (
        <g key={h.x} transform={`translate(${h.x} 26)`}>
          <circle cx="-7" cy="-11" r="3.6" fill={h.dark} />
          <circle cx="7" cy="-11" r="3.6" fill={h.dark} />
          <ellipse cx="0" cy="-2" rx="10.5" ry="11" fill={h.body} />
          <ellipse cx="0" cy="6" rx="11.5" ry="7.5" fill="#ffd9c2" />
          <circle cx="-4" cy="-5" r="2.2" fill="#1f2a44" />
          <circle cx="4" cy="-5" r="2.2" fill="#1f2a44" />
          <circle cx="-3.6" cy="4" r="1.4" fill={h.dark} />
          <circle cx="3.6" cy="4" r="1.4" fill={h.dark} />
        </g>
      ))}
      <rect x="4" y="38" width="56" height="13" rx="6.5" fill="#ff5a4f" />
      <path d="M14 38 h8 v13 h-8 z M42 38 h8 v13 h-8 z" fill="#fff6e4" />
    </svg>
  );
}

/**
 * Toot Together (docs/TOOT-PLAN.md; id toot): two hippos steer one raft with their toots down 24 river levels and Wild River,
 * live for two pupils on two devices or with a computer hippo (from Toot Together by Pratik Pakhale, MIT). Two ladder questions
 * each at the start and halfway. On the shared two-player rooms (docs/game-guide/12-two-player-live.md).
 */
export const toot: GameDefinition = {
  order: 1010,
  on: tootOn,
  id: 'toot',
  name: 'Toot Together',
  tagline: 'Two hippos, one raft: steer it together with your toots',
  colours: ['#1f97e6', '#ff9a3c'],
  Icon: TootIcon,
  Play: TootPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useTootClassSwitch, save: saveTootClassSwitch, about: TOOT_ABOUT },
    useSummary: useTootSummary,
    progressColumns: { note: 'rivers', useCells: useTootCells },
  },
};

export default toot;
