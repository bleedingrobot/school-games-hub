import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { eggOn } from './switch';
import { EGG_ABOUT, saveEggClassSwitch, useEggCells, useEggClassSwitch, useEggSummary } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick.
const EggPlay = lazy(() => import('./EggPlay').then((m) => ({ default: m.EggPlay })));

/** A green T-rex and an orange one, nose to nose over a spotted egg in a nest. */
function EggIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#e9a13b" />
      <path d="M0 44 h64 v6 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 z" fill="#4ca638" />
      {[{ body: '#3f8f4e', x: 0 }, { body: '#e0651f', x: 1 }].map((r) => (
        <g key={r.x} transform={r.x ? 'translate(64 0) scale(-1 1)' : undefined}>
          <path d="M2 48 V22 q0 -8 8 -8 h10 q6 0 6 6 v4 q0 3 -4 3 h-6 v4 h5 v4 h-5 v13 z" fill={r.body} />
          <path d="M14 27 h10 l-2 3 -2 -3 -2 3 -2 -3 z" fill="#fff" />
          <circle cx="15" cy="20" r="2.6" fill="#fff" />
          <circle cx="15.8" cy="20.2" r="1.3" fill="#201408" />
        </g>
      ))}
      <ellipse cx="32" cy="43" rx="7.5" ry="10" fill="#fff6df" />
      <circle cx="29.5" cy="40" r="1.8" fill="#b98a4a" />
      <circle cx="35" cy="44" r="1.5" fill="#b98a4a" />
      <path d="M18 50 q14 9 28 0 l-3 7 q-11 5 -22 0 z" fill="#8a5a2a" stroke="#5c3a18" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Egg Attack (docs/EGG-PLAN.md; id egg): two T-rexes guard an egg, feed its baby and beat a boss together in 24 nests and the
 * endless Egg Watch, live for two pupils on two devices or with a computer partner (rebuilt from Egg Attack by Aik Kuypers,
 * MIT). Two ladder questions each before play and before the boss. On the shared two-player rooms
 * (docs/game-guide/12-two-player-live.md).
 */
export const egg: GameDefinition = {
  order: 1030,
  on: eggOn,
  id: 'egg',
  name: 'Egg Attack',
  tagline: 'Two T-rexes, one egg: guard it, feed it and shoo the dinosaurs together',
  colours: ['#b4560e', '#2f7d4a'],
  Icon: EggIcon,
  Play: EggPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useEggClassSwitch, save: saveEggClassSwitch, about: EGG_ABOUT },
    useSummary: useEggSummary,
    progressColumns: { note: 'nests', useCells: useEggCells },
  },
};

export default egg;
