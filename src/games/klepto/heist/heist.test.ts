import { describe, expect, it } from 'vitest';
import { canEscape, Mansion } from './engine';
import { MANSIONS } from './levels';
import { nightMansion } from './nights';
import { freshStash, mansionsOpen, readStash, starsFor, writeStash } from './stash';

const run = (m: Mansion, frames: number) => {
  for (let i = 0; i < frames && m.playing; i++) m.step();
};

describe('KleptoKitty mansions', () => {
  it('every original mansion and the first 40 night heists can be escaped, and a night is the same every time', () => {
    for (const rows of MANSIONS) expect(canEscape(rows)).toBe(true);
    for (let n = 1; n <= 40; n++) {
      const rows = nightMansion(n);
      expect(canEscape(rows)).toBe(true);
      expect(new Mansion(rows).levelLoot).toBeGreaterThan(10);
    }
    expect(nightMansion(7)).toEqual(nightMansion(7));
  });

  it('slides to a wall, stops before the key, and only gets out with it', () => {
    // Row 0 is the bottom: the cat (P) slides right over the locked door (E) to the loot, then left stops at the key.
    const m = new Mansion(['1111111', '1K0PEL1', '1111111'].reverse());
    m.press('right');
    run(m, 20);
    expect(m.cat).toEqual({ x: 5, y: 1 });
    expect(m.out).toBe(false);
    expect(m.taken).toBe(1);
    m.press('left');
    run(m, 20);
    expect(m.hasKey).toBe(true);
    expect(m.cat).toEqual({ x: 2, y: 1 });
    m.press('right');
    run(m, 20);
    expect(m.out).toBe(true);
    expect(m.results()).toMatchObject({ loot: 1, levelLoot: 1, moves: 3 });
  });

  it('a guard dog that sees the cat catches it; a second chance puts the cat back, and extra time beats the clock', () => {
    const m = new Mansion(['111111111111', '1P000000D0E1', '1K0000000001', '111111111111'].reverse());
    run(m, 600);
    expect(m.dead).toBe('caught');
    m.secondChance();
    expect(m.playing).toBe(true);
    expect(m.cat).toEqual({ x: 1, y: 2 });
    expect(m.safeFrames).toBeGreaterThan(0);
    const t = new Mansion(['11111', '1PKE1', '11111']);
    run(t, 30 * 60 + 5);
    expect(t.dead).toBe('time');
    t.addTime(10);
    expect(t.secondsLeft).toBe(10);
  });

  it('reads its own save with care', () => {
    expect(readStash('not json')).toEqual(freshStash());
    const s = readStash(writeStash({ ...freshStash(), diamonds: 120, best: { 1: { stars: 2, loot: 13, seconds: 18, moves: 9 } }, looks: ['beanie', 'nope'] as string[], wear: 'beanie' }));
    expect(s.diamonds).toBe(120);
    expect(s.looks).toEqual(['beanie']);
    expect(s.wear).toBe('beanie');
    expect(mansionsOpen(s)).toBe(2);
    expect(starsFor({ loot: 13, levelLoot: 13, seconds: 20 })).toBe(3);
  });
});
