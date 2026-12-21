import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { saveMonstersEnabled } from '../../data/monsters';
import { MONSTERS_ABOUT, useMonstersClassSwitch, useMonstersSummary } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick.
const MonstersPlay = lazy(() => import('./MonstersPlay').then((m) => ({ default: m.MonstersPlay })));
const MonstersTeacherSettings = lazy(() => import('../../pages/TeacherMonsters').then((m) => ({ default: m.MonstersTeacherSettings })));
const MonstersStudentPanel = lazy(() => import('../../pages/TeacherMonsters').then((m) => ({ default: m.MonstersStudentPanel })));

function MonstersIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M8 52 Q32 40 56 52 V58 H8 Z" fill="currentColor" opacity="0.55" />
      <ellipse cx="32" cy="32" rx="19" ry="17" fill="currentColor" />
      <path d="M17 19 L21 6 L28 16 M47 19 L43 6 L36 16" fill="currentColor" />
      <circle cx="25" cy="30" r="5" fill="#fff" />
      <circle cx="39" cy="30" r="5" fill="#fff" />
      <circle cx="26" cy="31" r="2.4" fill="#0f172a" />
      <circle cx="40" cy="31" r="2.4" fill="#0f172a" />
      <path d="M25 41 Q32 47 39 41" fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Maths Monsters (docs/MONSTER-PLAN.md). Walk around, battle and catch monsters; each battle opens
 * with one "Power up!" maths question and every catch is one. Never ranked. Hidden from the dashboard until a teacher switches it on.
 */
export const monsters: GameDefinition = {
  order: 70,
  id: 'monsters',
  name: 'Maths Monsters',
  tagline: 'Walk, battle and catch monsters with maths!',
  colours: ['#166534', '#0e7490'],
  Icon: MonstersIcon,
  Play: MonstersPlay,
  ranked: false,
  noBots: true,
  group: 'complex-maths',
  kind: 'action',
  teacherSwitch: true,
  // The teacher's Games table: the on/off switch in the row, how many topics are on as its summary, and the topics and the
  // class report in its Settings.
  teacher: {
    switch: { useValue: useMonstersClassSwitch, save: (on, classId) => saveMonstersEnabled(on, classId), about: MONSTERS_ABOUT },
    useSummary: useMonstersSummary,
    Settings: MonstersTeacherSettings,
    StudentPanel: MonstersStudentPanel,
    studentSummary: (student) => import('../../pages/TeacherMonsters').then((m) => m.monstersStudentSummary(student)),
    hardest: (classId) => import('../../pages/TeacherMonsters').then((m) => m.monstersHardest(classId)),
    alerts: (classId) => import('../../pages/TeacherMonsters').then((m) => m.monstersAlerts(classId)),
  },
};

export default monsters;
