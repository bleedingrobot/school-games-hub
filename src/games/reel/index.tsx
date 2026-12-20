import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { REEL_ABOUT, saveReelEnabled, useReelCells, useReelClassSwitch, useReelSummary } from './teacher';
import { reelOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const ReelPlay = lazy(() => import('./ReelPlay').then((m) => ({ default: m.ReelPlay })));
const ReelTeacherSettings = lazy(() => import('./TeacherReel').then((m) => ({ default: m.ReelTeacherSettings })));

/** A red-and-white float bobbing on a turquoise bay, with a little fish leaping behind it. */
function ReelIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="rb-icon-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6fe0e8" />
          <stop offset="1" stopColor="#1590c0" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#rb-icon-sea)" />
      <path d="M0 42 C10 38 14 46 24 42 S40 38 48 42 S58 46 64 42 V64 H0 Z" fill="#0f78a8" opacity="0.7" />
      <path d="M0 50 C10 46 14 54 24 50 S40 46 48 50 S58 54 64 50 V64 H0 Z" fill="#0b5f8c" opacity="0.8" />
      <path d="M8 22 C14 12 28 12 36 20 C32 24 30 28 26 30 C20 30 12 28 8 22 Z" fill="#ff9a2e" stroke="#a85a0a" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M36 20 L46 14 L44 26 Z" fill="#ff9a2e" stroke="#a85a0a" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="16" cy="19" r="2" fill="#fff" />
      <circle cx="16.5" cy="19" r="1" fill="#10202c" />
      <ellipse cx="44" cy="40" rx="7" ry="9" fill="#ffffff" stroke="#3a2a2a" strokeWidth="1.5" />
      <path d="M37.2 36.4 C38 28 50 28 50.8 36.4 Z" fill="#ee2f2f" />
      <rect x="43" y="26" width="2" height="6" rx="1" fill="#ffd23a" />
    </svg>
  );
}

/**
 * Reel Bay (docs/REEL-PLAN.md; id reel): a bright fishing game around a New Zealand bay with a line-tension fight, maths at every
 * bite and tackle shed purchase, and a fish log of 22 catches. The `reel` server function makes and marks the maths and replays every
 * fight. On the dashboard only while `reelOn()` is true and the teacher has the game on for the pupil's class.
 */
export const reel: GameDefinition = {
  order: 430,
  on: reelOn,
  id: 'reel',
  name: 'Reel Bay',
  tagline: 'Cast, hook a fish and reel it in around a New Zealand bay',
  colours: ['#0f8fb8', '#e8574a'],
  Icon: ReelIcon,
  Play: ReelPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'puzzle',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useReelClassSwitch, save: saveReelEnabled, about: REEL_ABOUT },
    useSummary: useReelSummary,
    progressColumns: { note: 'kinds of fish', useCells: useReelCells },
    Settings: ReelTeacherSettings,
  },
};

export default reel;
