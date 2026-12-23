/** More Year 8: checks for the questions whose answer isn't worked out by the oracle. Every result is counted one by one. */
import { expect } from 'vitest';

interface Grid { points: { x: number; y: number; label?: string }[] }
const DICE = [1, 2, 3, 4, 5, 6];
const COIN = ['head', 'tail'];
const pairs = <A, B>(a: readonly A[], b: readonly B[]) => a.flatMap((x) => b.map((y) => [x, y] as const));
const value = (label: string) => {
  const [a, b] = label.split('/').map(Number);
  return a / b;
};
/** The chance worked out by listing every result. */
function counted(want: string): number {
  const coins = pairs(COIN, COIN);
  const mixed = pairs(COIN, DICE);
  const dice = pairs(DICE, DICE);
  const share = <T>(list: readonly T[], ok: (t: T) => boolean) => list.filter(ok).length / list.length;
  switch (want) {
    case 'two heads': return share(coins, ([a, b]) => a === 'head' && b === 'head');
    case 'two tails': return share(coins, ([a, b]) => a === 'tail' && b === 'tail');
    case 'one head and one tail': return share(coins, ([a, b]) => a !== b);
    case 'at least one head': return share(coins, ([a, b]) => a === 'head' || b === 'head');
    case 'a head and a 6': return share(mixed, ([c, d]) => c === 'head' && d === 6);
    case 'a tail and an even number': return share(mixed, ([c, d]) => c === 'tail' && d % 2 === 0);
    case 'two sixes': return share(dice, ([a, b]) => a === 6 && b === 6);
    default: return NaN;
  }
}

export const PICK_CHECKS: Record<string, (parts: string[], prompt: string, right: string, wrong: string[], figure?: unknown) => void> = {
  'quad8:which': (parts, _prompt, right, wrong, figure) => {
    const [x, y] = parts[0].slice(1, -1).split(', ').map((t) => Number(t.replace('−', '-')));
    const { points } = figure as Grid;
    expect(points.map((p) => p.label)).toEqual(['A', 'B', 'C', 'D']);
    expect(points.filter((p) => p.x === x && p.y === y).map((p) => p.label)).toEqual([right]);
    expect(new Set(points.map((p) => `${p.x},${p.y}`)).size).toBe(4);
    expect([...wrong, right].sort()).toEqual(['A', 'B', 'C', 'D']);
  },
  'two8:chance': (parts, _prompt, right, wrong) => {
    const p = counted(parts[0].replace('Chance of ', ''));
    expect(value(right)).toBeCloseTo(p, 9);
    for (const w of wrong) expect(Math.abs(value(w) - p)).toBeGreaterThan(0.001);
  },
};
