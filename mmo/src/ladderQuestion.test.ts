import { describe, expect, it } from 'vitest';
import { askFor, gateOpens, nearMisses, PROTOTYPE_SKILLS, randomPlace } from './ladderQuestion';

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

describe('ladder questions in the world', () => {
  it('asks a ladder question with the right answer among the choices, for every ladder skill it uses', () => {
    const rng = seeded(3);
    expect(PROTOTYPE_SKILLS.length).toBeGreaterThan(40);
    let asked = 0;
    for (const skill of PROTOTYPE_SKILLS) {
      const ask = askFor(skill, rng);
      if (!ask) continue;
      asked++;
      expect(ask.choices.length).toBeGreaterThanOrEqual(2);
      expect(ask.right).toBeGreaterThanOrEqual(0);
      expect(ask.choices[ask.right]).toBeDefined();
      expect(ask.text.length).toBeGreaterThan(0);
    }
    expect(asked).toBeGreaterThan(PROTOTYPE_SKILLS.length * 0.8);
    expect(PROTOTYPE_SKILLS).toContain(randomPlace(rng));
  });

  it('makes four different wrong-or-right choices including the answer', () => {
    const rng = seeded(9);
    for (const a of [0, 7, 56, 450, 2.5, 0.35]) {
      const c = nearMisses(a, rng);
      expect(new Set(c).size).toBe(c.length);
      expect(c).toContain(a);
      expect(c.length).toBe(4);
    }
  });

  it('opens the gate only when everyone here is ready', () => {
    expect(gateOpens([], new Set())).toBe(false);
    expect(gateOpens(['a'], new Set(['a']))).toBe(true);
    expect(gateOpens(['a', 'b'], new Set(['a']))).toBe(false);
    expect(gateOpens(['a', 'b'], new Set(['a', 'b', 'gone']))).toBe(true);
  });
});
