import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { SHADOW_ABOUT, saveShadowClassSwitch, useShadowCells, useShadowClassSwitch, useShadowSummary } from './teacher';
import { shadowOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const ShadowPlay = lazy(() => import('./ShadowPlay').then((m) => ({ default: m.ShadowPlay })));

/** A paper person on the shadow of a toy dinosaur, with a glowing lamp below. */
function ShadowIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#f39a6b" />
      <circle cx="32" cy="40" r="24" fill="#ffd992" />
      <path d="M0 48 h64 v2 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 z" fill="#8a3f43" />
      <path d="M8 48 q8 -12 18 -13 h8 l10 -13 h10 l1 6 l-8 2 l-5 9 v9 z" fill="#33143f" />
      <path d="M24 34 l1.5 -9 h6 l1.5 9 z M23.5 24 v-8 l9 -1 l2 2 v7 z" fill="#fffaf0" />
      <path d="M23 23.5 h11 v3 h-11 l-5 1.5 z" fill="#d8433f" />
      <circle cx="29.5" cy="19.5" r="1.1" fill="#33143f" />
      <circle cx="32.7" cy="19.5" r="1.1" fill="#33143f" />
      <circle cx="32" cy="54" r="5.5" fill="#fffbe6" />
      <path d="M26 61 l2.5 -4 h7 l2.5 4 z" fill="#d8433f" />
    </svg>
  );
}

/**
 * Shadow Shift (docs/SHADOW-PLAN.md; id shadow): move the lamp and walk a paper person across the shadows of toys, through 36
 * rooms and an endless Candle Run (our own game). A hint, Moon Jump, lighting the candle again, each paper friend and double
 * moonbeams need a right answer; the `shadow` server function makes and marks every question from the pupil's maths focus,
 * and keeps the rooms (in order, 4 on the first day and then two new ones a day). On the dashboard while `shadowOn()` is true
 * and the teacher has the game on for the pupil's class (it starts on).
 */
export const shadow: GameDefinition = {
  order: 1080,
  on: shadowOn,
  id: 'shadow',
  name: 'Shadow Shift',
  tagline: 'Move the lamp and walk on the shadows',
  colours: ['#c4523f', '#5b2a6e'],
  Icon: ShadowIcon,
  Play: ShadowPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'puzzle',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useShadowClassSwitch, save: saveShadowClassSwitch, about: SHADOW_ABOUT },
    useSummary: useShadowSummary,
    progressColumns: { note: 'rooms finished', useCells: useShadowCells },
  },
};

export { shadowOn } from './switch';

export default shadow;
