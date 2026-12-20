import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { TINYTOWN_ABOUT, saveTinyTownEnabled, useTinyTownCells, useTinyTownClassSwitch, useTinyTownSummary } from './teacher';
import { tinytownOn } from './switch';

// Loaded only when someone opens the game (it brings the whole three.js town builder), so the dashboard stays quick.
const TinyTownPlay = lazy(() => import('./TinyTownPlay').then((m) => ({ default: m.TinyTownPlay })));
const TinyTownTeacherSettings = lazy(() => import('./TeacherTinyTown').then((m) => ({ default: m.TinyTownTeacherSettings })));

/** Three little houses and a tree on a green island in a blue sea. */
function TinyTownIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#7cc8e6" />
      <ellipse cx="32" cy="44" rx="27" ry="13" fill="#e8d29a" />
      <ellipse cx="32" cy="42" rx="24" ry="11" fill="#86c75a" />
      <rect x="12" y="30" width="12" height="11" fill="#fff6e4" stroke="#1d2433" strokeWidth="1.5" />
      <path d="M10 31 L18 22 L26 31 Z" fill="#d8481e" stroke="#1d2433" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="27" y="24" width="12" height="17" fill="#ffe08a" stroke="#1d2433" strokeWidth="1.5" />
      <path d="M25 25 L33 16 L41 25 Z" fill="#3b6fc4" stroke="#1d2433" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="31" y="34" width="4" height="7" fill="#7a4a24" />
      <circle cx="49" cy="31" r="7" fill="#3e9a3a" stroke="#1d2433" strokeWidth="1.5" />
      <rect x="48" y="37" width="2.5" height="5" fill="#7a4a24" />
    </svg>
  );
}

/**
 * Tiny Town (docs/TINYTOWN-PLAN.md; id tinytown): a town builder made from the open-source Little City (vendor/littlecity, MIT).
 * Every building piece costs a brick and bricks come from brick carts of maths questions. The `tinytown` server function makes
 * and marks the maths and counts the bricks in every saved town.
 */
export const tinytown: GameDefinition = {
  order: 430,
  on: tinytownOn,
  id: 'tinytown',
  name: 'Tiny Town',
  tagline: 'Build your own little town, one brick at a time',
  colours: ['#3b6fc4', '#86c75a'],
  Icon: TinyTownIcon,
  Play: TinyTownPlay,
  ranked: false,
  noBots: true,
  group: 'complex-maths',
  kind: 'build',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useTinyTownClassSwitch, save: saveTinyTownEnabled, about: TINYTOWN_ABOUT },
    useSummary: useTinyTownSummary,
    progressColumns: { note: 'pieces built', useCells: useTinyTownCells },
    Settings: TinyTownTeacherSettings,
  },
};

export default tinytown;
