import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { kumaOn } from './switch';
import { KUMA_ABOUT, saveKumaClassSwitch, useKumaCells, useKumaClassSwitch, useKumaSummary } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick.
const KumaPlay = lazy(() => import('./KumaPlay').then((m) => ({ default: m.KumaPlay })));

/** A small tiger riding on a big bear's head. */
function KumaIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#7cc8f5" />
      <path d="M0 54 Q32 44 64 54 V50 a14 14 0 0 1 -14 14 H14 a14 14 0 0 1 -14 -14 z" fill="#6cbb45" />
      <circle cx="16" cy="33" r="6" fill="#8a5a35" />
      <circle cx="48" cy="33" r="6" fill="#8a5a35" />
      <ellipse cx="32" cy="45" rx="21" ry="17" fill="#8a5a35" />
      <ellipse cx="32" cy="52" rx="10" ry="7.5" fill="#e8c49a" />
      <ellipse cx="32" cy="48.5" rx="3.6" ry="2.6" fill="#3a2416" />
      <circle cx="23" cy="43" r="3" fill="#3a2416" />
      <circle cx="41" cy="43" r="3" fill="#3a2416" />
      <path d="M20 14 l1 -10 8 6 z M44 14 l-1 -10 -8 6 z" fill="#f7922e" />
      <ellipse cx="32" cy="18" rx="14" ry="11.5" fill="#f7922e" />
      <path d="M27 7.5 h3 l-1 5 z M34 7.5 h3 l-2 5 z M18 17 l6 1.5 -6 2 z M46 17 l-6 1.5 6 2 z" fill="#7a3b12" />
      <ellipse cx="32" cy="23" rx="6.5" ry="4.6" fill="#fff1dc" />
      <ellipse cx="32" cy="20.6" rx="2.2" ry="1.6" fill="#40210c" />
      <circle cx="26.5" cy="17" r="2.1" fill="#40210c" />
      <circle cx="37.5" cy="17" r="2.1" fill="#40210c" />
    </svg>
  );
}

/**
 * Kuma & Tora (docs/KUMA-PLAN.md; id kuma): a big bear and a small tiger walk home through 30 teamwork levels and the endless
 * Lantern Trek, live for two pupils on two devices or with the computer (after two-paws by ChoiKanghee, MIT). Two ladder
 * questions each at the campfires. On the shared two-player rooms (docs/game-guide/12-two-player-live.md).
 */
export const kuma: GameDefinition = {
  order: 1070,
  on: kumaOn,
  id: 'kuma',
  name: 'Kuma & Tora',
  tagline: 'A big bear and a small tiger: help each other all the way home',
  colours: ['#c9542c', '#2f78e0'],
  Icon: KumaIcon,
  Play: KumaPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useKumaClassSwitch, save: saveKumaClassSwitch, about: KUMA_ABOUT },
    useSummary: useKumaSummary,
    progressColumns: { note: 'levels', useCells: useKumaCells },
  },
};

export default kuma;
