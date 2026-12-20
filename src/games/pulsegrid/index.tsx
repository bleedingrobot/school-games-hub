import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { PULSEGRID_ABOUT, savePulseGridClassSwitch, usePulseGridCells, usePulseGridClassSwitch, usePulseGridSummary } from './teacher';
import { pulsegridOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const PulseGridPlay = lazy(() => import('./PulseGridPlay').then((m) => ({ default: m.PulseGridPlay })));

/** Four bright lanes on a sunny sky with notes sliding down to the line. */
function PulseGridIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="pg-icon-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7dd3fc" />
          <stop offset="1" stopColor="#fde68a" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#pg-icon-sky)" />
      <rect x="10" y="6" width="44" height="52" rx="6" fill="#ffffff" opacity="0.55" />
      <rect x="13" y="14" width="8" height="6" rx="3" fill="#0ea5e9" />
      <rect x="23" y="26" width="8" height="6" rx="3" fill="#8b5cf6" />
      <rect x="33" y="8" width="8" height="6" rx="3" fill="#ec4899" />
      <rect x="43" y="32" width="8" height="6" rx="3" fill="#f59e0b" />
      <rect x="10" y="44" width="44" height="3" rx="1.5" fill="#ffffff" />
      <rect x="13" y="42" width="8" height="7" rx="3" fill="none" stroke="#0ea5e9" strokeWidth="2" />
      <rect x="23" y="42" width="8" height="7" rx="3" fill="none" stroke="#8b5cf6" strokeWidth="2" />
      <rect x="33" y="42" width="8" height="7" rx="3" fill="none" stroke="#ec4899" strokeWidth="2" />
      <rect x="43" y="42" width="8" height="7" rx="3" fill="none" stroke="#f59e0b" strokeWidth="2" />
    </svg>
  );
}

/**
 * Pulse Grid (docs/PULSEGRID-PLAN.md; id pulsegrid): a bright four-lane rhythm game, with a two-lane Easy for Years 1 to 3
 * (CTBot000's MIT PULSEGRID, songs made in code). Keeping a song going when the life bar runs out, doubling the stars on the
 * results card and every Star Shop buy need a right answer; the `pulsegrid` server function makes and marks every question
 * from the pupil's maths focus. On the dashboard only while `pulsegridOn()` is true and the teacher has the game on for the
 * pupil's class.
 */
export const pulsegrid: GameDefinition = {
  order: 499,
  on: pulsegridOn,
  id: 'pulsegrid',
  name: 'Pulse Grid',
  tagline: 'Tap the lanes to the beat of the music',
  colours: ['#0ea5e9', '#ec4899'],
  Icon: PulseGridIcon,
  Play: PulseGridPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'puzzle',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: usePulseGridClassSwitch, save: savePulseGridClassSwitch, about: PULSEGRID_ABOUT },
    useSummary: usePulseGridSummary,
    progressColumns: { note: 'maths sets', useCells: usePulseGridCells },
  },
};

export { pulsegridOn } from './switch';

export default pulsegrid;
