import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { CITTY_ABOUT, saveCittyClassSwitch, useCittyCells, useCittyClassSwitch, useCittySummary } from './teacher';
import { cittyOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick (the 3D town comes with it).
const CittyPlay = lazy(() => import('./CittyPlay').then((m) => ({ default: m.CittyPlay })));

/** A ginger kitty's face under a crescent moon. */
function CittyIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#1b2340" />
      <path d="M46 10 a9 9 0 1 0 8 12 a7 7 0 1 1 -8 -12z" fill="#ffe7a3" />
      <path d="M16 50 L18 26 L26 34 L38 34 L46 26 L48 50 Z" fill="#f08a3c" />
      <circle cx="26" cy="42" r="2.6" fill="#1b2340" />
      <circle cx="38" cy="42" r="2.6" fill="#1b2340" />
      <path d="M30 46 l2 2 l2 -2" stroke="#1b2340" strokeWidth="1.6" fill="none" />
      <path d="M18 52 h28" stroke="#c0392b" strokeWidth="3" />
      <circle cx="32" cy="55" r="2.6" fill="#ffd34d" />
    </svg>
  );
}

/**
 * Citty (docs/CITTY-PLAN.md; id citty): a 3D kitty-in-the-city adventure (from Manuel Klimek's MIT Citty) where every
 * spell is a maths question. The `citty` server function makes and marks
 * every question from the pupil's maths focus. On the dashboard only while `cittyOn()` is true and the teacher has the game
 * on for the pupil's class.
 */
export const citty: GameDefinition = {
  order: 475,
  on: cittyOn,
  id: 'citty',
  name: 'Citty',
  tagline: 'Cast maths spells as a kitty in a spooky town',
  colours: ['#3b3f8f', '#141a36'],
  Icon: CittyIcon,
  Play: CittyPlay,
  ranked: false,
  noBots: true,
  group: 'complex-maths',
  kind: 'action',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useCittyClassSwitch, save: saveCittyClassSwitch, about: CITTY_ABOUT },
    useSummary: useCittySummary,
    progressColumns: { note: 'adventures', useCells: useCittyCells },
  },
};

export { cittyOn } from './switch';

export default citty;
