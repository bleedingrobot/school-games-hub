import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { dodgeOn } from './switch';
import { DODGE_ABOUT, saveDodgeClassSwitch, useDodgeCells, useDodgeClassSwitch, useDodgeSummary } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick.
const DodgePlay = lazy(() => import('./DodgePlay').then((m) => ({ default: m.DodgePlay })));

/** A red ball flying across a gym floor's middle line. */
function DodgeIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#e2ab6c" />
      <path d="M34 0 H50 a14 14 0 0 1 14 14 V50 a14 14 0 0 1 -14 14 H24 Z" fill="#2f7de0" />
      <path d="M34 -2 L24 66" stroke="#fff" strokeWidth="4" />
      <path d="M6 22 H20 M3 34 H17 M8 46 H20" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <circle cx="39" cy="33" r="17" fill="#e23b32" stroke="#7d1510" strokeWidth="3" />
      <path d="M26 24 Q39 34 52 24 M27 45 Q39 34 51 45" stroke="#7d1510" strokeWidth="2.6" fill="none" />
      <circle cx="33" cy="25" r="4" fill="#ff9d92" />
    </svg>
  );
}

/**
 * Dodgeball Duel (docs/DODGE-PLAN.md; id dodge): two teams, five courts, live for two pupils on two devices or against a League
 * of 20 animal teams (from Dodgeball Duel by Multiplayer Agent, MIT). Two ladder questions each before every round. On the
 * shared two-player rooms (docs/game-guide/12-two-player-live.md).
 */
export const dodge: GameDefinition = {
  order: 930,
  on: dodgeOn,
  id: 'dodge',
  name: 'Dodgeball Duel',
  tagline: 'Throw, dodge and catch! Lead your team against a friend’s',
  colours: ['#e23b32', '#2f7de0'],
  Icon: DodgeIcon,
  Play: DodgePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useDodgeClassSwitch, save: saveDodgeClassSwitch, about: DODGE_ABOUT },
    useSummary: useDodgeSummary,
    progressColumns: { note: 'matches', useCells: useDodgeCells },
  },
};

export default dodge;
