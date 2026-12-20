import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { QUIMBLE_ABOUT, saveQuimbleClassSwitch, useQuimbleCells, useQuimbleClassSwitch, useQuimbleSummary } from './teacher';
import { quimbleOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const QuimblePlay = lazy(() => import('./QuimblePlay').then((m) => ({ default: m.QuimblePlay })));

/** A wobbly tower of hats (top hat, bowler, fez, crown) on a ballroom floor. */
function QuimbleIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#2a1436" />
      <rect x="0" y="50" width="64" height="14" fill="#7a2e3a" />
      <circle cx="32" cy="9" r="4" fill="#f2b632" />
      <path d="M24 16 h16 l-2 -4 h-12 z" fill="#f2b632" />
      <rect x="25" y="17" width="14" height="9" fill="#c0392b" transform="rotate(-6 32 22)" />
      <rect x="21" y="27" width="22" height="3" fill="#8a5a2b" />
      <rect x="25" y="23" width="14" height="5" rx="5" fill="#b07a40" />
      <rect x="26" y="31" width="13" height="10" fill="#39405c" transform="rotate(4 32 36)" />
      <rect x="21" y="40" width="22" height="3" fill="#39405c" />
      <rect x="26" y="38" width="12" height="2" fill="#c0392b" />
      <circle cx="32" cy="47" r="4" fill="#f1c7a4" />
      <rect x="27" y="50" width="10" height="8" fill="#e5484d" />
    </svg>
  );
}

/**
 * Quimbleshaw (docs/QUIMBLE-PLAN.md; id quimble): hat-stacking party platformer against three labelled
 * bots (Marcus Quinn's MIT Quimbleshaw). A lucky start, keeping your feathers, a bonus feather and wearing a new outfit
 * need a right answer; the `quimble` server function makes and marks every question from the
 * pupil's maths focus. On the dashboard only while `quimbleOn()` is true and the teacher has the game on for the pupil's
 * class.
 */
export const quimble: GameDefinition = {
  order: 530,
  on: quimbleOn,
  id: 'quimble',
  name: 'Quimbleshaw',
  tagline: 'Stack the most hats before the bell',
  colours: ['#f2b632', '#2a1436'],
  Icon: QuimbleIcon,
  Play: QuimblePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  inDevelopment: true,
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useQuimbleClassSwitch, save: saveQuimbleClassSwitch, about: QUIMBLE_ABOUT },
    useSummary: useQuimbleSummary,
    progressColumns: { note: 'maths sets', useCells: useQuimbleCells },
  },
};

export { quimbleOn } from './switch';

export default quimble;
