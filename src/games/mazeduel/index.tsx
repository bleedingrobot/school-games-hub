import { lazy } from 'react';
import type { GameDefinition } from '../types';
import { mazeDuelOn } from './switch';
import { MAZE_DUEL_ABOUT, saveMazeDuelClassSwitch, useMazeDuelCells, useMazeDuelClassSwitch, useMazeDuelSummary } from './teacher';

// Loaded only when someone opens the game, so the dashboard stays quick.
const MazePlay = lazy(() => import('./MazePlay').then((m) => ({ default: m.MazePlay })));

/** A little maze with a blue way and an orange way to a golden gate. */
function MazeDuelIcon({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#2f7d36" />
      <rect x="7" y="7" width="50" height="50" rx="7" fill="#f3dfa8" />
      <path d="M7 20 H20 V34 M31 7 V18 M44 20 H57 M44 20 V30 M20 46 H31 V57 M44 44 V57 M7 34 H12" fill="none" stroke="#58b947" strokeWidth="6" strokeLinecap="round" />
      <path d="M13 51 V41 H26 V34" fill="none" stroke="#1f8fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M51 13 H38 V26" fill="none" stroke="#ff7a1a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M25 40 V31 A7 7 0 0 1 39 31 V40 Z" fill="#4b3a78" stroke="#ffc629" strokeWidth="3.5" />
      <circle cx="32" cy="32" r="2.6" fill="#ffc629" />
    </svg>
  );
}

/**
 * Maze Duel (docs/MAZEDUEL-PLAN.md; id mazeduel): a live race through a maze for two pupils on two devices, or against 30 computer
 * rivals (from Maze Duel by Bui Huynh Hung, MIT). Two ladder questions each before every maze. On the shared two-player rooms
 * (docs/game-guide/12-two-player-live.md).
 */
export const mazeduel: GameDefinition = {
  order: 960,
  on: mazeDuelOn,
  id: 'mazeduel',
  name: 'Maze Duel',
  tagline: 'Race a friend through a maze for the keys and the gate',
  colours: ['#2f7d36', '#1c4f8f'],
  Icon: MazeDuelIcon,
  Play: MazePlay,
  ranked: false,
  noBots: true,
  group: 'easy-maths',
  kind: 'race',
  teacherSwitch: true,
  teacher: {
    switch: { useValue: useMazeDuelClassSwitch, save: saveMazeDuelClassSwitch, about: MAZE_DUEL_ABOUT },
    useSummary: useMazeDuelSummary,
    progressColumns: { note: 'matches', useCells: useMazeDuelCells },
  },
};

export default mazeduel;
