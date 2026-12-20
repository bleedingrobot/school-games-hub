import { lazy } from 'react';
import { saveIronEnabled } from '../../data/iron';
import type { GameDefinition } from '../types';
import { ironOn } from './switch';
import { IRON_ABOUT, useIronCells, useIronClassSwitch } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick (three.js and a track's paintings load later still, when a race starts).
const IronPlay = lazy(() => import('./IronPlay').then((m) => ({ default: m.IronPlay })));

/** A chunky race car's nose with a lightning bolt across it. */
function IronIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="ir-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b1055" />
          <stop offset="0.6" stopColor="#d9467a" />
          <stop offset="1" stopColor="#ffb04a" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#ir-sky)" />
      <path d="M8 46 L16 34 H48 L56 46 V52 H8 Z" fill="#c81e1e" stroke="#1a0b0b" strokeWidth="2.5" />
      <path d="M20 34 L25 26 H40 L45 34 Z" fill="#2a2f3a" stroke="#1a0b0b" strokeWidth="2.5" />
      <circle cx="18" cy="52" r="6" fill="#16181d" stroke="#9aa3ad" strokeWidth="2" />
      <circle cx="46" cy="52" r="6" fill="#16181d" stroke="#9aa3ad" strokeWidth="2" />
      <path d="M35 6 L24 24 H32 L27 38 L42 18 H34 L39 6 Z" fill="#ffd43b" stroke="#7a4a00" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Iron Thunder (docs/IRON-PLAN.md; id iron): a 3D combat kart racer with maths weapon crates. The `iron` server function
 * hands out each race's questions and replays every finish. On the dashboard only while `ironOn()` (./switch.ts) is true
 * and the teacher has the game on for the pupil's class.
 */
export const ironThunder: GameDefinition = {
  order: 410,
  on: ironOn,
  id: 'iron',
  name: 'Iron Thunder',
  tagline: 'Race, slide and blast through the scrapyard',
  colours: ['#c81e1e', '#2b1055'],
  Icon: IronIcon,
  Play: IronPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'race',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useIronClassSwitch, save: saveIronEnabled, about: IRON_ABOUT },
    progressColumns: { note: 'cups won', useCells: useIronCells },
  },
};

export default ironThunder;
