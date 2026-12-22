import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { POM_ABOUT, savePomClassSwitch, usePomCells, usePomClassSwitch, usePomSummary } from './teacher';
import { pomOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const PomPlay = lazy(() => import('./PomPlay').then((m) => ({ default: m.PomPlay })));

/** A fluffy orange Pom in a green ranger scarf, barking rings of sound. */
function PomIcon({ size = 64 }: { size?: number }) {
  const fluff = Array.from({ length: 11 }, (_, i) => [28 + 14.5 * Math.cos((i * Math.PI * 2) / 11), 32 + 14.5 * Math.sin((i * Math.PI * 2) / 11)]);
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#5cb85a" />
      <path d="M0 50 q32 -8 64 0 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 z" fill="#c79a5c" />
      <path d="M48 24 q6 8 0 16 M53 19 q9 13 0 26" stroke="#fff6da" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M16 22 l-1 -13 l11 7 z M40 22 l1 -13 l-11 7 z" fill="#d9772b" />
      {fluff.map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill="#f0903a" />)}
      <circle cx="28" cy="32" r="15" fill="#f59b45" />
      <ellipse cx="28" cy="38" rx="9" ry="7" fill="#ffe7c4" />
      <circle cx="22" cy="30" r="2.6" fill="#26293a" /><circle cx="34" cy="30" r="2.6" fill="#26293a" /><circle cx="22.9" cy="29" r="0.9" fill="#fff" /><circle cx="34.9" cy="29" r="0.9" fill="#fff" />
      <ellipse cx="28" cy="35" rx="2.6" ry="1.9" fill="#26293a" /><path d="M25 39 q3 5 6 0 z" fill="#e8506a" />
      <path d="M16 47 q12 7 24 0 l-1 5 q-11 5 -22 0 z" fill="#2f8f46" /><path d="M28 51 l5 8 l-9 0 z" fill="#3fa34d" />
    </svg>
  );
}

/**
 * Pom Patrol (docs/POM-PLAN.md; id pom): 3D tower defence with fluffy dogs: 20 patrols over five places with
 * a boss cat at the end of each, the Long Patrol, training, outfits and the Cat Book (from Pom Patrol: Jungle Defense by Mangodude1,
 * MIT). The Big Howl, bonus bones, saving the den, gold stars and outfits need a right answer; the `pom` server function makes and marks
 * every question from the pupil's maths
 * focus. On the dashboard while `pomOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const pom: GameDefinition = {
  order: 812,
  on: pomOn,
  id: 'pom',
  name: 'Pom Patrol',
  tagline: 'Fluffy dogs guard the den from cheeky cats',
  colours: ['#ffb35c', '#2f7a46'],
  Icon: PomIcon,
  Play: PomPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: usePomClassSwitch, save: savePomClassSwitch, about: POM_ABOUT },
    useSummary: usePomSummary,
    progressColumns: { note: 'patrols', useCells: usePomCells },
  },
};

export { pomOn } from './switch';

export default pom;
