import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { LINES_ABOUT, saveLinesClassSwitch, useLinesCells, useLinesClassSwitch, useLinesSummary } from './teacher';
import { linesOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const LinesPlay = lazy(() => import('./LinesPlay').then((m) => ({ default: m.LinesPlay })));

/** A little red steam train on a curving track across green hills. */
function LinesIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#9fd3e8" />
      <path d="M0 40 C14 30 26 34 38 30 C48 27 56 30 64 28 V64 H0 Z" fill="#7cb86a" />
      <path d="M0 50 C16 44 30 48 64 40 V64 H0 Z" fill="#5f9e55" />
      <path d="M2 58 C20 50 40 54 62 44" stroke="#6b4a33" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M2 58 C20 50 40 54 62 44" stroke="#c9b28f" strokeWidth="1.5" fill="none" strokeDasharray="2 3" />
      <rect x="18" y="30" width="22" height="14" rx="3" fill="#d6473d" stroke="#5a2a22" strokeWidth="1.5" />
      <rect x="34" y="22" width="10" height="22" rx="2" fill="#b8352d" stroke="#5a2a22" strokeWidth="1.5" />
      <rect x="36.5" y="25" width="5" height="5" rx="1" fill="#fff4c9" />
      <rect x="21" y="24" width="5" height="7" fill="#3b3b40" />
      <circle cx="23.5" cy="17" r="4" fill="#ffffff" opacity="0.9" />
      <circle cx="29" cy="11" r="3" fill="#ffffff" opacity="0.7" />
      <circle cx="23" cy="46" r="4" fill="#2f2f35" />
      <circle cx="33" cy="46" r="4" fill="#2f2f35" />
      <circle cx="41" cy="46" r="3" fill="#2f2f35" />
    </svg>
  );
}

/**
 * Little Lines (docs/LINES-PLAN.md; id lines): a cosy 3D railway builder (Daniel Raphael's MIT Little Lines): lay track
 * across hills and rivers, build stations, and the hamlets you join grow into towns. A railway grant, doubling a
 * milestone's grant and cutting the ribbon on the first of each new kind of building need a right answer; the `lines`
 * server function makes and marks every question from the pupil's maths focus. On the dashboard only while `linesOn()` is
 * true and the teacher has the game on for the pupil's class.
 */
export const lines: GameDefinition = {
  order: 545,
  on: linesOn,
  id: 'lines',
  name: 'Little Lines',
  tagline: 'Build a railway and watch the towns grow',
  colours: ['#d6473d', '#7cb86a'],
  Icon: LinesIcon,
  Play: LinesPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'build',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useLinesClassSwitch, save: saveLinesClassSwitch, about: LINES_ABOUT },
    useSummary: useLinesSummary,
    progressColumns: { note: 'maths sets', useCells: useLinesCells },
  },
};

export { linesOn } from './switch';

export default lines;
