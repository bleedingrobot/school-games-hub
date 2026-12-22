import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { BITE_ABOUT, saveBiteClassSwitch, useBiteCells, useBiteClassSwitch, useBiteSummary } from './teacher';
import { biteOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const BitePlay = lazy(() => import('./BitePlay').then((m) => ({ default: m.BitePlay })));

/** A round candy with its mouth wide open, about to bite a sprinkle. */
function BiteIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#2a1610" />
      <path d="M31 32 L51 18 A24 24 0 1 0 51 46 Z" fill="#ff5d8f" />
      <path d="M31 32 L51 18 l-7 1 l-1 7 l-6 -1 Z M31 32 L51 46 l-7 -1 l-1 -7 l-6 1 Z" fill="#fff1dc" />
      <circle cx="27" cy="21" r="5.5" fill="#fff1dc" />
      <circle cx="28.5" cy="21" r="2.8" fill="#3a2118" />
      <path d="M15 27 Q15 17 23 13" fill="none" stroke="#ffc2d4" strokeWidth="3" strokeLinecap="round" />
      <path d="M49 30 l7 3" stroke="#ffc933" strokeWidth="4.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Bite (docs/BITE-PLAN.md; id bite): steer a round candy about a sweet tray, biting and swallowing (BITE.io by Antropos7,
 * MIT), with Sweet Road's 20 trays, Free Play, 3 Minutes and Candy of the Day. The sugar rush, coming back, gold stars, new
 * looks and double sugar need a right answer; the `bite` server function makes and marks every question from the pupil's
 * maths focus. On the dashboard while `biteOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const bite: GameDefinition = {
  order: 765,
  on: biteOn,
  id: 'bite',
  name: 'Bite',
  tagline: 'Munch the sweets and grow, before something munches you',
  colours: ['#ff5d8f', '#2a1610'],
  Icon: BiteIcon,
  Play: BitePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useBiteClassSwitch, save: saveBiteClassSwitch, about: BITE_ABOUT },
    useSummary: useBiteSummary,
    progressColumns: { note: 'goes', useCells: useBiteCells },
  },
};

export { biteOn } from './switch';

export default bite;
