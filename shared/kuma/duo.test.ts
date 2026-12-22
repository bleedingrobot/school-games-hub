import { describe, expect, it } from 'vitest';
import type { Seat } from '../duo/types';
import kuma, { F, groundOf, type KumaState, type KumaView } from './duo';
import { LEVELS, TREK } from './levels';
import { afterLevel, canPlay, HATS, mergeSaves, newSave, nextLevel, openLevels, readSave } from './save';

const start = (lv: number, bots: [boolean, boolean], seed = 5, who: [unknown, unknown] = [null, null]): KumaState =>
  kuma.start({ seed, setup: { lv }, bots, picks: [kuma.readPick({ who: who[0] }, 0, { lv }), kuma.readPick({ who: who[1] }, 1, { lv })] });
const look = (s: KumaState, seat: Seat = 0) => kuma.view(s, seat) as KumaView;
/** Both answer the campfire's two questions right. */
const answer = (s: KumaState) => {
  for (const seat of [0, 1] as const) for (const id of ['a', 'b']) kuma.boost(s, seat, { id, right: true, quick: false });
  while (s.q) kuma.tick(s, 50);
};

describe('Kuma & Tora', () => {
  it('can be finished by two computers on every level with every lantern, with small pictures, even from a saved copy', () => {
    LEVELS.forEach((level, i) => {
      let s = start(i + 1, [true, true]);
      let biggest = 0;
      for (let ms = 0; !kuma.over(s) && ms < 5 * 60_000; ms += 50) {
        kuma.tick(s, 50);
        if (ms % 1000) continue;
        biggest = Math.max(biggest, JSON.stringify(look(s)).length);
        if (ms % 9000 === 0) s = JSON.parse(JSON.stringify(s)) as KumaState;
      }
      expect(kuma.over(s)?.add?.[0], level.name).toMatchObject({ levels: 1, lamps: 3, stars: 3 });
      expect(biggest, level.name).toBeLessThan(600);
      // Nobody needs to be perfect for the fast star.
      expect(s.m.t, level.name).toBeLessThan(level.par * 1000 * 0.6);
    });
  }, 60_000);

  it('gives charms for right answers, and a charm brings a fallen animal back to safe ground', () => {
    const s = start(1, [false, false]);
    answer(s);
    expect(look(s).s[0][6]).toBe(4);
    const n = look(s).s[0][4];
    const l = groundOf(1, 5).l;
    const block = l.blocks.findIndex((b) => b.x0 === 260 && b.look === 'ground');
    kuma.input(s, 0, { n, p: [3000, 0], w: 1, f: F.ground | F.safe, b: block, h: 0 });
    kuma.input(s, 0, { n, p: [5000, -9000], w: 1, f: F.gone, b: -1, h: 0 });
    expect(look(s).s[0][3] & F.out).toBeTruthy();
    for (let i = 0; i < 25; i++) kuma.tick(s, 50);
    expect(look(s).at).toEqual([300, 0]);
    expect(look(s).s[0][6]).toBe(3);
    // A place from before the fall is too old to count.
    kuma.input(s, 0, { n, p: [90_000, 0], w: 1, f: F.ground, b: 0, h: 0 });
    expect(look(s).s[0][0]).toBe(3000);
  });

  it('gives each the animal they ask for, shrugs off junk, and the computer takes a seat over and gives it back', () => {
    const animals = (who: [unknown, unknown]) => look(start(3, [false, false], 5, who)).s.map((p) => p[9]);
    expect([animals([null, null]), animals([1, 0]), animals([null, 0]), animals([1, 1])]).toEqual([[0, 1], [1, 0], [1, 0], [1, 0]]);
    const s = start(3, [false, false]);
    answer(s);
    const was = JSON.stringify(look(s));
    const n = look(s).s[0][4];
    for (const junk of [null, 'win', {}, { k: 'float' }, { n, p: [1] }, { n, p: [NaN, 0], f: 1 }, { n: n + 1, p: [9000, 0], f: 1 }, [1, 2]]) kuma.input(s, 0, junk);
    expect(JSON.stringify(look(s))).toBe(was);
    kuma.computer(s, 0, true);
    kuma.computer(s, 1, true);
    for (let i = 0; i < 300; i++) kuma.tick(s, 50);
    const on = look(s).s[0][5];
    expect(on).toBeGreaterThan(0);
    kuma.computer(s, 0, false);
    const v = look(s);
    kuma.input(s, 0, { n: v.s[0][4], p: v.at.map((x) => x * 10), w: 1, f: F.ground, b: 0, h: 0 });
    expect(look(s).s[0][5]).toBe(on);
    expect(look(s).s[0][3] & F.bot).toBe(0);
  });

  it('ends a Lantern Trek when the clock runs out, and right answers give more time', () => {
    const alone = start(TREK, [false, false], 9);
    answer(alone);
    expect(look(alone).r).toBeGreaterThan(160_000);
    for (let i = 0; i < 4000 && !kuma.over(alone); i++) kuma.tick(alone, 50);
    expect(kuma.over(alone)?.best).toEqual([{ trek: 0 }, { trek: 0 }]);
    const team = start(TREK, [true, true], 9);
    for (let i = 0; i < 30_000 && !kuma.over(team); i++) kuma.tick(team, 50);
    expect(kuma.over(team)?.best?.[0].trek).toBeGreaterThan(8);
  });

  it('opens two new levels a day, keeps the best of two saves, and gives hats for stars', () => {
    const day = (today: string) => ({ today, unlimited: false, double: false });
    let s = openLevels(newSave(), day('2026-12-23'));
    for (let lv = 1; lv <= 3; lv++) s = openLevels(afterLevel(s, lv, { lamps: 3, stars: 3 }).save, day('2026-12-23'));
    expect(nextLevel(s)).toBe(0);
    s = openLevels(s, day('2026-12-24'));
    expect([nextLevel(s), s.open]).toEqual([4, 5]);
    const r = afterLevel(s, 4, { lamps: 1, stars: 2 });
    expect([r.mark, r.newStars, r.hats]).toEqual([5, 2, []]);
    expect(s.board).toEqual({ levels: 3, stars: 9, lamps: 9, trek: 0 });
    // A level finished with a friend further on stays open.
    const far = afterLevel(newSave(), 20, { lamps: 0, stars: 1 }).save;
    expect([canPlay(far, 20), canPlay(far, 21), canPlay(far, 19)]).toEqual([true, false, false]);
    expect(mergeSaves(far, r.save).board).toMatchObject({ levels: 5, stars: 12 });
    expect(readSave({ stars: 'no', hat: 9, open: -4, who: 7 })).toEqual(newSave());
    expect(HATS.at(-1)?.stars).toBeLessThanOrEqual(LEVELS.length * 3);
  });
});
