import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { BLOB_ABOUT, saveBlobClassSwitch, useBlobCells, useBlobClassSwitch, useBlobSummary } from './teacher';
import { blobOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const BlobPlay = lazy(() => import('./BlobPlay').then((m) => ({ default: m.BlobPlay })));

/** A blue blob in a knight's helmet with a red plume. */
function BlobIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#23365f" />
      <path d="M10 48 q0 -30 22 -32 q22 2 22 32 q-3 8 -22 8 q-19 0 -22 -8 z" fill="#4db4f5" />
      <path d="M14 34 q2 -20 18 -21 q16 1 18 21 q-18 -7 -36 0 z" fill="#d5deec" stroke="#8597b5" strokeWidth="2" />
      <path d="M32 14 q-2 -10 9 -11 q9 1 11 10 q-6 -4 -11 -1 q-5 0 -5 3 z" fill="#e8453c" />
      <circle cx="24" cy="41" r="5" fill="#fff" />
      <circle cx="40" cy="41" r="5" fill="#fff" />
      <circle cx="25" cy="42" r="2.6" fill="#1c2340" />
      <circle cx="41" cy="42" r="2.6" fill="#1c2340" />
      <path d="M27 50 q5 4 10 0" stroke="#1c2340" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Blob Knight (docs/BLOB-PLAN.md; id blob): a top-down action game, 32 floors in 16 worlds with a boss each, and an endless
 * Deep Dive (based on Blob Knight by zixygit, MIT). Mega Blob, Bubble up, Pop back, each new hero and the golden chest
 * need a right answer; the `blob` server function makes and marks every question from the pupil's maths focus, and keeps
 * the floors (in order, 2 new a day). On the dashboard while `blobOn()` is true and the teacher has the game on for the
 * pupil's class (it starts on).
 */
export const blob: GameDefinition = {
  order: 757,
  on: blobOn,
  id: 'blob',
  name: 'Blob Knight',
  tagline: 'Bop the gloom out of 16 worlds, all the way down',
  colours: ['#2f7fc4', '#3f35b5'],
  Icon: BlobIcon,
  Play: BlobPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'action',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useBlobClassSwitch, save: saveBlobClassSwitch, about: BLOB_ABOUT },
    useSummary: useBlobSummary,
    progressColumns: { note: 'floors finished', useCells: useBlobCells },
  },
};

export { blobOn } from './switch';

export default blob;
