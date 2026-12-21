import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { SAFARI_ABOUT, saveSafariClassSwitch, useSafariCells, useSafariClassSwitch, useSafariSummary } from './teacher';
import { safariOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const SafariPlay = lazy(() => import('./SafariPlay').then((m) => ({ default: m.SafariPlay })));

/** A jigsaw giraffe on a cream card: two pieces, one with a tab, the giraffe's head poking over the top. */
function SafariIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#f7f3ea" />
      <path d="M8 26 h20 v6 a4 4 0 1 0 0 6 v14 h-20 z" fill="#f2c76b" stroke="#b07a2a" strokeWidth="1.5" />
      <path d="M28 26 h20 v26 h-20 v-14 a4 4 0 1 1 0 -6 z" fill="#e9b54f" stroke="#b07a2a" strokeWidth="1.5" />
      <circle cx="16" cy="34" r="2.6" fill="#a8551b" />
      <circle cx="21" cy="45" r="2.2" fill="#a8551b" />
      <circle cx="36" cy="44" r="2.8" fill="#a8551b" />
      <circle cx="42" cy="32" r="2.2" fill="#a8551b" />
      <path d="M38 26 l3 -14 h5 l-2 14 z" fill="#f2c76b" stroke="#b07a2a" strokeWidth="1.5" />
      <ellipse cx="46" cy="12" rx="7" ry="4.5" fill="#f2c76b" stroke="#b07a2a" strokeWidth="1.5" />
      <circle cx="47" cy="11" r="1.2" fill="#1d1d1f" />
      <path d="M42 7 l-1 -4 M45 7 l0 -4" stroke="#7a4a14" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M52 20 l3 -3 l1 4 l4 -1 l-3 3" fill="#ffb800" />
    </svg>
  );
}

/**
 * Snap Safari (docs/SAFARI-PLAN.md; id safari): an animal jigsaw (Ansu Badjie's MIT Snap Safari: build an animal piece by
 * piece and it comes alive and runs off), with six painted New Zealand animals added for Games Hub. The Helper, the gold
 * star and unlocking a New Zealand animal need a right answer; the `safari` server function makes and marks every question
 * from the pupil's maths focus. On the dashboard only while `safariOn()` is true and the teacher has the game on for the
 * pupil's class.
 */
export const safari: GameDefinition = {
  order: 585,
  on: safariOn,
  id: 'safari',
  name: 'Snap Safari',
  tagline: 'Build an animal jigsaw and watch it come alive',
  colours: ['#f2c76b', '#f7f3ea'],
  Icon: SafariIcon,
  Play: SafariPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'puzzle',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useSafariClassSwitch, save: saveSafariClassSwitch, about: SAFARI_ABOUT },
    useSummary: useSafariSummary,
    progressColumns: { note: 'maths sets', useCells: useSafariCells },
  },
};

export { safariOn } from './switch';

export default safari;
