import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { HYPERFORGE_ABOUT, saveHyperforgeClassSwitch, useHyperforgeCells, useHyperforgeClassSwitch, useHyperforgeSummary } from './teacher';
import { hyperforgeOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const HyperforgePlay = lazy(() => import('./HyperforgePlay').then((m) => ({ default: m.HyperforgePlay })));

/** A blue race car with nitro flames jumping a gap of lava. */
function HyperforgeIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#7a1f3a" />
      <circle cx="46" cy="18" r="9" fill="#ffc83a" />
      <path d="M0 46 h20 l6 -6 v24 h-12 a14 14 0 0 1 -14 -14 z M44 48 h20 v2 a14 14 0 0 1 -14 14 h-6 z" fill="#3b2230" />
      <path d="M26 58 h18 v6 h-18 z" fill="#ff7a1a" />
      <g transform="rotate(-14 32 32)">
        <path d="M12 32 l-10 -4 l5 5 l-6 3 l11 1 z" fill="#ffd84a" />
        <path d="M12 36 v-7 l12 -1 l6 -7 h11 l5 7 l9 3 v5 z" fill="#1ec8ff" />
        <path d="M29 28 l4 -5 h6 l3 5 z" fill="#15303f" />
        <path d="M9 24 h11 v3 h-11 z" fill="#1ec8ff" />
        <circle cx="21" cy="37" r="6.5" fill="#17131a" /><circle cx="21" cy="37" r="2.5" fill="#c8ccd4" />
        <circle cx="46" cy="37" r="6.5" fill="#17131a" /><circle cx="46" cy="37" r="2.5" fill="#c8ccd4" />
      </g>
    </svg>
  );
}

/**
 * Hyperforge (docs/HYPERFORGE-PLAN.md; id hyperforge): 3D combat racing: a Riot League of 20 races on eight alien tracks with a boss in
 * each cup, Quick race, Time trial and a garage (Hyperforge by 0xInsiderhq, MIT). Hyperforge, the Quick fix, gold stars and new
 * cars and paints need a right answer; the `hyperforge` server function makes and marks every question from the pupil's maths
 * focus. On the dashboard while `hyperforgeOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const hyperforge: GameDefinition = {
  order: 753,
  on: hyperforgeOn,
  id: 'hyperforge',
  name: 'Hyperforge',
  tagline: 'Race, blast and jump the lava in the Riot League',
  colours: ['#ff7a1a', '#7a1f3a'],
  Icon: HyperforgeIcon,
  Play: HyperforgePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'race',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useHyperforgeClassSwitch, save: saveHyperforgeClassSwitch, about: HYPERFORGE_ABOUT },
    useSummary: useHyperforgeSummary,
    progressColumns: { note: 'races', useCells: useHyperforgeCells },
  },
};

export { hyperforgeOn } from './switch';

export default hyperforge;
