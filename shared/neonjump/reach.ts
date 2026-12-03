/**
 * A kid-sized reachability check for Neon Jump levels (James, 3 Dec 2026: a level 4 ledge was 7 tiles up, only a
 * frame-perfect double jump reached it). The bot (bot.ts) proves the portal can be reached with perfect play; this
 * checks every bit, chip, gear and core can be reached with ordinary jumps, using limits well inside the physics:
 *
 *   one jump        rises KID.rise tiles (the full jump is ~4.1)       and crosses a gap of KID.gap empty tiles
 *   double jump     rises KID.riseDouble tiles (the full pair is ~6.7)  and crosses KID.gapDouble tiles
 *   spring T        adds KID.spring tiles of rise
 *   fan F           lifts you to the top of its column
 *   wall jumps      (level 6 on) climb any wall you stand next to
 *
 * It works on the map only (feet on top of a landing tile; ceilings and timing are not checked), so it can say "yes"
 * where a real jump is awkward, but every "no" is a real problem.
 *
 * Exports: kidReach(def) -> { unreachable: [{ t, c, r }] }, KID (the limits).
 */
import { ROWS } from './config';
import type { LevelDef } from './levels';

export const KID = { rise: 3, riseDouble: 5, gap: 5, gapDouble: 7, spring: 5 } as const;

const LAND = new Set(['#', '<', '>', 'T', '%', 'v', '=', 'S', 'm']);
const SOLID = new Set(['#', '<', '>', 'T', '%', 'v']);
const ITEMS = new Set(['o', 'C', 'G', '*']);

export interface KidReach {
  /** Items, the portal and floating platforms (`=`, its left end) no kid-sized jump reaches. */
  unreachable: Array<{ t: string; c: number; r: number }>;
}

export function kidReach(def: LevelDef): KidReach {
  const rows = def.map;
  const W = rows[0].length;
  const at = (c: number, r: number) => (c < 0 || c >= W || r < 0 || r >= ROWS ? '.' : rows[r][c]);
  const dj = def.doubleJump;
  const rise = dj ? KID.riseDouble : KID.rise;
  const gap = dj ? KID.gapDouble : KID.gap;

  // Places to stand: feet on top of row r at column c (the cell above isn't solid). `up` is how high a kid gets from
  // there; `fan` marks the top of a fan column (its lowest fan row), which you reach by drifting into the column.
  interface Spot { c: number; r: number; up: number; fan: number }
  const stand: Spot[] = [];
  // Wall jumps: standing beside a wall, you can climb it (its height above your feet).
  const wallUp = (c: number, r: number) => {
    if (!def.wallJump) return 0;
    let best = 0;
    for (const side of [-1, 1]) {
      let h = 0;
      while (r - 1 - h >= 0 && SOLID.has(at(c + side, r - 1 - h))) h++;
      best = Math.max(best, h);
    }
    return best;
  };
  const add = (c: number, r: number) => {
    if (c < 0 || c >= W || r < 1 || r >= ROWS) return;
    if (SOLID.has(at(c, r - 1))) return;
    stand.push({ c, r, up: rise + (at(c, r) === 'T' ? KID.spring : 0) + wallUp(c, r), fan: -1 });
  };
  let moverIx = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < W; c++) {
      const t = at(c, r);
      if (t === 'm') {
        // A moving platform: somewhere to stand anywhere along its track.
        if (at(c - 1, r) === 'm') continue;
        let w = 0;
        while (at(c + w, r) === 'm') w++;
        const spec = def.movers?.[moverIx++ % (def.movers?.length || 1)];
        const range = spec?.range ?? 0;
        for (let k = 0; k <= range; k++) {
          for (let x = 0; x < w; x++) {
            if (spec?.axis === 'y') add(c + x, r - k);
            else add(c + x + k, r);
          }
        }
        continue;
      }
      if (LAND.has(t)) add(c, r);
      if (t === 'F' && at(c, r - 1) !== 'F') {
        let bottom = r;
        while (at(c, bottom + 1) === 'F') bottom++;
        stand.push({ c, r, up: rise, fan: bottom });
      }
    }
  }

  // Flood from the start.
  let start = -1;
  for (let r = 0; r < ROWS && start < 0; r++) {
    const c = rows[r].indexOf('@');
    if (c >= 0) {
      let rr = r;
      while (rr < ROWS && !LAND.has(at(c, rr))) rr++;
      start = stand.findIndex((s) => s.c === c && s.r === rr);
    }
  }
  if (start < 0) throw new Error(`neonjump reach: level ${def.id} has no start on the ground`);
  const seen = new Uint8Array(stand.length);
  seen[start] = 1;
  const queue = [start];
  while (queue.length) {
    const a = stand[queue.pop()!];
    for (let j = 0; j < stand.length; j++) {
      if (seen[j]) continue;
      const b = stand[j];
      const dx = Math.abs(b.c - a.c);
      // dx - 1 empty tiles lie between the two spots; dy > 0: b is higher.
      const dy = a.r - b.r;
      let ok: boolean;
      if (b.fan >= 0) ok = dx - 1 <= gap && b.fan >= a.r - a.up;
      else if (dy <= 0) ok = dx - 1 <= gap - dy;
      else ok = dy <= a.up && dx - 1 <= gap;
      if (ok) {
        seen[j] = 1;
        queue.push(j);
      }
    }
  }

  const unreachable: KidReach['unreachable'] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < W; c++) {
      const t = at(c, r);
      if (!ITEMS.has(t) && t !== 'P') continue;
      // Bit Bot (about 1 tile tall) touches a cell when his feet rise to within a tile below it. Mid-jump he is a tile
      // past the edge he left, and with a double jump he can drop a couple of rows off a ledge and come back.
      const got = stand.some((s, j) => {
        if (!seen[j] || Math.abs(s.c - c) > gap + 1) return false;
        const h = s.r - r;
        return h <= s.up + 1 && h >= (dj ? -2 : 1);
      });
      if (!got) unreachable.push({ t, c, r });
    }
  }
  // Floating platforms (=) kids can see but never land on.
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < W; c++) {
      if (at(c, r) !== '=' || at(c - 1, r) === '=') continue;
      let w = 0;
      while (at(c + w, r) === '=') w++;
      const any = stand.some((s, j) => seen[j] && s.r === r && s.c >= c && s.c < c + w);
      if (!any) unreachable.push({ t: '=', c, r });
    }
  }
  return { unreachable };
}
