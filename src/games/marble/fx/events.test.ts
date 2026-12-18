import { describe, expect, it } from 'vitest';
import type { RunState } from '../../../../shared/marble/engine';
import { runEvents } from './events';

function state(over: Partial<RunState>): RunState {
  return { x: 3, y: 3, z: 0, vx: 0, vy: 0, vz: 0, grounded: true, steps: 10, held: 0, falls: 0, gemsTaken: [], checkpoints: [], outcome: 'running', ...over } as RunState;
}

describe('bump events', () => {
  it('a wall knock (sideways velocity flips at speed) is a bump pointing the way the marble was pushed', () => {
    const e = runEvents(state({ vx: 4 }), state({ vx: -1.8, steps: 11 })).find((x) => x.kind === 'bump');
    expect(e).toMatchObject({ kind: 'bump', nx: -1 });
    expect(e && e.kind === 'bump' && e.strength).toBeCloseTo(5.8);
  });
  it('steering and slopes (small changes) are not bumps', () => {
    expect(runEvents(state({ vx: 2 }), state({ vx: 2.3, vy: 0.4, steps: 12 })).some((x) => x.kind === 'bump')).toBe(false);
  });
  it('a fall that zeroes the speed is not a bump', () => {
    expect(runEvents(state({ vx: 4 }), state({ vx: 0, falls: 1, steps: 11 })).some((x) => x.kind === 'bump')).toBe(false);
  });
  it('the same step twice gives nothing', () => {
    expect(runEvents(state({ vx: 4 }), state({ vx: -2 })).some((x) => x.kind === 'bump')).toBe(false);
  });
});
