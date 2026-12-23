import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { saveBoosterClassSwitch, BOOSTER_ABOUT, useBoosterCells, useBoosterClassSwitch, useBoosterSummary } from './teacher';
import { boosterOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const BoosterPlay = lazy(() => import('./BoosterPlay').then((m) => ({ default: m.BoosterPlay })));

/** A packet bursting open, with cards and a star coming out. */
function BoosterIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#0f6f73" />
      <rect x="12" y="13" width="17" height="25" rx="3" fill="#fff8e6" stroke="#0a4a52" strokeWidth="1.500" transform="rotate(-20 20 38)" />
      <rect x="35" y="13" width="17" height="25" rx="3" fill="#ffd9ec" stroke="#0a4a52" strokeWidth="1.500" transform="rotate(20 44 38)" />
      <rect x="23" y="8" width="18" height="27" rx="3" fill="#cfeaff" stroke="#0a4a52" strokeWidth="1.500" />
      <path d="M32 12 l2.200 4.500 5 .7 -3.600 3.500 .9 5 -4.500 -2.400 -4.500 2.400 .9 -5 -3.600 -3.500 5 -.7 Z" fill="#ffc21a" />
      <path d="M14 30 l4.500 4 4.500 -4 4.500 4 4.500 -4 4.500 4 4.500 -4 4.500 4 4.500 -4 V56 a3 3 0 0 1 -3 3 H17 a3 3 0 0 1 -3 -3 Z" fill="#e4572e" stroke="#8a2410" strokeWidth="1.500" />
      <circle cx="32" cy="47" r="6.500" fill="#ffd45c" />
    </svg>
  );
}

/**
 * Booster Draft (docs/BOOSTER-PLAN.md; id booster): open a pack, keep one card, pass the rest on, and after each round the little
 * armies battle by themselves. A whole class at one live table (its own Cloudflare room, shared/booster/room.ts), or alone against
 * computer players on a Tour of 20 tables. Snacks come from the pupil's own ladder questions, made and marked by the shared `duo`
 * server function. Our own idea, creatures and pictures. On the dashboard while `boosterOn()` is true and the teacher has it on.
 */
export const booster: GameDefinition = {
  order: 1090,
  on: boosterOn,
  id: 'booster',
  name: 'Booster Draft',
  tagline: 'Open a pack, keep one card and pass the rest on, then watch your little army battle. Great for a whole class!',
  colours: ['#0f6f73', '#7a2f6a'],
  Icon: BoosterIcon,
  Play: BoosterPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'board',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useBoosterClassSwitch, save: saveBoosterClassSwitch, about: BOOSTER_ABOUT },
    useSummary: useBoosterSummary,
    progressColumns: { note: 'games', useCells: useBoosterCells },
  },
};

export { boosterOn } from './switch';

export default booster;
