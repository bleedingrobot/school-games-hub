import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { SIEGE_ABOUT, saveSiegeClassSwitch, useSiegeCells, useSiegeClassSwitch, useSiegeSummary } from './teacher';
import { siegeOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const SiegePlay = lazy(() => import('./SiegePlay').then((m) => ({ default: m.SiegePlay })));

/** A penguin behind a snow wall, about to throw a snowball. */
function SiegeIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#5cb2e8" />
      <path d="M0 30 Q16 20 32 28 T64 25 V50 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 Z" fill="#cfeaf9" />
      <ellipse cx="29" cy="35" rx="13" ry="17" fill="#26364f" />
      <ellipse cx="29" cy="39" rx="9" ry="13" fill="#fff" />
      <path d="M17 24 a12 11 0 0 1 24 0 Z" fill="#e4572e" />
      <rect x="15" y="22" width="28" height="5" rx="2.5" fill="#fff" />
      <circle cx="29" cy="12" r="3.6" fill="#fff" />
      <circle cx="25" cy="31" r="1.9" fill="#26364f" />
      <circle cx="33" cy="31" r="1.9" fill="#26364f" />
      <path d="M26 35 h6 l-3 4 Z" fill="#f6a623" />
      <path d="M40 34 L49 22" stroke="#26364f" strokeWidth="6" strokeLinecap="round" />
      <circle cx="51" cy="17" r="7" fill="#fff" stroke="#a9d8f0" strokeWidth="1.5" />
      <path d="M4 64 V48 h12 v-4 h11 v4 h11 v-4 h11 v4 h11 V54 a14 14 0 0 1 -10 10 Z" fill="#fff" stroke="#a9d8f0" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Snowball Siege (docs/SIEGE-PLAN.md; id siege): penguins lob snowballs from snow forts (Snowball Siege by grummpy,
 * MIT), with a Siege Road of 24 battles, the Blizzard and Snow Party for two. Super snow, another chance, gold stars, new looks and double fish
 * need a right answer; the `siege` server function makes and marks every question from the pupil's maths focus. On the dashboard while `siegeOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const siege: GameDefinition = {
  order: 800,
  on: siegeOn,
  id: 'siege',
  name: 'Snowball Siege',
  tagline: 'Lob snowballs from your fort, knock down walls and splat silly bosses',
  colours: ['#4aa3e0', '#e4572e'],
  Icon: SiegeIcon,
  Play: SiegePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useSiegeClassSwitch, save: saveSiegeClassSwitch, about: SIEGE_ABOUT },
    useSummary: useSiegeSummary,
    progressColumns: { note: 'goes', useCells: useSiegeCells },
  },
};

export { siegeOn } from './switch';

export default siege;
