import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { RUMBLE_ABOUT, saveRumbleClassSwitch, useRumbleCells, useRumbleClassSwitch, useRumbleSummary } from './teacher';
import { rumbleOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const RumblePlay = lazy(() => import('./RumblePlay').then((m) => ({ default: m.RumblePlay })));

/** A card with a paw print, over a corner of the board. */
function RumbleIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#7fc65a" />
      <path d="M0 34 H64 V50 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 Z" fill="#4f9a3a" />
      <path d="M0 49 H64 M18 34 L10 64 M46 34 L54 64 M32 34 V64" stroke="#8fd46d" strokeWidth="2" />
      <g transform="rotate(-9 32 30)">
        <rect x="16" y="7" width="32" height="44" rx="6" fill="#fff8e6" stroke="#5a2f86" strokeWidth="4" />
        <ellipse cx="32" cy="34" rx="8.500" ry="7" fill="#ff7a3c" />
        <circle cx="22.500" cy="26" r="3.400" fill="#ff7a3c" />
        <circle cx="29" cy="20.500" r="3.600" fill="#ff7a3c" />
        <circle cx="36" cy="20.500" r="3.600" fill="#ff7a3c" />
        <circle cx="42" cy="26" r="3.400" fill="#ff7a3c" />
      </g>
      <path d="M52 8 L54 14 L60 16 L54 18 L52 24 L50 18 L44 16 L50 14 Z" fill="#ffd23f" />
    </svg>
  );
}

/**
 * Rumblewild (docs/RUMBLE-PLAN.md; id rumble): cards that turn into critters on a board, live against a friend on their own
 * device or against 25 rivals (after OpenDuelyst, CC0). Extra sparks come from the pupil's own ladder questions, made and
 * marked by the shared `duo` server function. On the dashboard while `rumbleOn()` is true and the teacher has the game on for
 * the pupil's class (it starts on).
 */
export const rumble: GameDefinition = {
  order: 1100,
  on: rumbleOn,
  id: 'rumble',
  name: 'Rumblewild',
  tagline: 'Play cards that turn into critters, then battle 25 rivals or a friend on the board',
  colours: ['#6a3fa0', '#2f6a3a'],
  Icon: RumbleIcon,
  Play: RumblePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'board',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useRumbleClassSwitch, save: saveRumbleClassSwitch, about: RUMBLE_ABOUT },
    useSummary: useRumbleSummary,
    progressColumns: { note: 'battles', useCells: useRumbleCells },
  },
};

export { rumbleOn } from './switch';

export default rumble;
