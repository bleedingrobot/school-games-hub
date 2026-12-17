/**
 * Reel Bay's random numbers (docs/plans/reel/CONTRACT.md "Determinism"): the browser plays each fight and the server replays it,
 * on Safari and in Deno, so the numbers must be the same everywhere. Integers only (`| 0`, `>>> 0`, Math.imul); no Math.random.
 *
 * Exports (keep stable): hashSeed(text) -> uint32 (FNV-1a), makeRng(seed) -> () => [0, 1) (xorshift32).
 */
export function hashSeed(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function makeRng(seed: number): () => number {
  let x = (seed >>> 0) || 0x9e3779b9;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    x |= 0;
    return (x >>> 0) / 4294967296;
  };
}
