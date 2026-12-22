import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { WAVERIDERS_ABOUT, saveWaveRidersClassSwitch, useWaveRidersCells, useWaveRidersClassSwitch, useWaveRidersSummary } from './teacher';
import { waveridersOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const WaveRidersPlay = lazy(() => import('./WaveRidersPlay').then((m) => ({ default: m.WaveRidersPlay })));

/** A red speedboat leaping off a wave, with the sun behind. */
function WaveRidersIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#4fc3ee" />
      <circle cx="47" cy="16" r="8" fill="#ffd23f" />
      <path d="M0 44 q10 -12 20 -4 t20 0 t24 -2 v12 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 z" fill="#0b6fae" />
      <g transform="rotate(-16 32 32)">
        <path d="M8 31 h40 l10 -6 q-3 14 -14 16 h-30 q-5 -4 -6 -10 z" fill="#ff4f3a" />
        <path d="M9 31 h38 l-1 4 h-36 z" fill="#fff" />
        <path d="M24 30 l5 -8 h11 l-3 8 z" fill="#153f5c" />
        <circle cx="21" cy="24" r="4.5" fill="#ffd23f" /><path d="M16 31 q5 -6 10 0 z" fill="#ff8a1e" />
      </g>
      <path d="M0 52 q8 -9 16 -3 t16 0 t16 0 t16 -2 v3 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 z" fill="#1c9ad6" />
      <path d="M4 50 q7 -7 13 -2 M36 50 q7 -5 13 -1" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Wave Riders (docs/WAVERIDERS-PLAN.md; id waveriders): 3D boat racing on a rolling sea: a Wave Cup of 20 races on eleven courses with a
 * boss in each cup, Quick race, Time trial and a dock (Wave Riders by Davi, MIT). The Super Boost, dolphin tow, gold stars and new boats
 * and outfits need a right answer; the `waveriders` server function makes and marks every question from the pupil's maths focus. On the
 * dashboard while `waveridersOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const waveriders: GameDefinition = {
  order: 782,
  on: waveridersOn,
  id: 'waveriders',
  name: 'Wave Riders',
  tagline: 'Race boats over huge waves, ramps and storms',
  colours: ['#4fc3ee', '#0b6fae'],
  Icon: WaveRidersIcon,
  Play: WaveRidersPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'race',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useWaveRidersClassSwitch, save: saveWaveRidersClassSwitch, about: WAVERIDERS_ABOUT },
    useSummary: useWaveRidersSummary,
    progressColumns: { note: 'races', useCells: useWaveRidersCells },
  },
};

export { waveridersOn } from './switch';

export default waveriders;
