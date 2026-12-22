import { describe, expect, it } from 'vitest';
import { BATTLES, PLACES } from './config';
import { bound, type BoundState, type BoundView } from './duo';
import { battleState, finishRound, mergeStash, readStash, starsFor } from './road';

const start = (setup: unknown, bots: [boolean, boolean], seed = 7): BoundState =>
  bound.start({ seed, setup, bots, picks: [bound.readPick({ tank: 0, paint: 0 }, 0, setup), bound.readPick({ tank: 1, paint: 0 }, 1, setup)] } as never);
const look = (s: BoundState, seat: 0 | 1 = 0) => bound.view(s, seat) as BoundView;
const until = (s: BoundState, done: () => boolean, most = 300_000) => {
  for (let ms = 0; ms < most && !done() && !bound.over(s); ms += 100) bound.tick(s, 100);
};

describe('Boundshot', () => {
  it('plays every place, battle and Hill King to an end, fairly for both sides, with small pictures for slow wifi', () => {
    const wins = [0, 0];
    let biggest = 0;
    const play = (setup: unknown, seed: number) => {
      const s = start(setup, [true, true], seed);
      until(s, () => { biggest = Math.max(biggest, s.volley > 0 ? JSON.stringify(look(s)).length : 0); return false; }, 1_800_000);
      const end = bound.over(s);
      expect(end, JSON.stringify(setup)).not.toBeNull();
      return end;
    };
    for (let i = 0; i < 60; i++) {
      // The same tank on both sides, so only the side can matter.
      const s = bound.start({ seed: i * 31 + 5, setup: { mode: 'friend', place: i % PLACES.length }, bots: [true, true], picks: [{ tank: 0, paint: 0 }, { tank: 0, paint: 0 }] } as never);
      until(s, () => false, 1_800_000);
      const w = bound.over(s)?.winner;
      if (w === 0 || w === 1) wins[w]++;
    }
    expect(Math.min(...wins)).toBeGreaterThan(15);
    BATTLES.forEach((_, battle) => play({ mode: 'road', battle, ease: 0 }, battle + 1));
    play({ mode: 'hill' }, 3);
    expect(biggest).toBeLessThan(600);
  });

  it('gives power for right answers only, and hides how the friend did', () => {
    const s = start({ mode: 'friend', place: 0 }, [false, false]);
    bound.boost(s, 0, { id: 'a', right: true, quick: true });
    bound.boost(s, 0, { id: 'b', right: true, quick: false });
    bound.boost(s, 1, { id: 'c', right: false, quick: false });
    // Only how many the friend has done is seen, not how many were right.
    expect(look(s, 1).a).toEqual([1, 2]);
    bound.boost(s, 1, { id: 'd', right: false, quick: false });
    until(s, () => look(s).ph === 'aim', 10_000);
    expect([look(s, 0).ph, look(s, 0).c, look(s, 1).c]).toEqual(['aim', 3, 0]);
  });

  it('carries on the same after being put away, and shrugs off junk', () => {
    const s = start({ mode: 'friend', place: 3 }, [false, true]);
    until(s, () => look(s).ph === 'aim');
    const before = JSON.stringify(s.guns[0]);
    for (const junk of [null, 'win', [], { x: 1e9, a: NaN, f: 900, s: 9 }, { f: 50 }, { x: 'a', a: 1, f: 1, s: 0 }, { h: 7 }]) bound.input(s, 0, junk as never);
    expect(JSON.parse(JSON.stringify(s.guns[0])).hp).toBe(JSON.parse(before).hp);
    expect(look(s).ph).toBe('aim');
    // No power, so the dear shot isn't given.
    bound.input(s, 0, { x: look(s).t[0][2], a: 45, f: 60, s: 2 } as never);
    expect(s.guns[0].charge).toBeGreaterThanOrEqual(0);
    const copy = JSON.parse(JSON.stringify(s)) as BoundState;
    until(s, () => false, 60_000);
    until(copy, () => false, 60_000);
    expect(JSON.stringify(copy)).toBe(JSON.stringify(s));
  });

  it('opens three battles, then one a day, and keeps the best of two devices', () => {
    const day = { today: '2026-12-23', unlimited: false, double: false };
    const win = { n: 1, winner: 0, best: [{ hit: 200, health: 80 }, {}], add: [{ volleys: 4, direct: 1 }, {}] } as never;
    let s = readStash({ stars: { 99: 3, 0: 'x' }, tank: 5, paint: 7 });
    expect(s).toMatchObject({ stars: {}, tank: 0, paint: 0 });
    for (let i = 0; i < 3; i++) {
      expect(battleState(s, i, day)).toBe('open');
      s = finishRound(s, { battle: i }, win, 0, day.today).stash;
    }
    expect([battleState(s, 0, day), battleState(s, 3, day), battleState(s, 4, day)]).toEqual(['won', 'open', 'locked']);
    s = finishRound(s, { battle: 3 }, win, 0, day.today).stash;
    expect([battleState(s, 4, day), battleState(s, 4, { ...day, double: true }), battleState(s, 4, { ...day, today: '2026-12-24' })]).toEqual(['tomorrow', 'open', 'open']);
    expect([starsFor(0, 80, 4), starsFor(0, 20, 9)]).toEqual([3, 1]);
    expect(finishRound(s, { battle: 4 }, { ...(win as object), winner: 1 } as never, 0, day.today).stash.lost).toBe(1);
    expect(mergeStash(readStash({ stars: { 0: 1 }, hill: 4 }), readStash({ stars: { 0: 3, 1: 1 }, hill: 2 }))).toMatchObject({ stars: { 0: 3, 1: 1 }, hill: 4, total: 4 });
  });
});
