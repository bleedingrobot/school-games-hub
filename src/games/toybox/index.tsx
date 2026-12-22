import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { TOYBOX_ABOUT, saveToyboxClassSwitch, useToyboxCells, useToyboxClassSwitch, useToyboxSummary } from './teacher';
import { toyboxOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const ToyboxPlay = lazy(() => import('./ToyboxPlay').then((m) => ({ default: m.ToyboxPlay })));

/** A round candy with its mouth wide open, about to toybox a sprinkle. */
function ToyboxIcon({ size = 64 }: { size?: number }) {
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
 * Toybox Crew (docs/TOYBOX-PLAN.md; id toybox): steer a round candy about a sweet tray, biting and swallowing (BITE.io by Antropos7,
 * MIT), with Job Board's 20 trays, Free Play, 3 Minutes and Candy of the Day. The sugar rush, coming back, gold stars, new
 * looks and double sugar need a right answer; the `toybox` server function makes and marks every question from the pupil's
 * maths focus. On the dashboard while `toyboxOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const toybox: GameDefinition = {
  order: 765,
  on: toyboxOn,
  id: 'toybox',
  name: 'Toybox Crew',
  tagline: 'Munch the sweets and grow, before something munches you',
  colours: ['#ff5d8f', '#2a1610'],
  Icon: ToyboxIcon,
  Play: ToyboxPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useToyboxClassSwitch, save: saveToyboxClassSwitch, about: TOYBOX_ABOUT },
    useSummary: useToyboxSummary,
    progressColumns: { note: 'goes', useCells: useToyboxCells },
  },
};

export { toyboxOn } from './switch';

export default toybox;
