/** Moving my boats about before the battle (docs/SEABATTLE-PLAN.md). Turning follows NavalGame's (MIT). */
import { cellsOf, fits, goodFleet, type Boat, type Marks } from '../../../shared/seabattle/duo';

const swapIn = (boats: readonly Boat[], i: number, b: Boat) => boats.map((x, n) => (n === i ? b : x));

/** Boat `i` turned a quarter about `pivot` (one of its squares), sliding to the nearest place it fits. */
export function turnBoat(boats: readonly Boat[], i: number, pivot: number, size: number, marks: Marks): Boat[] {
  const old = boats[i];
  const along = Math.max(0, cellsOf(old, size).indexOf(pivot));
  const down = old.down ? 0 : 1;
  const row = Math.floor(pivot / size) - (down ? along : 0);
  const col = (pivot % size) - (down ? 0 : along);
  return nearest(boats, i, row, col, down, size, marks) ?? [...boats];
}

/** Boat `i` put with its first square nearest to (row, col) where it fits; null if it fits nowhere that way round. */
export function nearest(boats: readonly Boat[], i: number, row: number, col: number, down: 0 | 1, size: number, marks: Marks, within = Infinity): Boat[] | null {
  let best: { boats: Boat[]; far: number } | null = null;
  for (let at = 0; at < size * size; at++) {
    const far = Math.abs(Math.floor(at / size) - row) + Math.abs((at % size) - col);
    if (far > within || (best && far >= best.far)) continue;
    const b = { ...boats[i], at, down };
    if (!fits(b, size)) continue;
    const next = swapIn(boats, i, b);
    if (goodFleet(next, size, marks)) best = { boats: next, far };
  }
  return best?.boats ?? null;
}

export const boatAt = (boats: readonly Boat[], cell: number, size: number) => boats.findIndex((b) => cellsOf(b, size).includes(cell));

/** "B4": the column's letter, then the row. */
export const squareName = (cell: number, size: number) => `${String.fromCharCode(65 + (cell % size))}${Math.floor(cell / size) + 1}`;
