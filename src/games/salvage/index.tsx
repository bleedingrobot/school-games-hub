import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { SALVAGE_ABOUT, saveSalvageClassSwitch, useSalvageCells, useSalvageClassSwitch, useSalvageSummary } from './teacher';
import { salvageOn } from './switch';

// Loaded only when someone opens the game, so the dashboard (and the 3D engine) stays quick.
const SalvagePlay = lazy(() => import('./SalvagePlay').then((m) => ({ default: m.SalvagePlay })));

/** A little yellow submarine with a lit porthole on a deep blue tile. */
function SalvageIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#0a2a43" />
      <path d="M0 50 q8 -4 16 0 t16 0 t16 0 t16 0 v14 h-64 z" fill="#12507a" />
      <circle cx="12" cy="14" r="2.5" fill="#7fd3f0" opacity="0.6" />
      <circle cx="17" cy="8" r="1.6" fill="#7fd3f0" opacity="0.6" />
      <path d="M26 12 h10 v7 h-10 z" fill="#e0b21c" />
      <rect x="29" y="8" width="2.5" height="6" fill="#e0b21c" />
      <ellipse cx="34" cy="32" rx="22" ry="12" fill="#ffd23f" stroke="#7a5b00" strokeWidth="1.5" />
      <circle cx="40" cy="31" r="5" fill="#bfeaff" stroke="#7a5b00" strokeWidth="1.5" />
      <circle cx="29" cy="31" r="3" fill="#bfeaff" stroke="#7a5b00" strokeWidth="1.2" />
      <path d="M12 26 l-6 -3 v18 l6 -3 z" fill="#e0b21c" stroke="#7a5b00" strokeWidth="1.2" />
      <path d="M52 32 l9 -6 v2 l-6 4 l6 4 v2 z" fill="#ffe27a" opacity="0.55" />
    </svg>
  );
}

/**
 * Deep Salvage (docs/SALVAGE-PLAN.md; id salvage): steer a little yellow submarine along a reef and down a trench, find
 * wrecks with sonar, grab cargo, sell it at the ship and upgrade the sub (Deep Salvage by Brombach Technologies, MIT).
 * Upgrades, appraisals, the emergency winch and recharging need a right answer; the `salvage` server function makes and
 * marks every question from the pupil's maths focus. On the dashboard only while `salvageOn()` is true and the teacher has
 * the game on for the pupil's class.
 */
export const deepSalvage: GameDefinition = {
  order: 500,
  on: salvageOn,
  id: 'salvage',
  name: 'Deep Salvage',
  tagline: 'Dive for treasure in a little yellow submarine',
  colours: ['#ffd23f', '#0a2a43'],
  Icon: SalvageIcon,
  Play: SalvagePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useSalvageClassSwitch, save: saveSalvageClassSwitch, about: SALVAGE_ABOUT },
    useSummary: useSalvageSummary,
    progressColumns: { note: 'trips', useCells: useSalvageCells },
  },
};

export { salvageOn } from './switch';

export default deepSalvage;
