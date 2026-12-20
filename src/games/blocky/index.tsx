import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { BLOCKY_ABOUT, saveBlockyClassSwitch, useBlockyCells, useBlockyClassSwitch, useBlockySummary } from './teacher';
import { blockyOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const BlockyPlay = lazy(() => import('./BlockyPlay').then((m) => ({ default: m.BlockyPlay })));

/** A little blue robot block facing a red enemy block, on a dark arena tile with green gems. */
function BlockyIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#1d2230" />
      <rect x="40" y="10" width="16" height="16" rx="3" fill="#e2566b" />
      <rect x="44" y="15" width="3" height="3" fill="#2a1d24" />
      <rect x="50" y="15" width="3" height="3" fill="#2a1d24" />
      <rect x="10" y="30" width="22" height="22" rx="4" fill="#4aa3ff" />
      <rect x="14" y="36" width="5" height="5" rx="1" fill="#fff" />
      <rect x="23" y="36" width="5" height="5" rx="1" fill="#fff" />
      <rect x="19" y="24" width="4" height="7" rx="1" fill="#9ad0ff" />
      <path d="M32 38 L42 28" stroke="#ffd34a" strokeWidth="3" strokeLinecap="round" />
      {[[44, 44], [52, 50], [38, 54]].map(([x, y]) => <path key={x} d={`M${x} ${y - 4} l4 4 l-4 4 l-4 -4 z`} fill="#5be38a" />)}
    </svg>
  );
}

/**
 * Blocky Survivors (docs/BLOCKY-PLAN.md; id blocky): a survivors-style arena game (Eduardo Sotero's MIT game, run in a
 * frame from public/blocky/). Every level-up and boss chest asks a question (as in Goblin Storm; the answer sets the card count), and a Second wind needs a right answer; the `blocky` server
 * function makes and marks every question from the pupil's maths focus. On the dashboard only while `blockyOn()` is true
 * and the teacher has the game on for the pupil's class.
 */
export const blockyGame: GameDefinition = {
  order: 512,
  on: blockyOn,
  id: 'blocky',
  name: 'Blocky Survivors',
  tagline: 'Little robots against a never-ending army of blocks',
  colours: ['#4aa3ff', '#1d2230'],
  Icon: BlockyIcon,
  Play: BlockyPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useBlockyClassSwitch, save: saveBlockyClassSwitch, about: BLOCKY_ABOUT },
    useSummary: useBlockySummary,
    progressColumns: { note: 'power sets', useCells: useBlockyCells },
  },
};

export { blockyOn } from './switch';

export default blockyGame;
