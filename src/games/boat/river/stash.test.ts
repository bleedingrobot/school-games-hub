import { describe, expect, it } from 'vitest';
import { LEVELS, STAR_LANTERNS, starsFor } from './levels';
import { FLAGS, LOOKS, WAKES, afterStorm, afterVoyage, nzToday, readStash, writeStash } from './stash';

describe('Paper Boat save and voyages', () => {
  it('keeps an old save (from before voyages) and fills in the new parts', () => {
    const s = readStash(JSON.stringify({ lanterns: 120, best: 900, sails: 4, longest: 80, looks: ['sky', 'nope'], wear: 'sky' }));
    expect(s).toMatchObject({ lanterns: 120, best: 900, looks: ['sky'], wear: 'sky', pearls: 0, flags: [], wakes: [], voyages: {}, open: 1, openedOn: '' });
    expect(readStash(writeStash(s))).toEqual(s);
    expect(readStash('not json').open).toBe(1);
  });

  it('opens one new voyage a NZ day, once the newest is reached', () => {
    let s = readStash(null);
    const run = { stars: 1, lanterns: 20, seconds: 60 };
    const a = afterVoyage(s, 1, run, '2026-12-19');
    expect(a).toMatchObject({ opened: true, tomorrow: false, pay: 20 + STAR_LANTERNS });
    s = a.stash;
    expect(s.open).toBe(2);
    const b = afterVoyage(s, 2, run, '2026-12-19');
    expect(b).toMatchObject({ opened: false, tomorrow: true });
    expect(b.stash.open).toBe(2);
    const c = afterVoyage(b.stash, 2, run, '2026-12-20');
    expect(c.opened).toBe(true);
    expect(c.stash.open).toBe(3);
    // An old voyage never opens one.
    expect(afterVoyage(c.stash, 1, run, '2026-12-21').opened).toBe(false);
  });

  it('pays lanterns past the best and new stars only, so replays cannot farm lanterns', () => {
    const first = afterVoyage(readStash(null), 1, { stars: 2, lanterns: 30, seconds: 50 }, '2026-12-19');
    expect(first.pay).toBe(30 + 2 * STAR_LANTERNS);
    const same = afterVoyage(first.stash, 1, { stars: 2, lanterns: 30, seconds: 50 }, '2026-12-19');
    expect(same.pay).toBe(0);
    const better = afterVoyage(same.stash, 1, { stars: 3, lanterns: 36, seconds: 50 }, '2026-12-19');
    expect(better).toMatchObject({ pay: 6 + STAR_LANTERNS, newStars: 1 });
    expect(better.stash.voyages['1']).toEqual({ stars: 3, lanterns: 36 });
  });

  it('gives Storm runs pearls, never lanterns', () => {
    const s = afterStorm(readStash(JSON.stringify({ lanterns: 5 })), { score: 400, lanterns: 12, seconds: 70 });
    expect(s).toMatchObject({ lanterns: 5, pearls: 12, best: 400 });
  });

  it('stars: the harbour, most of the lanterns, no bumps', () => {
    expect(starsFor({ caught: 0, spawned: 40, bumps: 3 })).toBe(1);
    expect(starsFor({ caught: 19, spawned: 40, bumps: 1 })).toBe(2);
    expect(starsFor({ caught: 20, spawned: 40, bumps: 2 })).toBe(2);
    expect(starsFor({ caught: 20, spawned: 40, bumps: 1 })).toBe(3);
  });

  it('has 15 voyages in order, getting longer, and unique shop ids', () => {
    expect(LEVELS.map((l) => l.n)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    for (let i = 1; i < LEVELS.length; i++) expect(LEVELS[i].length).toBeGreaterThanOrEqual(LEVELS[i - 1].length);
    for (const list of [LOOKS, FLAGS, WAKES]) expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
    expect(nzToday(new Date('2026-12-18T12:00:00Z'))).toBe('2026-12-19');
  });
});
