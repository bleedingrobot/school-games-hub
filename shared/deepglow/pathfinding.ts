// Ported from WYRDLOOM src/systems/pathfinding.ts (MIT, (c) 2026 WYRDLOOM contributors; see shared/deepglow/WYRDLOOM-LICENSE.txt).
/**
 * A* on a 4-connected grid with uniform cost and the Manhattan heuristic (admissible, so paths are shortest). Wyrdloom's code
 * as is, plus a cap on the tiles looked at (`maxNodes`), so a critter chasing the hero across a big map never costs much.
 * Deterministic: the open set is scanned in insertion order and ties keep the first found.
 *
 * Exports (keep stable): PathTile, PathfindGrid, findPath(grid, start, goal, maxNodes = 4096) -> PathTile[] | null
 * (start and goal included; [start] when they are the same; null when there is no way or the cap is reached).
 */

export interface PathTile {
  readonly tx: number;
  readonly ty: number;
}

export interface PathfindGrid {
  readonly w: number;
  readonly h: number;
  isWalkable(tx: number, ty: number): boolean;
}

interface Node {
  readonly tx: number;
  readonly ty: number;
  g: number;
  f: number;
  parent: Node | null;
  closed: boolean;
}

const DX = [1, -1, 0, 0];
const DY = [0, 0, 1, -1];

export function findPath(grid: PathfindGrid, start: PathTile, goal: PathTile, maxNodes = 4096): PathTile[] | null {
  if (!grid.isWalkable(start.tx, start.ty)) return null;
  if (!grid.isWalkable(goal.tx, goal.ty)) return null;
  if (start.tx === goal.tx && start.ty === goal.ty) return [{ tx: start.tx, ty: start.ty }];

  const nodes: (Node | undefined)[] = new Array<Node | undefined>(grid.w * grid.h);
  const idx = (x: number, y: number): number => y * grid.w + x;
  const startNode: Node = { tx: start.tx, ty: start.ty, g: 0, f: heuristic(start, goal), parent: null, closed: false };
  nodes[idx(start.tx, start.ty)] = startNode;
  const open: Node[] = [startNode];
  let looked = 0;

  while (open.length > 0) {
    let bestIx = 0;
    for (let i = 1; i < open.length; i++) if (open[i].f < open[bestIx].f) bestIx = i;
    const current = open[bestIx];
    open.splice(bestIx, 1);
    current.closed = true;
    if (current.tx === goal.tx && current.ty === goal.ty) return reconstruct(current);
    if (++looked > maxNodes) return null;

    for (let i = 0; i < 4; i++) {
      const nx = current.tx + DX[i];
      const ny = current.ty + DY[i];
      if (nx < 0 || ny < 0 || nx >= grid.w || ny >= grid.h) continue;
      if (!grid.isWalkable(nx, ny)) continue;
      const ni = idx(nx, ny);
      const g = current.g + 1;
      const existing = nodes[ni];
      if (existing) {
        if (existing.closed || g >= existing.g) continue;
        existing.g = g;
        existing.f = g + heuristic(existing, goal);
        existing.parent = current;
      } else {
        const n: Node = { tx: nx, ty: ny, g, f: g + heuristic({ tx: nx, ty: ny }, goal), parent: current, closed: false };
        nodes[ni] = n;
        open.push(n);
      }
    }
  }
  return null;
}

function heuristic(a: PathTile, b: PathTile): number {
  return Math.abs(a.tx - b.tx) + Math.abs(a.ty - b.ty);
}

function reconstruct(end: Node): PathTile[] {
  const path: PathTile[] = [];
  let cur: Node | null = end;
  while (cur) {
    path.push({ tx: cur.tx, ty: cur.ty });
    cur = cur.parent;
  }
  path.reverse();
  return path;
}
