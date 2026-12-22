import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { VOLLEY_ABOUT, saveVolleyClassSwitch, useVolleyCells, useVolleyClassSwitch, useVolleySummary } from './teacher';
import { volleyOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const VolleyPlay = lazy(() => import('./VolleyPlay').then((m) => ({ default: m.VolleyPlay })));

/** Two blobs, a net and a beach ball. */
function VolleyIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#4db4e8" />
      <path d="M0 48 H64 V50 a14 14 0 0 1 -14 14 H14 a14 14 0 0 1 -14 -14 Z" fill="#f8dca0" />
      <path d="M30.5 26 h3 v26 h-3 Z M27 24 h10 v4 h-10 Z" fill="#fff" />
      <path d="M5 45 C5 34 10 35 11 29 a6 6 0 0 1 12 0 C24 35 28 34 28 45 a11.5 8 0 0 1 -23 0 Z" fill="#f97b45" />
      <path d="M36 45 C36 34 40 35 41 29 a6 6 0 0 1 12 0 C54 35 59 34 59 45 a11.5 8 0 0 1 -23 0 Z" fill="#7ccb3f" />
      <g fill="#1e2833"><circle cx="17" cy="28" r="1.7" /><circle cx="21.5" cy="28" r="1.7" /><circle cx="43" cy="28" r="1.7" /><circle cx="47.5" cy="28" r="1.7" /></g>
      <circle cx="29" cy="12" r="8" fill="#fff" />
      <path d="M29 12 L29 4 A8 8 0 0 1 36 8 Z M29 12 L36.5 15 A8 8 0 0 1 29 20 Z" fill="#e5484d" />
      <path d="M29 12 L21.5 9.5 A8 8 0 0 0 23 17.5 Z" fill="#ffc93c" />
    </svg>
  );
}

/**
 * Blobby Beach Volley (docs/VOLLEY-PLAN.md; id volley): live beach volleyball for two pupils on two devices, or against the computer
 * (Blobby Beach Volley by CTBot000, MIT), on the shared match room (docs/game-guide/12-two-player-live.md).
 */
export const volley: GameDefinition = {
  order: 830,
  on: volleyOn,
  id: 'volley',
  name: 'Blobby Beach Volley',
  tagline: 'Bump, set and smash a beach ball against a friend, each on your own device',
  colours: ['#0b7fab', '#d9480f'],
  Icon: VolleyIcon,
  Play: VolleyPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useVolleyClassSwitch, save: saveVolleyClassSwitch, about: VOLLEY_ABOUT },
    useSummary: useVolleySummary,
    progressColumns: { note: 'matches', useCells: useVolleyCells },
  },
};

export { volleyOn } from './switch';

export default volley;
