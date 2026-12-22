import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { PELICO_ABOUT, savePelicoClassSwitch, usePelicoCells, usePelicoClassSwitch, usePelicoSummary } from './teacher';
import { pelicoOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const PelicoPlay = lazy(() => import('./PelicoPlay').then((m) => ({ default: m.PelicoPlay })));

/** A pelican's head in a blue helmet over an orange bike wheel. */
function PelicoIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#38b6e8" />
      <path d="M0 50 Q16 42 32 49 T64 47 V50 A14 14 0 0 1 50 64 H14 A14 14 0 0 1 0 50 Z" fill="#52d669" />
      <circle cx="18" cy="45" r="11" fill="#17202e" />
      <circle cx="18" cy="45" r="6.5" fill="none" stroke="#e8eef7" strokeWidth="2.5" />
      <path d="M18 45 L30 34 L44 44" stroke="#ff8a2b" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M27 36 Q18 30 25 21" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M30 21 Q43 38 60 20 Z" fill="#ff922b" />
      <path d="M29 15 L60 17 Q62 20 59 21 L29 22 Z" fill="#ffc53d" />
      <circle cx="26" cy="17" r="9" fill="#fff" />
      <path d="M16 18 A10 10 0 0 1 36 14 L35 17 Z" fill="#1e90ff" />
      <circle cx="30" cy="18.5" r="2" fill="#17202e" />
    </svg>
  );
}

/**
 * Pelico Mania (docs/PELICO-PLAN.md; id pelico): a springy trials bike ridden by a pelican, 56 stages in six worlds, and the
 * endless Fish Rush (Pelico Mania by Bukati, MIT). Super wings, more helmets, gold stars and new bikes need a right answer;
 * the `pelico` server function makes and marks every question from the pupil's maths focus. On the dashboard while
 * `pelicoOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const pelico: GameDefinition = {
  order: 672,
  on: pelicoOn,
  id: 'pelico',
  name: 'Pelico Mania',
  tagline: 'Flip a bouncy bike and catch golden fish',
  colours: ['#38b6e8', '#ff8a2b'],
  Icon: PelicoIcon,
  Play: PelicoPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: usePelicoClassSwitch, save: savePelicoClassSwitch, about: PELICO_ABOUT },
    useSummary: usePelicoSummary,
    progressColumns: { note: 'goes', useCells: usePelicoCells },
  },
};

export { pelicoOn } from './switch';

export default pelico;
