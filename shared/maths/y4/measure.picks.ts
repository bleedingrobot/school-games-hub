/** Year 4 Measure card: pick questions whose right choice is a word or a time. Checked from the screen text. */
import { expect } from 'vitest';

type Check = (parts: string[], prompt: string, right: string, wrong: string[]) => void;

const TURN = { quarter: 90, half: 180, 'three-quarter': 270, whole: 360 } as const;
const NAME: Record<number, string> = { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' };

/** A clock time as minutes round the 12-hour clock. */
const total = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return (h % 12) * 60 + m;
};
const mod = (n: number) => ((n % 720) + 720) % 720;

const byLabel = (rightLabel: (parts: string[]) => string): Check => (parts, _p, right, wrong) => {
  const label = rightLabel(parts);
  expect(right, parts.join(' ')).toBe(label);
  for (const w of wrong) expect(w, parts.join(' ')).not.toBe(label);
};

const byTime = (timeOf: (parts: string[]) => number): Check => (parts, _p, right, wrong) => {
  const t = mod(timeOf(parts));
  expect(mod(total(right)), parts.join(' ')).toBe(t);
  for (const w of wrong) expect(mod(total(w)), `${parts.join(' ')} ${w}`).not.toBe(t);
};

export const PICK_CHECKS: Record<string, Check> = {
  'turn4:name': byLabel((parts) => {
    const d = Number(/^(\d+)°$/.exec(parts[0])![1]);
    const found = Object.entries(TURN).find(([, v]) => v === d);
    return found![0];
  }),
  'poly4:name': byLabel((parts) => NAME[Number(/^A shape with (\d+) sides$/.exec(parts[0])![1])]),
  'clk4:read': byTime((parts) => {
    const hour = Number(/^Short hand between (\d+) and (\d+),$/.exec(parts[0])![1]);
    const [, marks, number] = /^long hand (\d+) marks? past the (\d+):$/.exec(parts[1])!.map(Number);
    return (hour % 12) * 60 + (number % 12) * 5 + marks;
  }),
  'pt4:words': byTime((parts) => {
    const [, m, way, h] = /^(\d+) (past|to) (\d+)$/.exec(parts[0])!;
    return (Number(h) % 12) * 60 + (way === 'past' ? Number(m) : -Number(m));
  }),
};
