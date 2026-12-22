/**
 * One go on a hill: up to three jumps. On most hills the best one counts: land past the gold line without falling over. On a
 * cup hill the three are added up (a fall counts for half) against five rivals, and a place in the top three opens the next hill.
 */
import { createRng } from './phys/shared';
import type { JumpResult } from './jump';
import type { Help, Hill } from './tour';

export const JUMPS = 3;

export const RIVALS = [
  { name: 'Waddles', emoji: '🐧', best: 1.0 },
  { name: 'Baa-bara', emoji: '🐑', best: 0.93 },
  { name: 'Biscuit', emoji: '🐶', best: 0.86 },
  { name: 'Hopkins', emoji: '🐰', best: 0.78 },
  { name: 'Mossy', emoji: '🐢', best: 0.68 },
];

/** Each rival's three jumps on a cup hill (metres): the same for the same seed. They have a worse day each time you miss out. */
export function rivalJumps(h: Pick<Hill, 'line' | 'i'>, seed: number, misses = 0): number[][] {
  const rng = createRng(seed * 31 + h.i);
  return RIVALS.map((r) => Array.from({ length: JUMPS }, () => Math.round(h.line * r.best * (1 - Math.min(8, misses) * 0.04) * (0.93 + rng.next() * 0.12))));
}

const counts = (j: JumpResult) => (j.outcome === 'fall' ? j.metres / 2 : j.metres);
export const cupTotal = (jumps: readonly JumpResult[]) => Math.round(jumps.reduce((n, j) => n + counts(j), 0));

/** Your place (1 to 6) after these jumps, against the rivals' same number of jumps. */
export function cupPlace(jumps: readonly JumpResult[], rivals: readonly number[][]): number {
  const mine = cupTotal(jumps);
  return 1 + rivals.filter((r) => r.slice(0, jumps.length).reduce((a, b) => a + b, 0) > mine).length;
}

export const passes = (h: Pick<Hill, 'line'>, j: JumpResult) => j.outcome !== 'fall' && j.metres >= h.line;

export function passedGo(h: Hill, jumps: readonly JumpResult[], rivals: readonly number[][]): boolean {
  if (h.cup) return jumps.length === JUMPS && cupPlace(jumps, rivals) <= 3;
  return jumps.some((j) => passes(h, j));
}

export function goalMet(h: Hill, jumps: readonly JumpResult[], rivals: readonly number[][]): boolean {
  const [kind, n] = h.goal;
  const up = jumps.filter((j) => j.outcome !== 'fall');
  if (kind === 'cup') return jumps.length === JUMPS && cupPlace(jumps, rivals) === 1;
  if (kind === 'metres') return up.some((j) => j.metres >= n);
  if (kind === 'perfect') return up.filter((j) => j.outcome === 'perfect').length >= n;
  if (kind === 'steady') return up.some((j) => j.steady >= n);
  return jumps.filter((j) => goodEdge(j)).length >= n;
}
/** Let go close enough to the edge for a "Great jump!". */
export const goodEdge = (j: Pick<JumpResult, 'edge'>) => j.edge !== null && Math.abs(j.edge) <= 0.09;

/** A whole go by a pretend pupil (scripts/skijump-play.mjs and the test). */
export function playGo<T extends JumpResult>(h: Hill, jump: (seed: number, help: Help) => T, seed: number, misses = 0) {
  const rivals = rivalJumps(h, seed, misses);
  const jumps = Array.from({ length: JUMPS }, (_, n) => jump(seed + n, { misses }));
  return { jumps, passed: passedGo(h, jumps, rivals), goal: goalMet(h, jumps, rivals) };
}
