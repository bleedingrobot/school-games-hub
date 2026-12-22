import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { VALOR_ABOUT, saveValorClassSwitch, useValorCells, useValorClassSwitch, useValorSummary } from './teacher';
import { valorOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const ValorPlay = lazy(() => import('./ValorPlay').then((m) => ({ default: m.ValorPlay })));

/** A round golden shield with a white star, in front of a cute red dragon head. */
function ValorIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#4a3699" />
      <path d="M16 20 L10 5 L27 13 Z M48 20 L54 5 L37 13 Z" fill="#ffd9a0" />
      <ellipse cx="32" cy="27" rx="23" ry="19" fill="#e8483f" />
      <circle cx="23" cy="21" r="5.5" fill="#fff" /><circle cx="41" cy="21" r="5.5" fill="#fff" />
      <circle cx="24" cy="22" r="2.8" fill="#132a3a" /><circle cx="40" cy="22" r="2.8" fill="#132a3a" />
      <circle cx="32" cy="43" r="17" fill="#ffc83d" stroke="#b9780a" strokeWidth="3" />
      <path d="M32 32 l3.2 7 7.6 .8 -5.7 5.1 1.6 7.500 -6.7 -3.900 -6.7 3.900 1.6 -7.500 -5.7 -5.100 7.6 -.8 z" fill="#fff" />
    </svg>
  );
}

/**
 * Valor Party: Boss Rush (docs/VALOR-PLAN.md; id valor): five 3D heroes against 21 giant bosses in seven lands, with Hard battles and an
 * endless Boss Rush (Kenny Tu's game, MIT). Full power, team heals, getting back up, new heroes and golden chests need a right answer; the
 * `valor` server function makes and marks every question from the pupil's maths focus. On the dashboard while `valorOn()` is true and the
 * teacher has the game on for the pupil's class (it starts on).
 */
export const valor: GameDefinition = {
  order: 802,
  on: valorOn,
  id: 'valor',
  name: 'Valor Party',
  tagline: 'Lead five heroes against 21 giant bosses',
  colours: ['#7b4fd6', '#2b2470'],
  Icon: ValorIcon,
  Play: ValorPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useValorClassSwitch, save: saveValorClassSwitch, about: VALOR_ABOUT },
    useSummary: useValorSummary,
    progressColumns: { note: 'battles', useCells: useValorCells },
  },
};

export { valorOn } from './switch';

export default valor;
