import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { ECHO_ABOUT, saveEchoClassSwitch, useEchoCells, useEchoClassSwitch, useEchoSummary } from './teacher';
import { echoOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const EchoPlay = lazy(() => import('./EchoPlay').then((m) => ({ default: m.EchoPlay })));

/** Pip the baby bat in the dark, with rings of sound around. */
function EchoIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#1d1420" />
      <circle cx="32" cy="36" r="27" fill="#2b7078" />
      <g fill="none" stroke="#ffe3c2" strokeWidth="2.4">
        <circle cx="32" cy="36" r="26" opacity=".55" />
        <circle cx="32" cy="36" r="20" opacity=".85" />
      </g>
      <path d="M26 34 L10 24 q-5 8 -5 18 q4 -4 7 0 q3 -4 6 0 q4 -2 8 2 z M38 34 L54 24 q5 8 5 18 q-4 -4 -7 0 q-3 -4 -6 0 q-4 -2 -8 2 z" fill="#a8543a" />
      <path d="M23 30 q-3 -14 2 -14 q5 2 5 12 z M41 30 q3 -14 -2 -14 q-5 2 -5 12 z" fill="#d98a55" />
      <ellipse cx="32" cy="37" rx="11.5" ry="12" fill="#d98a55" />
      <ellipse cx="32" cy="42" rx="7" ry="5.5" fill="#ffdcb5" />
      <circle cx="27.6" cy="34" r="3.8" fill="#fff" />
      <circle cx="36.4" cy="34" r="3.8" fill="#fff" />
      <circle cx="28.2" cy="34.2" r="2" fill="#2a1020" />
      <circle cx="35.8" cy="34.2" r="2" fill="#2a1020" />
      <ellipse cx="32" cy="42" rx="2.2" ry="2.8" fill="#2a1020" />
    </svg>
  );
}

/**
 * Echo Cave (docs/ECHO-PLAN.md; id echo): guide a baby bat through pitch black caves by squeaking, without waking the Grumps,
 * through 36 caves and an endless Moon Run (our own game). A firefly trail, a Glow Berry, bringing back the moon, each bat
 * friend and double fireflies need a right answer; the `echo` server function makes and marks every question from the pupil's
 * maths focus, and keeps the caves (in order, 4 on the first day and then two new ones a day). On the dashboard while
 * `echoOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const echo: GameDefinition = {
  order: 1090,
  on: echoOn,
  id: 'echo',
  name: 'Echo Cave',
  tagline: 'Squeak to see in the dark',
  colours: ['#1f6f77', '#5b2b3a'],
  Icon: EchoIcon,
  Play: EchoPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'puzzle',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useEchoClassSwitch, save: saveEchoClassSwitch, about: ECHO_ABOUT },
    useSummary: useEchoSummary,
    progressColumns: { note: 'caves finished', useCells: useEchoCells },
  },
};

export { echoOn } from './switch';

export default echo;
