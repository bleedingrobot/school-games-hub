import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { HOCKEY_ABOUT, saveHockeyClassSwitch, useHockeyCells, useHockeyClassSwitch, useHockeySummary } from './teacher';
import { hockeyOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const HockeyPlay = lazy(() => import('./HockeyPlay').then((m) => ({ default: m.HockeyPlay })));

/** An air hockey table from above: two mallets, a puck and the centre line. */
function HockeyIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#1b1410" />
      <rect x="6" y="12" width="52" height="40" rx="6" fill="#0b2a3a" stroke="#c9a227" strokeWidth="2.5" />
      <line x1="32" y1="13" x2="32" y2="51" stroke="#c9a227" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="7" fill="none" stroke="#c9a227" strokeWidth="1.5" />
      <rect x="4" y="25" width="4" height="14" rx="1.5" fill="#c9a227" />
      <rect x="56" y="25" width="4" height="14" rx="1.5" fill="#c9a227" />
      <circle cx="18" cy="36" r="7" fill="#ff3b5c" stroke="#fff" strokeWidth="1.5" />
      <circle cx="18" cy="36" r="2.5" fill="#ffd1da" />
      <circle cx="46" cy="26" r="7" fill="#1fa2ff" stroke="#fff" strokeWidth="1.5" />
      <circle cx="46" cy="26" r="2.5" fill="#cdeaff" />
      <circle cx="31" cy="30" r="4" fill="#f5f5f5" />
    </svg>
  );
}

/**
 * Atelier Air Hockey (docs/HOCKEY-PLAN.md; id hockey): air hockey (Hans Sai's MIT Atelier Air Hockey, online play taken
 * out) against three computer rivals or two players on one screen, on ten themed tables. Blocking a computer goal,
 * confirming a two-player goal, a head start, opening a locked table and a new mallet colour need a right answer; the
 * `hockey` server function makes and marks every question from the pupil's maths focus. On the dashboard only while
 * `hockeyOn()` is true and the teacher has the game on for the pupil's class.
 */
export const hockey: GameDefinition = {
  order: 512,
  on: hockeyOn,
  id: 'hockey',
  name: 'Atelier Air Hockey',
  tagline: 'Air hockey on ten fancy tables',
  colours: ['#c9a227', '#0b2a3a'],
  Icon: HockeyIcon,
  Play: HockeyPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'puzzle',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useHockeyClassSwitch, save: saveHockeyClassSwitch, about: HOCKEY_ABOUT },
    useSummary: useHockeySummary,
    progressColumns: { note: 'maths sets', useCells: useHockeyCells },
  },
};

export { hockeyOn } from './switch';

export default hockey;
