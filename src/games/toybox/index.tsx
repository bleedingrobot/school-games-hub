import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { TOYBOX_ABOUT, saveToyboxClassSwitch, useToyboxCells, useToyboxClassSwitch, useToyboxSummary } from './teacher';
import { toyboxOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const ToyboxPlay = lazy(() => import('./ToyboxPlay').then((m) => ({ default: m.ToyboxPlay })));

/** A tiny builder in a hard hat holding a block over his head. */
function ToyboxIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#9fd3ee" />
      <path d="M0 50 h64 v0 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 Z" fill="#e6d3ad" />
      <rect x="15" y="6" width="34" height="14" rx="3" fill="#c78b51" />
      <rect x="20" y="9" width="24" height="8" rx="2" fill="#a8703f" />
      <path d="M20 44 L17 20 M44 44 L47 20" stroke="#3e6fb4" strokeWidth="5" strokeLinecap="round" />
      <rect x="21" y="42" width="22" height="16" rx="7" fill="#f78154" />
      <rect x="21" y="48" width="22" height="4" fill="#ffe08a" />
      <circle cx="32" cy="36" r="10" fill="#f2c6a0" />
      <path d="M21 33 a11 10 0 0 1 22 0 Z" fill="#f6c445" />
      <rect x="18" y="32" width="28" height="3.6" rx="1.8" fill="#eab22e" />
      <circle cx="28.5" cy="38.5" r="1.7" fill="#2b2433" />
      <circle cx="35.5" cy="38.5" r="1.7" fill="#2b2433" />
      <path d="M28.5 42 q3.5 3 7 0" fill="none" stroke="#2b2433" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Toybox Crew (docs/TOYBOX-PLAN.md; id toybox): help a crew of tiny builders stack, smash and tidy blocks (Crew by Beniamin Dan,
 * MIT), with a Job Board of 24 jobs, Sky High and Free Play. Power tea, another chance, gold stars, new looks and double bolts
 * need a right answer; the `toybox` server function makes and marks every question from the pupil's maths focus. On the dashboard while `toyboxOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const toybox: GameDefinition = {
  order: 790,
  on: toyboxOn,
  id: 'toybox',
  name: 'Toybox Crew',
  tagline: 'Help the tiny builders stack towers, smash castles and shoo gulls',
  colours: ['#f78154', '#3e6fb4'],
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
