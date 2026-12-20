import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { HEARTHLIGHT_ABOUT, saveHearthlightClassSwitch, useHearthlightCells, useHearthlightClassSwitch, useHearthlightSummary } from './teacher';
import { hearthlightOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const HearthlightPlay = lazy(() => import('./HearthlightPlay').then((m) => ({ default: m.HearthlightPlay })));

/** A pixel lantern glowing by a little cottage at dusk. */
function HearthlightIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      <rect width="16" height="16" fill="#2c2238" />
      <rect y="12" width="16" height="4" fill="#4f7a3a" />
      <path d="M2 8h6v4H2z" fill="#c98b5a" />
      <path d="M1 8l4-3 4 3z" fill="#a8483a" />
      <rect x="4" y="10" width="2" height="2" fill="#3b2a2e" />
      <rect x="11" y="3" width="2" height="1" fill="#90734f" />
      <path d="M10 4h4v1h1v4h-1v1h-4V9H9V5h1z" fill="#f6c65b" />
      <path d="M11 5h2v3h-2z" fill="#fff3c4" />
      <rect x="11" y="10" width="2" height="2" fill="#90734f" />
    </svg>
  );
}

/**
 * Hearthlight solo (docs/HEARTHLIGHT-PLAN.md; id hearthlight): the open-source Hearthlight's cozy life-and-adventure story
 * (MIT), played on your own, with maths at its shop, chests, town projects and mornings. The `hearthlight` server function
 * makes and marks every question from the pupil's maths focus. Class Live has its own Hearthlight (activity `hearth`).
 */
export const hearthlight: GameDefinition = {
  order: 492,
  on: hearthlightOn,
  id: 'hearthlight',
  name: 'Hearthlight',
  tagline: 'Farm, explore and pay your way with maths',
  colours: ['#f6c65b', '#2c2238'],
  Icon: HearthlightIcon,
  Play: HearthlightPlay,
  ranked: false,
  noBots: true,
  group: 'complex-maths',
  kind: 'build',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useHearthlightClassSwitch, save: saveHearthlightClassSwitch, about: HEARTHLIGHT_ABOUT },
    useSummary: useHearthlightSummary,
    progressColumns: { note: 'lanterns', useCells: useHearthlightCells },
  },
};

export { hearthlightOn } from './switch';

export default hearthlight;
