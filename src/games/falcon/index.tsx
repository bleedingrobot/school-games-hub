import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { FALCON_ABOUT, saveFalconEnabled, useFalconCells, useFalconClassSwitch, useFalconSummary } from './teacher';
import { falconOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const FalconPlay = lazy(() => import('./FalconPlay').then((m) => ({ default: m.FalconPlay })));
const FalconTeacherSettings = lazy(() => import('./TeacherFalcon').then((m) => ({ default: m.FalconTeacherSettings })));

/** A little orange falcon plane swooping over a sea-blue tile, seen from above. */
function FalconIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="ff-icon-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4fd0e8" />
          <stop offset="1" stopColor="#1f7fc0" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#ff-icon-sea)" />
      <ellipse cx="14" cy="50" rx="11" ry="7" fill="#f6e4a4" />
      <ellipse cx="14" cy="49" rx="8" ry="5" fill="#7fcf55" />
      <ellipse cx="52" cy="14" rx="9" ry="6" fill="#f6e4a4" />
      <ellipse cx="52" cy="13" rx="6" ry="4" fill="#7fcf55" />
      <path d="M32 40 L10 46 L22 34 Z" fill="#ff8f24" stroke="#b8520a" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M32 40 L54 46 L42 34 Z" fill="#ff8f24" stroke="#b8520a" strokeWidth="1.5" strokeLinejoin="round" />
      <ellipse cx="32" cy="32" rx="7" ry="17" fill="#ff9a2e" stroke="#b8520a" strokeWidth="2" />
      <ellipse cx="32" cy="35" rx="2.6" ry="9" fill="#fff1d0" />
      <circle cx="32" cy="19" r="6" fill="#ff9a2e" stroke="#b8520a" strokeWidth="2" />
      <path d="M29.6 14 L32 8 L34.4 14 Z" fill="#ffd23a" stroke="#b8520a" strokeWidth="1.2" strokeLinejoin="round" />
      <circle cx="29.6" cy="19" r="1.8" fill="#fff" />
      <circle cx="34.4" cy="19" r="1.8" fill="#fff" />
      <circle cx="29.6" cy="18.4" r="0.9" fill="#1a1030" />
      <circle cx="34.4" cy="18.4" r="0.9" fill="#1a1030" />
      <circle cx="46" cy="24" r="3.2" fill="#a56be8" stroke="#2a1550" strokeWidth="1.2" />
      <rect x="44.2" y="23.4" width="3.6" height="1.6" rx="0.8" fill="#a8e6ff" />
    </svg>
  );
}

/**
 * Falcon Flight (docs/FALCON-PLAN.md; id falcon): a top-down plane shooter over twelve waves in three sectors, with maths in
 * supply crates and the Hangar shop. The `falcon` server function makes and marks the maths and replays every flight. On the
 * dashboard only while `falconOn()` is true and the teacher has the game on for the pupil's class.
 */
export const falcon: GameDefinition = {
  order: 420,
  on: falconOn,
  id: 'falcon',
  name: 'Falcon Flight',
  tagline: 'Fly a falcon plane over the islands and beat the Scrap Swarm',
  colours: ['#d9680c', '#1f6fb0'],
  Icon: FalconIcon,
  Play: FalconPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'race',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useFalconClassSwitch, save: saveFalconEnabled, about: FALCON_ABOUT },
    useSummary: useFalconSummary,
    progressColumns: { note: 'waves cleared', useCells: useFalconCells },
    Settings: FalconTeacherSettings,
  },
};

export default falcon;
