import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { TORNADO_ABOUT, saveTornadoClassSwitch, useTornadoCells, useTornadoClassSwitch, useTornadoSummary } from './teacher';
import { tornadoOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const TornadoPlay = lazy(() => import('./TornadoPlay').then((m) => ({ default: m.TornadoPlay })));

/** An amber and white twister lifting a little barn roof. */
function TornadoIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#0f2a2e" />
      <path d="M0 52 q32 -6 64 0 v-2 14 H0 z" fill="#2f6b4f" />
      <g stroke="#ffffff" strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M11 13 h40" />
        <path d="M17 21 h32" />
        <path d="M21 29 h23" />
        <path d="M27 37 h15" />
        <path d="M29 45 h9" />
        <path d="M31 53 h4" />
      </g>
      <path d="M46 36 l7 -6 l7 6 z" fill="#ffc857" />
      <rect x="7" y="38" width="8" height="8" rx="1" fill="#ffc857" transform="rotate(-18 11 42)" />
    </svg>
  );
}

/**
 * Tornado Simulator (id tornado): you are the twister in a toy model county: a Storm Season of 24 storms in six places, the
 * Big Storm, a Sandbox and the Storm Lab (Tornado Simulator: Storm County by oryn-dev, MIT). Mega Twister, Second wind, gold
 * stars and new twister looks need a right answer; the `tornado` server function makes and marks every question from the
 * pupil's maths focus. On the dashboard while `tornadoOn()` is true and the teacher has the game on for the pupil's class (it
 * starts on).
 */
export const tornado: GameDefinition = {
  order: 795,
  on: tornadoOn,
  id: 'tornado',
  name: 'Tornado Simulator',
  tagline: 'Be the twister and grow from a rope to a giant',
  colours: ['#ffc857', '#0f2a2e'],
  Icon: TornadoIcon,
  Play: TornadoPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useTornadoClassSwitch, save: saveTornadoClassSwitch, about: TORNADO_ABOUT },
    useSummary: useTornadoSummary,
    progressColumns: { note: 'storms', useCells: useTornadoCells },
  },
};

export { tornadoOn } from './switch';

export default tornado;
