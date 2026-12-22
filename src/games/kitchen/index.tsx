import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { kitchenOn } from './switch';
import { KITCHEN_ABOUT, saveKitchenClassSwitch, useKitchenCells, useKitchenClassSwitch, useKitchenSummary } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick.
const KitchenPlay = lazy(() => import('./KitchenPlay').then((m) => ({ default: m.KitchenPlay })));

/** A salt shaker and a pepper shaker with a serving bell between them. */
function KitchenIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#2f8f7b" />
      <path d="M0 48 h64 v2 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 z" fill="#f3d9ad" />
      {[{ x: 5, body: '#f4fbff', cap: '#58b8e8' }, { x: 37, body: '#c8323c', cap: '#5a1620' }].map((s) => (
        <g key={s.x} transform={`translate(${s.x} 14)`}>
          <path d="M3 14 h16 l3 22 a4 4 0 0 1 -4 4 h-14 a4 4 0 0 1 -4 -4 z" fill={s.body} />
          <path d="M3 14 a8 9 0 0 1 16 0 z" fill={s.cap} />
          <circle cx="7.5" cy="24" r="2" fill="#241a2e" />
          <circle cx="14.5" cy="24" r="2" fill="#241a2e" />
          <path d="M7 29 q4 5 8 0" stroke="#241a2e" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </g>
      ))}
      <path d="M23 50 a9 9 0 0 1 18 0 z" fill="#ffc933" />
      <rect x="21" y="50" width="22" height="4" rx="2" fill="#8a6a1c" />
      <circle cx="32" cy="40" r="2.2" fill="#8a6a1c" />
    </svg>
  );
}

/**
 * Kitchen Sync (docs/KITCHEN-PLAN.md; id kitchen): two chefs cook orders together in 30 kitchens and Dinner Rush, live for two
 * pupils on two devices or with a computer chef (rebuilt from Kitchen Sync by tylerbond13, MIT). Two ladder questions each at
 * the start and halfway. On the shared two-player rooms (docs/game-guide/12-two-player-live.md).
 */
export const kitchen: GameDefinition = {
  order: 1015,
  on: kitchenOn,
  id: 'kitchen',
  name: 'Kitchen Sync',
  tagline: 'Two chefs, one busy kitchen: chop, cook and serve together',
  colours: ['#1d7a66', '#c4483a'],
  Icon: KitchenIcon,
  Play: KitchenPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useKitchenClassSwitch, save: saveKitchenClassSwitch, about: KITCHEN_ABOUT },
    useSummary: useKitchenSummary,
    progressColumns: { note: 'kitchens', useCells: useKitchenCells },
  },
};

export default kitchen;
