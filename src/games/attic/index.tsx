import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { ATTIC_ABOUT, saveAtticClassSwitch, useAtticCells, useAtticClassSwitch, useAtticSummary } from './teacher';
import { atticOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const AtticPlay = lazy(() => import('./AtticPlay').then((m) => ({ default: m.AtticPlay })));

/** A magnifying glass over a purple attic with a round window, a potion and a golden mouse. */
function AtticIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#3b2466" />
      <path d="M8 30 L32 10 L56 30 V58 H8 Z" fill="#6b4cc6" />
      <circle cx="32" cy="26" r="7" fill="#fde68a" stroke="#2a1b4a" strokeWidth="2" />
      <path d="M32 19 V33 M25 26 H39" stroke="#2a1b4a" strokeWidth="1.5" />
      <rect x="12" y="46" width="40" height="4" rx="2" fill="#a0703c" />
      <path d="M16 46 v-7 h5 v7 z" fill="#ff7ac0" />
      <rect x="17" y="36" width="3" height="3" fill="#ff7ac0" />
      <ellipse cx="44" cy="43" rx="5" ry="3.5" fill="#ffd23f" />
      <circle cx="48" cy="41" r="2" fill="#ffd23f" />
      <path d="M39 43 q-4 1 -5 -2" stroke="#ffd23f" strokeWidth="1.5" fill="none" />
      <circle cx="40" cy="48" r="9" fill="rgba(191,246,255,0.35)" stroke="#e9dcff" strokeWidth="3" />
      <path d="M46 54 L54 62" stroke="#e9dcff" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Magic Attic (docs/ATTIC-PLAN.md; id attic): a cosy hidden-object game (LumioLab's MIT Magic Attic: six magical rooms,
 * picture, shadow and word lists, a golden mouse in every room) with a gentle clock or Relaxed mode. More boosters, more
 * time when the clock runs out and the room bonus need a right answer; the `attic` server function makes and marks every
 * question from the pupil's maths focus. On the dashboard only while `atticOn()` is true and the teacher has the game on
 * for the pupil's class.
 */
export const attic: GameDefinition = {
  order: 520,
  on: atticOn,
  id: 'attic',
  name: 'Magic Attic',
  tagline: 'Find the hidden things in a magical attic',
  colours: ['#ffd23f', '#3b2466'],
  Icon: AtticIcon,
  Play: AtticPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'puzzle',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useAtticClassSwitch, save: saveAtticClassSwitch, about: ATTIC_ABOUT },
    useSummary: useAtticSummary,
    progressColumns: { note: 'maths sets', useCells: useAtticCells },
  },
};

export { atticOn } from './switch';

export default attic;
