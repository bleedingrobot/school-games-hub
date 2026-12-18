import { describe, expect, it } from 'vitest';
import { screenToCode, tiltToPush } from './controls';

describe('tiltToPush', () => {
  it('is null inside the dead zone and follows the tilt from the level attitude', () => {
    expect(tiltToPush(52, 11, 50, 10, 0, 4)).toBeNull();
    expect(tiltToPush(50, 20, 50, 10, 0, 4)![0]).toBe(10);
    const up = tiltToPush(40, 10, 50, 10, 0, 4)!; // top edge tipped away
    expect(up[1]).toBeGreaterThan(0);
  });

  it('turns with the screen so landscape still rolls the way the device tips', () => {
    // Device turned a quarter-turn: the same tip that was "right" in portrait is now "up" on screen.
    const p = tiltToPush(0, 10, 0, 0, 90, 4)!;
    expect(p[0]).toBeCloseTo(0);
    expect(p[1]).toBe(10);
    const q = tiltToPush(0, 10, 0, 0, 180, 4)!;
    expect(q[0]).toBe(-10);
    expect(q[1]).toBeCloseTo(0);
  });

  it('feeds screenToCode: tipping right gives the same code as pushing right', () => {
    const p = tiltToPush(0, 20, 0, 0, 0, 4)!;
    expect(screenToCode(p[0], p[1])).toBe(screenToCode(1, 0));
  });
});
