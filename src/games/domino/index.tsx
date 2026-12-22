import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { DOMINO_ABOUT, saveDominoClassSwitch, useDominoCells, useDominoClassSwitch, useDominoSummary } from './teacher';
import { dominoOn } from './switch';

// Loaded only when someone opens the game, so the dashboard stays quick.
const DominoPlay = lazy(() => import('./DominoPlay').then((m) => ({ default: m.DominoPlay })));

/** Three bright dominoes falling into each other. */
function DominoIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#6a4bd6" />
      <path d="M0 50h64a14 14 0 0 1-14 14H14A14 14 0 0 1 0 50Z" fill="#e2a25b" />
      {[{ x: 40, turn: 4, fill: '#4aa8ff' }, { x: 25, turn: 20, fill: '#ffb02e' }, { x: 9, turn: 38, fill: '#ff5d5d' }].map((d) => (
        <g key={d.x} transform={`translate(${d.x} 17) rotate(${d.turn} 14 33)`}>
          <rect width="15" height="33" rx="3" fill={d.fill} stroke="#fff" strokeWidth="1.5" />
          <path d="M2.5 16.500h10" stroke="#fff" strokeWidth="1.5" />
          <circle cx="7.500" cy="8.500" r="2.600" fill="#fff" />
          <circle cx="4.800" cy="21.500" r="2.100" fill="#fff" />
          <circle cx="10.200" cy="27.500" r="2.100" fill="#fff" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Domino Topple (docs/DOMINO-PLAN.md; id domino): build a domino run on a 3D table, press GO and watch it fall. 40 levels in
 * five rooms and the free Topple Party (from Ron Picard's Domino Topple, MIT). The Magic hand, more dominoes, gold stars and
 * new domino sets need a right answer; the `domino` server function makes and marks every question from the pupil's maths
 * focus. On the dashboard while `dominoOn()` is true and the teacher has the game on for the pupil's class (it starts on).
 */
export const domino: GameDefinition = {
  order: 668,
  on: dominoOn,
  id: 'domino',
  name: 'Domino Topple',
  tagline: 'Build a run and topple the lot',
  colours: ['#6a4bd6', '#ffb02e'],
  Icon: DominoIcon,
  Play: DominoPlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'build',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useDominoClassSwitch, save: saveDominoClassSwitch, about: DOMINO_ABOUT },
    useSummary: useDominoSummary,
    progressColumns: { note: 'goes', useCells: useDominoCells },
  },
};

export { dominoOn } from './switch';

export default domino;
