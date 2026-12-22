import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { SAUCER_ABOUT, saveSaucerClassSwitch, useSaucerCells, useSaucerClassSwitch, useSaucerSummary } from './teacher';
import { saucerOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const SaucerPlay = lazy(() => import('./SaucerPlay').then((m) => ({ default: m.SaucerPlay })));

/** A silver saucer with a duck in its dome, beaming up a cow. */
function SaucerIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#40319a" />
      <path d="M0 52 q32 -9 64 0 v-2 v0 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 z" fill="#7cc455" />
      <path d="M24 28 h16 l10 28 h-36 z" fill="#7dffcf" opacity="0.6" />
      <circle cx="32" cy="15" r="9" fill="#bff4ff" opacity="0.7" />
      <circle cx="32" cy="16" r="5" fill="#ffd23f" /><circle cx="34" cy="15" r="1" fill="#26293a" /><path d="M36 16 l4 1 l-4 1.6 z" fill="#ff8a1a" />
      <ellipse cx="32" cy="25" rx="21" ry="7" fill="#c6cce0" /><ellipse cx="32" cy="27.5" rx="17" ry="4" fill="#7a5aff" />
      <circle cx="18" cy="26" r="1.8" fill="#ffe45a" /><circle cx="32" cy="29" r="1.8" fill="#ffe45a" /><circle cx="46" cy="26" r="1.8" fill="#ffe45a" />
      <g transform="rotate(-12 32 45)"><rect x="25" y="41" width="13" height="7" rx="3" fill="#fff" /><circle cx="39" cy="41" r="3.2" fill="#fff" /><path d="M27 48 v4 M36 48 v4" stroke="#26293a" strokeWidth="2" /><circle cx="30" cy="44" r="2" fill="#26293a" /></g>
    </svg>
  );
}

/**
 * Saucer Snatch (docs/SAUCER-PLAN.md; id saucer): 3D flying-saucer game: 20 missions over five places with a rival captain at the end
 * of each, Sky Rush, a workshop and the Space Zoo (from Hover to Abduct by IsaacSuo, MIT). The Mega Beam, extra time, gold stars and new
 * looks need a right answer; the `saucer` server function makes and marks every question from the pupil's maths
 * focus. On the dashboard while `saucerOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const saucer: GameDefinition = {
  order: 790,
  on: saucerOn,
  id: 'saucer',
  name: 'Saucer Snatch',
  tagline: 'Fly a saucer and beam up cows, cars and castles',
  colours: ['#7dffcf', '#40319a'],
  Icon: SaucerIcon,
  Play: SaucerPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useSaucerClassSwitch, save: saveSaucerClassSwitch, about: SAUCER_ABOUT },
    useSummary: useSaucerSummary,
    progressColumns: { note: 'flights', useCells: useSaucerCells },
  },
};

export { saucerOn } from './switch';

export default saucer;
