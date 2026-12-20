import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { KLEPTO_ABOUT, saveKleptoClassSwitch, useKleptoCells, useKleptoClassSwitch, useKleptoSummary } from './teacher';
import { kleptoOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const KleptoPlay = lazy(() => import('./KleptoPlay').then((m) => ({ default: m.KleptoPlay })));

/** A black cat with a bandit mask and a pink diamond, on a night-blue tile. */
function KleptoIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#1b2a5a" />
      <rect x="0" y="44" width="64" height="20" fill="#2f6fb0" />
      <path d="M18 22 l5 -10 l6 9 h6 l6 -9 l5 10 v14 c0 10 -8 16 -14 16 s-14 -6 -14 -16 z" fill="#14141c" />
      <rect x="17" y="27" width="30" height="7" rx="3.5" fill="#d2d2e6" />
      <circle cx="25" cy="30.5" r="2.6" fill="#7dff4f" />
      <circle cx="39" cy="30.5" r="2.6" fill="#7dff4f" />
      <path d="M30 38 h4 l-2 3 z" fill="#ff70c5" />
      <path d="M46 44 l5 -5 h6 l5 5 l-8 9 z" fill="#ff70c5" stroke="#fff" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * KleptoKitty (docs/KLEPTO-PLAN.md; id klepto): a sliding cat burglar steals loot from seven mansions (Eoin McGrath's MIT
 * KleptoKitty, same rules and mansions, painted), then a new night heist every night. A second chance when caught, extra
 * time, cracking the safe and every Wardrobe buy need a right answer; the `klepto` server function makes and marks every
 * question from the pupil's maths focus. On the dashboard only while `kleptoOn()` is true and the teacher has the game on
 * for the pupil's class.
 */
export const kleptoKitty: GameDefinition = {
  order: 495,
  on: kleptoOn,
  id: 'klepto',
  name: 'KleptoKitty',
  tagline: 'Slide, sneak and steal the loot',
  colours: ['#ff70c5', '#141634'],
  Icon: KleptoIcon,
  Play: KleptoPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useKleptoClassSwitch, save: saveKleptoClassSwitch, about: KLEPTO_ABOUT },
    useSummary: useKleptoSummary,
    progressColumns: { note: 'heists', useCells: useKleptoCells },
  },
};

export { kleptoOn } from './switch';

export default kleptoKitty;
