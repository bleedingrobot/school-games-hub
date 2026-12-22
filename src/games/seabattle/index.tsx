import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { saveSeaBattleClassSwitch, SEABATTLE_ABOUT, useSeaBattleCells, useSeaBattleClassSwitch, useSeaBattleSummary } from './teacher';
import { seaBattleOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const SeaBattlePlay = lazy(() => import('./SeaBattlePlay').then((m) => ({ default: m.SeaBattlePlay })));

/** A toy boat with a splash ball on its way. */
function SeaBattleIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#8fdcf5" />
      <path d="M0 42 Q8 37 16 42 T32 42 T48 42 T64 42 V50 a14 14 0 0 1 -14 14 h-36 a14 14 0 0 1 -14 -14 Z" fill="#1c86c9" />
      <rect x="20" y="24" width="22" height="12" rx="2" fill="#fff" />
      <circle cx="26" cy="30" r="2.4" fill="#2c6e9e" />
      <circle cx="35" cy="30" r="2.4" fill="#2c6e9e" />
      <rect x="27" y="13" width="8" height="12" fill="#e8402f" />
      <rect x="27" y="15" width="8" height="3.5" fill="#fff" />
      <path d="M8 35 H56 Q53 51 44 51 H18 Q10 51 8 35 Z" fill="#e8402f" />
      <path d="M10 42 H54 L52.500 46 H11.500 Z" fill="#fff" />
      <path d="M44 20 Q48 10 54 9" stroke="#fff" strokeWidth="2.500" strokeDasharray="3 3" fill="none" />
      <circle cx="54" cy="12" r="6" fill="#ffd23f" stroke="#c98a07" strokeWidth="1.500" />
      <path d="M0 55 Q8 50 16 55 T32 55 T48 55 T64 55" stroke="#c9f0ff" strokeWidth="2.500" fill="none" />
    </svg>
  );
}

/**
 * Sea Battle (docs/SEABATTLE-PLAN.md; id seabattle): hide your boats and hunt the other fleet, live against a friend on their own
 * device or against 20 captains (from NavalGame by Ismael Leon, MIT). Pearls for powers come from the pupil's own ladder
 * questions, made and marked by the shared `duo` server function. On the dashboard while `seaBattleOn()` is true and the teacher
 * has the game on for the pupil's class (it starts on).
 */
export const seabattle: GameDefinition = {
  order: 920,
  on: seaBattleOn,
  id: 'seabattle',
  name: 'Sea Battle',
  tagline: 'Hide your boats and sink theirs, with a friend or against 20 silly captains',
  colours: ['#1c86c9', '#0b4f8f'],
  Icon: SeaBattleIcon,
  Play: SeaBattlePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'board',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useSeaBattleClassSwitch, save: saveSeaBattleClassSwitch, about: SEABATTLE_ABOUT },
    useSummary: useSeaBattleSummary,
    progressColumns: { note: 'battles', useCells: useSeaBattleCells },
  },
};

export { seaBattleOn } from './switch';

export default seabattle;
