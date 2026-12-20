import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { GOLF_ABOUT, saveGolfClassSwitch, useGolfCells, useGolfClassSwitch, useGolfSummary } from './teacher';
import { golfOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const GolfPlay = lazy(() => import('./GolfPlay').then((m) => ({ default: m.GolfPlay })));

/** A golf ball beside the cup and its red flag on a green putting tile. */
function GolfIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#3f8b4c" />
      <rect x="5" y="5" width="54" height="54" rx="11" fill="#58b062" />
      <ellipse cx="40" cy="48" rx="9" ry="3.6" fill="#1f3d24" />
      <rect x="39" y="10" width="2.4" height="38" rx="1.2" fill="#f4f6ef" />
      <path d="M41.4 11 h15 l-4.5 5 4.5 5 h-15 z" fill="#e8504b" />
      <circle cx="21" cy="42" r="10" fill="#fbfcf8" stroke="#c9d1c2" strokeWidth="1.5" />
      <circle cx="17.5" cy="39" r="1.4" fill="#c3cbbb" />
      <circle cx="22.5" cy="37.5" r="1.4" fill="#c3cbbb" />
      <circle cx="24.5" cy="43" r="1.4" fill="#c3cbbb" />
      <circle cx="19" cy="45" r="1.4" fill="#c3cbbb" />
    </svg>
  );
}

/**
 * Mini Golf (docs/GOLF-PLAN.md; id golf): nine holes of 3D mini golf, drag back to putt (CTBot000's MIT Pocket Links,
 * same holes and physics). A putt line, a mulligan and the first go with a new golf ball need a right answer; the `golf`
 * server function makes and marks every question from the pupil's maths focus and counts finished rounds. On the
 * dashboard only while `golfOn()` is true and the teacher has the game on for the pupil's class.
 */
export const golf: GameDefinition = {
  order: 507,
  on: golfOn,
  id: 'golf',
  name: 'Mini Golf',
  tagline: 'Putt round nine twisty holes',
  colours: ['#58b062', '#e8504b'],
  Icon: GolfIcon,
  Play: GolfPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'race',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useGolfClassSwitch, save: saveGolfClassSwitch, about: GOLF_ABOUT },
    useSummary: useGolfSummary,
    progressColumns: { note: 'rounds', useCells: useGolfCells },
  },
};

export { golfOn } from './switch';

export default golf;
