/**
 * Tiny Town's one rule about building (docs/TINYTOWN-PLAN.md section 1): every piece in the town uses one brick. A piece is a
 * placed block that isn't a tree (houses, towers, docks, stalls, fences, walls, windmills, ...), a floor (paths, plazas,
 * gardens, fields) or an edge (a fence or wall between two cells). Trees and shaping the land are free, so every fresh island
 * (which starts with trees) costs nothing. Erasing gives the brick back: the town can never hold more pieces than bricks
 * earned. The browser asks this before each edit; the server counts the saved town again with the same function.
 *
 * Exports (keep stable): bricksUsed(world), readTown(code) -> { world, used } | null, budgetGuard(earned)
 */
import type { World } from '../../vendor/littlecity/src/core/world';
import { decodeTown } from '../../vendor/littlecity/src/world/save';
import { MAX_TOWN_CODE } from './config';

export function bricksUsed(world: World): number {
  let n = world.floors.size + world.edges.size;
  for (const b of world.blocks.values()) if (b.kind !== 'tree') n++;
  return n;
}

/** A saved town code read back, with the bricks it uses; null if it isn't a town. */
export function readTown(code: unknown): { world: World; used: number } | null {
  if (typeof code !== 'string' || code.length === 0 || code.length > MAX_TOWN_CODE) return null;
  try {
    const read = decodeTown(code);
    if (!read.ok) return null;
    return { world: read.world, used: bricksUsed(read.world) };
  } catch {
    return null;
  }
}

export const NO_BRICKS = 'You need more bricks! Tap Get bricks.';

/**
 * The edit guard: an edit that would use more bricks than were earned is refused, unless it uses no more than the town did
 * before (erasing, painting and mischief are always fine).
 */
export function budgetGuard(earned: () => number) {
  return (next: World, now: World): { ok: true } | { ok: false; reason: string } => {
    const after = bricksUsed(next);
    if (after <= earned() || after <= bricksUsed(now)) return { ok: true };
    return { ok: false, reason: NO_BRICKS };
  };
}
