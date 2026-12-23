import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { SCOUNDREL_ABOUT, saveScoundrelClassSwitch, useScoundrelCells, useScoundrelClassSwitch, useScoundrelSummary } from './teacher';
import { scoundrelOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const ScoundrelPlay = lazy(() => import('./ScoundrelPlay').then((m) => ({ default: m.ScoundrelPlay })));

/** A fox in a green hood, with a gold coin. */
function ScoundrelIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#2a2350" />
      <path d="M8 58 q-2 -40 24 -50 q26 10 24 50 z" fill="#2f7d4f" />
      <path d="M15 21 l11 6 h12 l11 -6 l-3 19 l-14 13 l-14 -13 z" fill="#f08a34" />
      <path d="M18 38 l14 -5 l14 5 l-14 15 z" fill="#fff3df" />
      <circle cx="25" cy="35" r="2.6" fill="#251a3f" />
      <circle cx="39" cy="35" r="2.6" fill="#251a3f" />
      <path d="M29 47 h6 l-3 4 z" fill="#251a3f" />
      <circle cx="51" cy="50" r="9" fill="#ffcf3f" stroke="#a86a00" strokeWidth="2" />
      <path d="M51 44.5 l1.7 3.6 3.9 .5 -2.9 2.7 .7 3.9 -3.4 -1.9 -3.4 1.9 .7 -3.9 -2.9 -2.7 3.9 -.5 z" fill="#fff6c8" />
    </svg>
  );
}

/**
 * Dungeon Scoundrel (docs/SCOUNDREL-PLAN.md; id scoundrel): a dungeon of cards for one, 24 floors in 6 dungeons, the endless Deep
 * and a daily deck (based on Dungeon Scoundrel by Gabriel Lima, MIT). Lucky charms, chests, the whetstone, a second wind,
 * double loot, new heroes and the hideout need a right answer; the `scoundrel` server function makes and marks every question
 * and plays each finished go through again. On the dashboard while `scoundrelOn()` is true and the teacher has the game on for
 * the pupil's class (it starts on).
 */
export const scoundrel: GameDefinition = {
  order: 1090,
  on: scoundrelOn,
  id: 'scoundrel',
  name: 'Dungeon Scoundrel',
  tagline: 'Bop monsters, grab the loot, and tiptoe past the dragon',
  colours: ['#3a2d74', '#1f7a56'],
  Icon: ScoundrelIcon,
  Play: ScoundrelPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'board',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useScoundrelClassSwitch, save: saveScoundrelClassSwitch, about: SCOUNDREL_ABOUT },
    useSummary: useScoundrelSummary,
    progressColumns: { note: 'floors cleared', useCells: useScoundrelCells },
  },
};

export { scoundrelOn } from './switch';

export default scoundrel;
