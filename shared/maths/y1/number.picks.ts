/** Year 1 Number card: pick questions whose right choice is a word. Checked from the screen text. */
import { expect } from 'vitest';
import { reoValue } from './number.oracle';

type Check = (parts: string[], prompt: string, right: string, wrong: string[]) => void;

export const PICK_CHECKS: Record<string, Check> = {
  'reo1:say': (parts, _p, right, wrong) => {
    const n = Number(parts[0]);
    expect(reoValue(right), parts.join(' ')).toBe(n);
    for (const w of wrong) expect(reoValue(w), `${parts.join(' ')} ${w}`).not.toBe(n);
  },
};
