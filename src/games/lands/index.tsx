import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { LANDS_ABOUT, saveLandsClassSwitch, useLandsCells, useLandsClassSwitch, useLandsSummary } from './teacher';
import { landsOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const LandsPlay = lazy(() => import('./LandsPlay').then((m) => ({ default: m.LandsPlay })));

/** Three cards in a fan, one for each of three lands, with a wizard's star. */
function LandsIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#3f2a86" />
      <g stroke="#fff" strokeWidth="2.500">
        <rect x="20" y="16" width="24" height="34" rx="4" fill="#58b947" transform="rotate(-22 32 52)" />
        <rect x="20" y="16" width="24" height="34" rx="4" fill="#3aa5e8" transform="rotate(22 32 52)" />
        <rect x="20" y="13" width="24" height="34" rx="4" fill="#f4753a" />
      </g>
      <path d="M32 20 l3.200 6.600 7.200 1 -5.200 5 1.200 7.200 -6.400 -3.400 -6.400 3.400 1.200 -7.200 -5.200 -5 7.200 -1 Z" fill="#ffe14d" />
      <circle cx="10" cy="12" r="1.800" fill="#fff" /><circle cx="54" cy="10" r="2.200" fill="#ffe14d" /><circle cx="56" cy="54" r="1.600" fill="#fff" />
    </svg>
  );
}

/**
 * Five Lands (docs/LANDS-PLAN.md; id lands): a card duel of lands, creatures and spells, live against a friend on their own device
 * or against 25 wizards (grown from Monks and Mages by Jimmy Li, MIT). Sparks that pay for cards come from the pupil's own
 * ladder questions, made and marked by the shared `duo` server function. On the dashboard while `landsOn()` is true and the
 * teacher has the game on for the pupil's class (it starts on).
 */
export const lands: GameDefinition = {
  order: 1080,
  on: landsOn,
  id: 'lands',
  name: 'Five Lands',
  tagline: 'Grow your magic, call up creatures and out-duel a friend or 25 silly wizards',
  colours: ['#6a48c8', '#2f1e6b'],
  Icon: LandsIcon,
  Play: LandsPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'board',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useLandsClassSwitch, save: saveLandsClassSwitch, about: LANDS_ABOUT },
    useSummary: useLandsSummary,
    progressColumns: { note: 'duels', useCells: useLandsCells },
  },
};

export { landsOn } from './switch';

export default lands;
