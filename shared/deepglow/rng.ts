// Ported from WYRDLOOM src/systems/rng.ts (MIT, (c) 2026 WYRDLOOM contributors; see shared/deepglow/WYRDLOOM-LICENSE.txt).
/**
 * Deepglow's seeded random numbers. Wyrdloom wraps `seedrandom`; Deepglow has no new dependencies, so this is mulberry32 written
 * with integer maths only (`| 0`, `>>> 0`, Math.imul) and FNV-1a for turning text into a seed: the same numbers on every
 * browser and in Deno.
 *
 * Exports (keep stable):
 *   Rng { next() [0,1), int(n) 0..n-1, range(lo, hi) lo..hi, pick(xs) }
 *   hashSeed(text) -> uint32 (FNV-1a), makeRng(seed: number) -> Rng (mulberry32), weightedPick(rng, [value, weight][])
 */

export interface Rng {
  /** A number in [0, 1). */
  next(): number;
  /** A whole number 0 .. n−1. */
  int(n: number): number;
  /** A whole number lo .. hi (both included). */
  range(lo: number, hi: number): number;
  pick<T>(xs: ReadonlyArray<T>): T;
}

/** FNV-1a: text -> a 32-bit unsigned seed. */
export function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/** mulberry32 from a 32-bit seed. */
export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  const next = (): number => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (n) => Math.floor(next() * n),
    range: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick<T>(xs: ReadonlyArray<T>): T {
      if (xs.length === 0) throw new Error('pick() on an empty list');
      return xs[Math.floor(next() * xs.length)];
    },
  };
}

/** Picks an entry by its weight (weights need not add up to 1). */
export function weightedPick<T>(rng: Rng, entries: ReadonlyArray<readonly [T, number]>): T {
  let total = 0;
  for (const [, w] of entries) total += w;
  if (total <= 0 || entries.length === 0) throw new Error('weightedPick: no weight');
  let r = rng.next() * total;
  for (const [value, w] of entries) {
    r -= w;
    if (r < 0) return value;
  }
  return entries[entries.length - 1][0];
}
