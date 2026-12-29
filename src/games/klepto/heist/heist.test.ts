import { describe, expect, it } from 'vitest';
import { canEscape, canTakeAllLoot, Mansion } from './engine';
import { MANSIONS, PLAY_ORDER } from './levels';
import { nightMansion } from './nights';
import { afterEscape, freshStash, mansionsOpen, nightOpen, nightsOpen, readStash, starsFor, writeStash } from './stash';

const run = (m: Mansion, frames: number) => {
  for (let i = 0; i < frames && m.playing; i++) m.step();
};

describe('KleptoKitty mansions', () => {
  it('all 20 mansions and the first 40 night heists can be escaped with every piece of loot, and a night is the same every time', () => {
    expect(MANSIONS).toHaveLength(20);
    expect([...PLAY_ORDER].sort((a, b) => a - b)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    for (const rows of MANSIONS) {
      expect(canEscape(rows)).toBe(true);
      expect(canTakeAllLoot(rows)).toBe(true);
    }
    for (let n = 1; n <= 40; n++) {
      const rows = nightMansion(n);
      expect(canTakeAllLoot(rows)).toBe(true);
      expect(new Mansion(rows).levelLoot).toBeGreaterThan(10);
    }
    expect(nightMansion(7)).toEqual(nightMansion(7));
  });

  it('knows when the loot cannot all be taken: loot past the way out, or in a room the cat can never leave', () => {
    // Row 0 is the bottom. Going right with the key ends the run at E, so the loot beyond it is out of reach.
    expect(canTakeAllLoot(['1111111', '1PK0EL1', '1111111'])).toBe(false);
    expect(canTakeAllLoot(['1111111', '1PKLE01', '1111111'])).toBe(true);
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

  it('reads its own save with care, and opens one new mansion a day', () => {
    expect(readStash('not json')).toEqual(freshStash());
    const s = readStash(writeStash({ ...freshStash(), diamonds: 120, best: { 1: { stars: 2, loot: 13, seconds: 18, moves: 9 } }, looks: ['beanie', 'nope'] as string[], wear: 'beanie' }));
    expect(s.diamonds).toBe(120);
    expect(s.looks).toEqual(['beanie']);
    expect(s.wear).toBe('beanie');
    // A save from the old ten-a-piece rate has its diamonds divided by ten once, and keeps its hats.
    const before = readStash(JSON.stringify({ ...freshStash(), rate: undefined, diamonds: 3760, looks: ['wizard'], wear: 'wizard' }));
    expect([before.diamonds, before.looks, before.rate]).toEqual([376, ['wizard'], 2]);
    expect(readStash(writeStash(before)).diamonds).toBe(376);
    expect(starsFor({ loot: 13, levelLoot: 13, seconds: 20 })).toBe(3);
    // A save from before the daily rule keeps what it had opened (every mansion escaped, any night heists).
    const old = (extra: object) => JSON.stringify({ v: 1, diamonds: 0, best: { 1: { stars: 1 }, 2: { stars: 3 } }, nights: 0, looks: [], wear: null, escapes: 2, ...extra });
    expect(mansionsOpen(readStash(old({})))).toBe(3);
    expect(nightOpen(readStash(old({ nights: 4 })))).toBe(5);
    // One new level a day: escaping the newest opens the next, a second the same day waits for tomorrow.
    let day = afterEscape(freshStash(), 1, '2026-12-18');
    expect([day.stash.open, day.tomorrow]).toEqual([2, false]);
    day = afterEscape(day.stash, 2, '2026-12-18');
    expect([day.stash.open, day.tomorrow]).toEqual([2, true]);
    expect(afterEscape(day.stash, 1, '2026-12-18').tomorrow).toBe(false);
    day = afterEscape(day.stash, 2, '2026-12-19');
    expect(mansionsOpen(day.stash)).toBe(3);
    expect(readStash(writeStash(day.stash))).toEqual(day.stash);
    expect(nightsOpen({ ...freshStash(), open: MANSIONS.length + 1 })).toBe(true);
  });
});
