import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { POTION_ABOUT, savePotionClassSwitch, usePotionCells, usePotionClassSwitch, usePotionSummary } from './teacher';
import { potionOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const PotionPlay = lazy(() => import('./PotionPlay').then((m) => ({ default: m.PotionPlay })));

/** A round potion bottle with a glowing purple brew and a cork. */
function PotionIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#2a1747" />
      <rect x="27" y="10" width="10" height="8" rx="2" fill="#c08a4a" />
      <rect x="28" y="17" width="8" height="9" fill="#d9e6f2" opacity="0.8" />
      <circle cx="32" cy="40" r="16" fill="#d9e6f2" opacity="0.85" />
      <path d="M17 42 a15 15 0 0 0 30 0 z" fill="#b36bff" />
      <circle cx="26" cy="46" r="2.5" fill="#f3d9ff" />
      <circle cx="36" cy="50" r="1.8" fill="#f3d9ff" />
      <circle cx="25" cy="33" r="3" fill="#ffffff" opacity="0.7" />
    </svg>
  );
}

/**
 * Potion Shop (docs/POTION-PLAN.md; id potion): an idle game where right maths answers run a wizard's potion shop. The
 * `potion` server function makes and marks every question from the pupil's maths focus and works out every coin. On the
 * dashboard only while `potionOn()` is true and the teacher has the game on for the pupil's class.
 */
export const potionShop: GameDefinition = {
  order: 390,
  on: potionOn,
  id: 'potion',
  name: 'Potion Shop',
  tagline: 'Brew your way to a floating tower',
  colours: ['#6b3fb0', '#2a1747'],
  Icon: PotionIcon,
  Play: PotionPlay,
  ranked: false,
  noBots: true,
  group: 'complex-maths',
  kind: 'build',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: usePotionClassSwitch, save: savePotionClassSwitch, about: POTION_ABOUT },
    useSummary: usePotionSummary,
    progressColumns: { note: 'kinds grown', useCells: usePotionCells },
  },
};

export { potionOn } from './switch';

export default potionShop;
