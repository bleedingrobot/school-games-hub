import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { BASHERS_ABOUT, saveBashersClassSwitch, useBashersCells, useBashersClassSwitch, useBashersSummary } from './teacher';
import { bashersOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const BashersPlay = lazy(() => import('./BashersPlay').then((m) => ({ default: m.BashersPlay })));

/** A big golden star over two floating grassy islands in a bright sky. */
function BashersIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#6ec6ff" />
      <path d="M0 40 h64 v24 h-64 z" fill="#fff4c4" opacity="0.7" />
      <path d="M4 46 h20 l-4 8 h-12 z" fill="#c98b5a" />
      <rect x="4" y="43" width="20" height="4" rx="2" fill="#7ed957" />
      <path d="M38 38 h22 l-5 9 h-12 z" fill="#c98b5a" />
      <rect x="38" y="35" width="22" height="4" rx="2" fill="#7ed957" />
      <path d="M32 8 l4.7 9.6 10.6 1.5 -7.7 7.5 1.8 10.5 -9.4 -5 -9.4 5 1.8 -10.5 -7.7 -7.5 10.6 -1.5 z" fill="#ffd93d" stroke="#ffb400" strokeWidth="1.5" />
      <circle cx="14" cy="38" r="3.4" fill="#2ec4b6" />
      <circle cx="14" cy="34" r="3" fill="#ffd1a6" />
    </svg>
  );
}

/**
 * Sky Bashers (docs/BASHERS-PLAN.md; id bashers): a bright 3D platformer, hop floating islands and collect
 * stars across ten worlds (Sky Bashers by Ambuj Sharma, MIT). Star power, an Extra heart, a Level bonus and each
 * new hero need a right answer; the `bashers` server
 * function makes and marks every question from the pupil's maths focus. On the dashboard while `bashersOn()` is true and
 * the teacher has the game on for the pupil's class (it starts on).
 */
export const bashers: GameDefinition = {
  order: 660,
  on: bashersOn,
  id: 'bashers',
  name: 'Sky Bashers',
  tagline: 'Hop floating islands and collect magic stars',
  colours: ['#6ec6ff', '#ffd93d'],
  Icon: BashersIcon,
  Play: BashersPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useBashersClassSwitch, save: saveBashersClassSwitch, about: BASHERS_ABOUT },
    useSummary: useBashersSummary,
    progressColumns: { note: 'sets', useCells: useBashersCells },
  },
};

export { bashersOn } from './switch';

export default bashers;
