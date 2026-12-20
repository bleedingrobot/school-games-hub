import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { DEEPGLOW_ABOUT, saveDeepglowEnabled, useDeepglowCells, useDeepglowClassSwitch, useDeepglowSummary } from './teacher';
import { deepglowOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const DeepglowPlay = lazy(() => import('./DeepglowPlay').then((m) => ({ default: m.DeepglowPlay })));
const DeepglowTeacherSettings = lazy(() => import('./TeacherDeepglow').then((m) => ({ default: m.DeepglowTeacherSettings })));

/** A glowing cave doorway with a lantern and a little green glow-worm, on a deep blue tile. */
function DeepglowIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="dg-icon-cave" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a2f7a" />
          <stop offset="1" stopColor="#0d1638" />
        </linearGradient>
        <radialGradient id="dg-icon-glow" cx="0.5" cy="0.6" r="0.5">
          <stop offset="0" stopColor="#fff6b0" />
          <stop offset="0.5" stopColor="#ffc23a" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ffc23a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#dg-icon-cave)" />
      <circle cx="9" cy="12" r="1.6" fill="#7dffd8" />
      <circle cx="54" cy="9" r="1.3" fill="#7dffd8" />
      <circle cx="58" cy="26" r="1.1" fill="#b8a8ff" />
      <circle cx="6" cy="30" r="1.1" fill="#b8a8ff" />
      <path d="M14 58 V34 a18 18 0 0 1 36 0 V58 Z" fill="#14204f" stroke="#5a6ad8" strokeWidth="3" strokeLinejoin="round" />
      <path d="M22 58 L32 48 L42 58 Z" fill="#3ad6a8" opacity="0.5" />
      <circle cx="32" cy="38" r="16" fill="url(#dg-icon-glow)" />
      <rect x="27.5" y="30" width="9" height="13" rx="3" fill="#ffd23a" stroke="#7a4a00" strokeWidth="1.6" />
      <rect x="29.5" y="27" width="5" height="3" rx="1" fill="#7a4a00" />
      <path d="M14 58 h36" stroke="#5a6ad8" strokeWidth="3" strokeLinecap="round" />
      <circle cx="47" cy="50" r="5" fill="#7dffd8" stroke="#0e5a48" strokeWidth="1.4" />
      <circle cx="52" cy="53" r="3.6" fill="#5ef0c4" stroke="#0e5a48" strokeWidth="1.2" />
      <circle cx="45.4" cy="49" r="1.5" fill="#fff" />
      <circle cx="48.6" cy="49" r="1.5" fill="#fff" />
      <circle cx="45.6" cy="49.3" r="0.8" fill="#0d1638" />
      <circle cx="48.8" cy="49.3" r="0.8" fill="#0d1638" />
    </svg>
  );
}

/**
 * Deepglow (docs/DEEPGLOW-PLAN.md; id deepglow): a bright dungeon crawler seen from an angle over twelve floors in three caves,
 * with maths in treasure chests, rune doors, boss weak spots and the Smith's shop. The `deepglow` server function makes and
 * marks the maths and replays every run. On the dashboard only while `deepglowOn()` is true and the teacher has the game on for
 * the pupil's class.
 */
export const deepglow: GameDefinition = {
  order: 480,
  on: deepglowOn,
  id: 'deepglow',
  name: 'Deepglow',
  tagline: 'Light your lantern and explore the glowing caves below',
  colours: ['#2bb58c', '#2a2f7a'],
  Icon: DeepglowIcon,
  Play: DeepglowPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useDeepglowClassSwitch, save: saveDeepglowEnabled, about: DEEPGLOW_ABOUT },
    useSummary: useDeepglowSummary,
    progressColumns: { note: 'floors cleared', useCells: useDeepglowCells },
    Settings: DeepglowTeacherSettings,
  },
};

export default deepglow;
