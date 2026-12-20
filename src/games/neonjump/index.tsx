import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { NEONJUMP_ABOUT, saveNeonJumpEnabled, useNeonJumpCells, useNeonJumpClassSwitch, useNeonJumpSummary } from './teacher';
import { neonjumpOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const NeonJumpPlay = lazy(() => import('./NeonJumpPlay').then((m) => ({ default: m.NeonJumpPlay })));
const NeonJumpTeacherSettings = lazy(() => import('../../pages/TeacherNeonJump').then((m) => ({ default: m.NeonJumpTeacherSettings })));
const NeonJumpStudentPanel = lazy(() => import('../../pages/TeacherNeonJump').then((m) => ({ default: m.NeonJumpStudentPanel })));

/** A neon robot head: a cube with a glowing cyan visor and a magenta antenna. */
function NeonJumpIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#0b0620" />
      <path d="M6 52 H22 V44 H34" stroke="#3ef0ff" strokeWidth="1.5" fill="none" opacity="0.5" />
      <path d="M58 12 H46 V20" stroke="#ff3fd8" strokeWidth="1.5" fill="none" opacity="0.5" />
      <line x1="32" y1="17" x2="32" y2="9" stroke="#ff3fd8" strokeWidth="2.5" />
      <circle cx="32" cy="8" r="3.5" fill="#ff3fd8" />
      <rect x="14" y="17" width="36" height="30" rx="6" fill="#2a0a3a" stroke="#ff3fd8" strokeWidth="3" />
      <rect x="19" y="23" width="26" height="14" rx="4" fill="#063040" stroke="#3ef0ff" strokeWidth="2.5" />
      <rect x="24" y="27" width="5" height="6" rx="1.5" fill="#3ef0ff" />
      <rect x="35" y="27" width="5" height="6" rx="1.5" fill="#3ef0ff" />
      <rect x="10" y="26" width="4" height="10" rx="1.5" fill="#3ef0ff" />
      <rect x="50" y="26" width="4" height="10" rx="1.5" fill="#3ef0ff" />
      <rect x="24" y="41" width="16" height="2.5" rx="1" fill="#ff3fd8" opacity="0.8" />
    </svg>
  );
}

/**
 * Neon Jump (docs/NEONJUMP-PLAN.md; id neonjump): a neon side-scrolling platformer through ten circuit worlds with Bit Bot,
 * racing medal times, with maths at charging stations, answer doors and two bosses. The `neonjump` server function makes
 * and marks the maths and replays every run. On the dashboard only while `neonjumpOn()` is true and the teacher has the
 * game on for the pupil's class.
 */
export const neonJump: GameDefinition = {
  order: 400,
  on: neonjumpOn,
  id: 'neonjump',
  name: 'Neon Jump',
  tagline: 'Jump a neon robot through ten circuit worlds',
  colours: ['#ff3fd8', '#3ef0ff'],
  Icon: NeonJumpIcon,
  Play: NeonJumpPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'race',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useNeonJumpClassSwitch, save: saveNeonJumpEnabled, about: NEONJUMP_ABOUT },
    useSummary: useNeonJumpSummary,
    progressColumns: { note: 'levels finished', useCells: useNeonJumpCells },
    Settings: NeonJumpTeacherSettings,
    StudentPanel: NeonJumpStudentPanel,
    studentSummary: (student) => import('../../pages/TeacherNeonJump').then((m) => m.neonJumpStudentSummary(student)),
  },
};

export default neonJump;
