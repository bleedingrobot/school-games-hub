import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { THRILL_ABOUT, saveThrillEnabled, useThrillCells, useThrillClassSwitch, useThrillSummary } from './teacher';
import { thrillOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick. The park itself runs in a frame (public/thrill/).
const ThrillPlay = lazy(() => import('./ThrillPlay').then((m) => ({ default: m.ThrillPlay })));
const ThrillTeacherSettings = lazy(() => import('./TeacherThrill').then((m) => ({ default: m.ThrillTeacherSettings })));

/** A roller coaster loop and a ferris wheel against a sunny sky. */
function ThrillIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#7cc8f0" />
      <circle cx="46" cy="24" r="13" fill="none" stroke="#1d2433" strokeWidth="2" />
      <circle cx="46" cy="24" r="2.5" fill="#1d2433" />
      <path d="M46 24 L46 11 M46 24 L57 30 M46 24 L35 30 M46 24 L38 14 M46 24 L54 14" stroke="#1d2433" strokeWidth="1.5" />
      <path d="M40 50 L46 24 L52 50" fill="none" stroke="#1d2433" strokeWidth="2" />
      <rect x="0" y="50" width="64" height="14" fill="#5cb85c" />
      <path d="M2 50 C10 50 10 24 22 24 C34 24 30 44 22 44 C14 44 16 30 30 30 C40 30 38 50 50 50" fill="none" stroke="#e8392b" strokeWidth="4" strokeLinecap="round" />
      <rect x="18" y="19" width="9" height="6" rx="2" fill="#ffcc1f" stroke="#1d2433" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Thrill Park (docs/THRILL-PLAN.md; id thrill): a theme park builder made from the open-source OpenCoaster
 * (vendor/opencoaster, MIT). Rides cost park money; park grants of maths questions from the pupil's ladder give more. The
 * `thrill` server function makes and marks the maths and keeps each pupil's park.
 */
export const thrill: GameDefinition = {
  order: 505,
  on: thrillOn,
  id: 'thrill',
  name: 'Thrill Park',
  tagline: 'Build roller coasters and run your own theme park',
  colours: ['#e8392b', '#3b6fc4'],
  Icon: ThrillIcon,
  Play: ThrillPlay,
  ranked: false,
  noBots: true,
  group: 'complex-maths',
  kind: 'build',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useThrillClassSwitch, save: saveThrillEnabled, about: THRILL_ABOUT },
    useSummary: useThrillSummary,
    progressColumns: { note: 'park grants', useCells: useThrillCells },
    Settings: ThrillTeacherSettings,
  },
};

export default thrill;
