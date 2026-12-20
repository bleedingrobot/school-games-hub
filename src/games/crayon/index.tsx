import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { CRAYON_ABOUT, saveCrayonClassSwitch, useCrayonCells, useCrayonClassSwitch, useCrayonSummary } from './teacher';
import { crayonOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const CrayonPlay = lazy(() => import('./CrayonPlay').then((m) => ({ default: m.CrayonPlay })));

/** A blue crayon line ramp on paper, a red ball rolling down it into a cup, with a crayon stick at the top. */
function CrayonIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#c49a6c" />
      <rect x="5" y="5" width="54" height="54" rx="5" fill="#fffdf7" />
      <path d="M10 24 q14 4 30 16" fill="none" stroke="#2e6bd6" strokeWidth="4" strokeLinecap="round" />
      <circle cx="16" cy="19" r="5" fill="#e23b34" stroke="#2f2b36" strokeWidth="1.6" />
      <path d="M40 40 l2 12 h10 l2 -12" fill="#f6c421" stroke="#2f2b36" strokeWidth="2" strokeLinejoin="round" />
      <g transform="rotate(-35 46 16)">
        <rect x="34" y="12" width="22" height="8" rx="1.5" fill="#3fa34d" stroke="#236b31" strokeWidth="1.4" />
        <path d="M56 12 l6 4 l-6 4 z" fill="#3fa34d" stroke="#236b31" strokeWidth="1.4" strokeLinejoin="round" />
        <rect x="40" y="12" width="9" height="8" fill="#7cc486" />
      </g>
    </svg>
  );
}

/**
 * Crayon Contraptions (docs/CRAYON-PLAN.md; id crayon): draw the missing crayon parts of a chain-reaction machine, press GO,
 * and real physics sets every piece off the next (winchxyz's MIT Crayon Contraptions, the same 100 levels). A hint, more
 * crayon, a skip ticket and a gold sticker need a right answer; the `crayon` server function makes and marks every question
 * from the pupil's maths focus and counts solved levels. On the dashboard only while `crayonOn()` is true and the teacher has the
 * game on for the pupil's class.
 */
export const crayon: GameDefinition = {
  order: 567,
  on: crayonOn,
  id: 'crayon',
  name: 'Crayon Contraptions',
  tagline: 'Draw crayon parts to finish chain-reaction machines',
  colours: ['#2e6bd6', '#e23b34'],
  Icon: CrayonIcon,
  Play: CrayonPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'puzzle',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useCrayonClassSwitch, save: saveCrayonClassSwitch, about: CRAYON_ABOUT },
    useSummary: useCrayonSummary,
    progressColumns: { note: 'levels solved', useCells: useCrayonCells },
  },
};

export { crayonOn } from './switch';

export default crayon;
