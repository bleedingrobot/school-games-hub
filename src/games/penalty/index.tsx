import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { penaltyOn } from './switch';
import { PENALTY_ABOUT, savePenaltyClassSwitch, usePenaltyCells, usePenaltyClassSwitch, usePenaltySummary } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick.
const PenaltyPlay = lazy(() => import('./PenaltyPlay').then((m) => ({ default: m.PenaltyPlay })));

/** A ball flying past a big yellow glove into the net. */
function PenaltyIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#1f8f4e" />
      <path d="M10 48 V14 H54 V48" fill="none" stroke="#fff" strokeWidth="5" strokeLinejoin="round" />
      <path d="M18 17 V46 M27 17 V46 M36 17 V46 M45 17 V46 M13 24 H51 M13 33 H51 M13 42 H51" stroke="#fff" strokeOpacity=".45" strokeWidth="1.5" />
      <g fill="#ffd23c" stroke="#2b2233" strokeWidth="2.2"><rect x="14" y="26" width="5" height="13" rx="2.5" /><rect x="20" y="22" width="5" height="16" rx="2.5" /><rect x="26" y="24" width="5" height="14" rx="2.5" /><rect x="13" y="34" width="19" height="15" rx="6" /></g>
      <circle cx="44" cy="25" r="9" fill="#fff" stroke="#2b2233" strokeWidth="2.4" />
      <path d="M44 20 l4.6 3.4 -1.8 5.4 h-5.6 l-1.8 -5.4 Z" fill="#2b2233" />
    </svg>
  );
}

/**
 * Penalty Shootout (docs/PENALTY-PLAN.md; id penalty): kick, dive and bluff, two pupils live on two devices or against 20
 * computer rivals with habits to read (rules idea from Arcade Games, MIT). Right answers from each pupil's own ladder win
 * rocket shots and giant gloves. On the dashboard while `penaltyOn()` is true and the teacher has the game on for the class.
 */
export const penalty: GameDefinition = {
  order: 846,
  on: penaltyOn,
  id: 'penalty',
  name: 'Penalty Shootout',
  tagline: 'Kick, dive and bluff: can you guess where the ball will go?',
  colours: ['#23a559', '#0f5f6b'],
  Icon: PenaltyIcon,
  Play: PenaltyPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: usePenaltyClassSwitch, save: savePenaltyClassSwitch, about: PENALTY_ABOUT },
    useSummary: usePenaltySummary,
    progressColumns: { note: 'matches', useCells: usePenaltyCells },
  },
};

export default penalty;
