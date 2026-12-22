/** Maze Duel in the hub, on the shared `duo` server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { MazeGame } from './MazeGame';

const backend = liveDuo('mazeduel');

export function MazePlay() {
  return <MazeGame backend={backend} />;
}
