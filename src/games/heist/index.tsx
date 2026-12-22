import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { heistOn } from './switch';
import { HEIST_ABOUT, saveHeistClassSwitch, useHeistCells, useHeistClassSwitch, useHeistSummary } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick.
const HeistPlay = lazy(() => import('./HeistPlay').then((m) => ({ default: m.HeistPlay })));

/** A cream rabbit and a grey rabbit with a big carrot between them. */
function HeistIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#7cc84f" />
      <path d="M0 50 h64 v0 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 z" fill="#8a5a34" />
      {[{ x: 15, fur: '#fff4df', ear: '#ffb9ad', scarf: '#f2762e' }, { x: 49, fur: '#b4bfd0', ear: '#f0b8c4', scarf: '#2b8a50' }].map((r) => (
        <g key={r.x} transform={`translate(${r.x} 0)`}>
          {[-5, 5].map((e) => <g key={e}><ellipse cx={e} cy="17" rx="3.8" ry="11" fill={r.fur} /><ellipse cx={e} cy="18" rx="1.8" ry="7.5" fill={r.ear} /></g>)}
          <ellipse cx="0" cy="47" rx="11" ry="10" fill={r.fur} />
          <circle cx="0" cy="32" r="11" fill={r.fur} />
          <rect x="-9" y="40" width="18" height="5" rx="2.5" fill={r.scarf} />
          <circle cx="-4" cy="31" r="1.9" fill="#2c2430" />
          <circle cx="4" cy="31" r="1.9" fill="#2c2430" />
          <ellipse cx="0" cy="35.5" rx="2" ry="1.5" fill="#e8707e" />
        </g>
      ))}
      <path d="M32 24 l-5 -9 M32 24 v-12 M32 24 l5 -9" stroke="#3d7f2c" strokeWidth="4" strokeLinecap="round" />
      <path d="M24 26 q8 -6 16 0 q-1 20 -8 31 q-7 -11 -8 -31 z" fill="#f5812a" />
      <path d="M28 30 q0 8 2 13 M39 34 h-5 M37.5 42 h-4" stroke="#ffd0a0" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/**
 * Carrot Heist (docs/HEIST-PLAN.md; id heist): two rabbits fill a hamper with carrots in 30 gardens and Midnight Raid, live for
 * two pupils on two devices or with a computer rabbit (rebuilt from carrot-heist by yuxinyu0409-cell, MIT). Two ladder questions
 * each at the start and half way. On the shared two-player rooms (docs/game-guide/12-two-player-live.md).
 */
export const heist: GameDefinition = {
  order: 1050,
  on: heistOn,
  id: 'heist',
  name: 'Carrot Heist',
  tagline: 'Two rabbits, one hamper: grab the carrots, dodge the possums, beat the clock',
  colours: ['#4e9a35', '#e2620f'],
  Icon: HeistIcon,
  Play: HeistPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useHeistClassSwitch, save: saveHeistClassSwitch, about: HEIST_ABOUT },
    useSummary: useHeistSummary,
    progressColumns: { note: 'gardens', useCells: useHeistCells },
  },
};

export default heist;
