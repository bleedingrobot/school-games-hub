import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { capyOn } from './switch';
import { CAPY_ABOUT, saveCapyClassSwitch, useCapyCells, useCapyClassSwitch, useCapySummary } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick.
const CapyPlay = lazy(() => import('./CapyPlay').then((m) => ({ default: m.CapyPlay })));

/** A capybara's face with an orange on its head. */
function CapyIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#2f8f8a" />
      <path d="M0 50 Q16 44 32 50 T64 50 V64 H0 Z" fill="#7fd6cc" />
      <circle cx="17" cy="27" r="5" fill="#8a5a36" />
      <circle cx="47" cy="27" r="5" fill="#8a5a36" />
      <rect x="13" y="23" width="38" height="33" rx="15" fill="#b98455" />
      <rect x="21" y="36" width="22" height="17" rx="8.5" fill="#8a5a36" />
      <path d="M28 41 l0 1 M36 41 l0 1 M32 44 v4 M28 50 q4 -3 8 0" stroke="#3a2115" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <path d="M19 33 h6 M39 33 h6" stroke="#3a2115" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="15" r="9" fill="#ff9426" />
      <path d="M32 7 q5 -6 10 -2 q-4 5 -10 2" fill="#5fb944" />
    </svg>
  );
}

/**
 * Capy Duel (docs/CAPY-PLAN.md; id capy): two capybaras, a pool noodle and a pillow, live for two pupils on two devices or
 * against 20 rivals (from capyduel by Benjamin Shi, MIT). Two ladder questions each before every round. The first game on the
 * shared two-player rooms (docs/game-guide/12-two-player-live.md).
 */
export const capy: GameDefinition = {
  order: 880,
  on: capyOn,
  id: 'capy',
  name: 'Capy Duel',
  tagline: 'Bonk a friend with a pillow before they splash you in the water',
  colours: ['#e8730c', '#2f8f8a'],
  Icon: CapyIcon,
  Play: CapyPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useCapyClassSwitch, save: saveCapyClassSwitch, about: CAPY_ABOUT },
    useSummary: useCapySummary,
    progressColumns: { note: 'matches', useCells: useCapyCells },
  },
};

export default capy;
