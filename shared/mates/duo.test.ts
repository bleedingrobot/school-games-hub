import { describe, expect, it } from 'vitest';
import type { Seat } from '../duo/types';
import mates, { F, type MatesState, type MatesView } from './duo';
import { LEVELS, RUSH } from './levels';
import { afterLevel, canPlay, HATS, mergeSaves, newSave, nextLevel, openLevels, readSave } from './save';

const start = (lv: number, bots: [boolean, boolean], seed = 5): MatesState =>
  mates.start({ seed, setup: { lv }, bots, picks: [mates.readPick(null, 0, { lv }), mates.readPick(null, 1, { lv })] });
const look = (s: MatesState, seat: Seat = 0) => mates.view(s, seat) as MatesView;
/** Both answer the gate's two questions right. */
const answer = (s: MatesState) => {
  for (const seat of [0, 1] as const) for (const id of ['a', 'b']) mates.boost(s, seat, { id, right: true, quick: false });
  while (s.q) mates.tick(s, 50);
};

describe('Magnet Mates', () => {
  it('can be finished by two robots on every level, with small pictures, even picked up from a saved copy half way', () => {
    LEVELS.forEach((level, i) => {
      let s = start(i + 1, [true, true]);
      let biggest = 0;
      for (let ms = 0; !mates.over(s) && ms < 5 * 60_000; ms += 50) {
        mates.tick(s, 50);
        if (ms % 1000) continue;
        biggest = Math.max(biggest, JSON.stringify(look(s)).length);
        if (ms % 9000 === 0) s = JSON.parse(JSON.stringify(s)) as MatesState;
      }
      expect(mates.over(s)?.add?.[0], level.name).toMatchObject({ levels: 1 });
      expect(biggest, level.name).toBeLessThan(600);
      // Nobody needs to be perfect for the fast star.
      expect(s.t, level.name).toBeLessThan(level.par * 1000 * 0.75);
    });
  }, 60_000);

  it('gives bubbles for right answers, and a bubble brings a fallen robot back to safe ground', () => {
    const s = start(1, [false, false]);
    answer(s);
    expect(look(s).s[0][7]).toBe(4);
    const n = look(s).s[0][5];
    mates.input(s, 0, { n, p: [0, 0, 760], w: 0, f: F.ground | F.safe, b: 0 });
    mates.input(s, 0, { n, p: [0, -900, 900], w: 0, f: F.gone, b: -1 });
    expect(look(s).s[0][4] & F.out).toBeTruthy();
    for (let i = 0; i < 25; i++) mates.tick(s, 50);
    expect(look(s).at).toEqual([0, 0, 7.6]);
    expect(look(s).s[0][7]).toBe(3);
    // A place from before the fall is too old to count.
    mates.input(s, 0, { n, p: [0, 0, 99_900], w: 0, f: F.ground, b: 0 });
    expect(look(s).s[0][2]).toBe(760);
  });

  it('shrugs off junk, and the helper takes a seat over and gives it back', () => {
    const s = start(3, [false, false]);
    answer(s);
    const was = JSON.stringify(look(s));
    const n = look(s).s[0][5];
    for (const junk of [null, 'win', {}, { k: 'float' }, { n, p: [1, 2] }, { n, p: [NaN, 0, 0], f: 1 }, { n: n + 1, p: [0, 0, 9000], f: 1 }, [1, 2]]) mates.input(s, 0, junk);
    expect(JSON.stringify(look(s))).toBe(was);
    mates.computer(s, 0, true);
    mates.computer(s, 1, true);
    for (let i = 0; i < 600; i++) mates.tick(s, 50);
    const on = look(s).s[0][6];
    expect(on).toBeGreaterThan(0);
    mates.computer(s, 0, false);
    const v = look(s);
    mates.input(s, 0, { n: v.s[0][5], p: v.at.map((x) => x * 100), w: 0, f: F.ground, b: 0 });
    expect(look(s).s[0][6]).toBe(on);
    expect(look(s).s[0][4] & F.bot).toBe(0);
  });

  it('ends a Mate Rush when the clock runs out, and right answers give more time', () => {
    const alone = start(RUSH, [false, false], 9);
    answer(alone);
    expect(look(alone).r).toBeGreaterThan(140_000);
    for (let i = 0; i < 4000 && !mates.over(alone); i++) mates.tick(alone, 50);
    expect(mates.over(alone)?.best).toEqual([{ rush: 0 }, { rush: 0 }]);
    const team = start(RUSH, [true, true], 9);
    for (let i = 0; i < 30_000 && !mates.over(team); i++) mates.tick(team, 50);
    expect(mates.over(team)?.best?.[0].rush).toBeGreaterThan(8);
  });

  it('opens two new levels a day, keeps the best of two saves, and gives hats for stars', () => {
    const day = (today: string) => ({ today, unlimited: false, double: false });
    let s = openLevels(newSave(), day('2026-12-23'));
    for (let lv = 1; lv <= 3; lv++) s = openLevels(afterLevel(s, lv, { bolts: 3, stars: 3 }).save, day('2026-12-23'));
    expect(nextLevel(s)).toBe(0);
    s = openLevels(s, day('2026-12-24'));
    expect([nextLevel(s), s.open]).toEqual([4, 5]);
    const r = afterLevel(s, 4, { bolts: 1, stars: 2 });
    expect([r.mark, r.newStars, r.hats]).toEqual([5, 2, []]);
    expect(s.board).toEqual({ levels: 3, stars: 9, bolts: 9, rush: 0 });
    // A level finished with a friend further on stays open.
    const far = afterLevel(newSave(), 20, { bolts: 0, stars: 1 }).save;
    expect([canPlay(far, 20), canPlay(far, 21), canPlay(far, 19)]).toEqual([true, false, false]);
    expect(mergeSaves(far, r.save).board).toMatchObject({ levels: 5, stars: 12 });
    expect(readSave({ stars: 'no', hat: 9, open: -4 })).toEqual(newSave());
    expect(HATS.at(-1)?.stars).toBeLessThanOrEqual(LEVELS.length * 3);
  });
});
