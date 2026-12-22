import { describe, expect, it } from 'vitest';
import type { Seat } from '../duo/types';
import tied, { simOf, type TiedState, type TiedView } from './duo';
import { LEVELS, RUSH, worldFor } from './levels';
import { step, T } from './physics';
import { think } from './pilot';
import { afterLevel, canPlay, mergeSaves, newSave, nextLevel, openLevels, readSave, ROPES } from './save';

const start = (lv: number, bots: [boolean, boolean], seed = 5): TiedState =>
  tied.start({ seed, setup: { lv }, bots, picks: [tied.readPick(null, 0, { lv }), tied.readPick(null, 1, { lv })] });
const look = (s: TiedState, seat: Seat = 0) => tied.view(s, seat) as TiedView;
/** Both answer the gate's two questions right. */
const answer = (s: TiedState) => {
  for (const seat of [0, 1] as const) for (const id of ['a', 'b']) tied.boost(s, seat, { id, right: true, quick: false });
  while (s.q) tied.tick(s, 50);
};

describe('Tied Together', () => {
  it('can be finished by two helpers on every level, with small pictures, even picked up from a saved copy half way', () => {
    LEVELS.forEach((level, i) => {
      let s = start(i + 1, [true, true]);
      let biggest = 0;
      for (let ms = 0; !tied.over(s) && ms < 5 * 60_000; ms += 50) {
        tied.tick(s, 50);
        if (ms % 1000) continue;
        biggest = Math.max(biggest, JSON.stringify(look(s)).length);
        if (ms % 9000 === 0) s = JSON.parse(JSON.stringify(s)) as TiedState;
      }
      expect(tied.over(s)?.add?.[0], level.name).toMatchObject({ levels: 1 });
      expect([level.name, s.lifts]).toEqual([level.name, 0]);
      expect(biggest, level.name).toBeLessThan(600);
      // Nobody needs to be perfect for the fast star.
      expect((s.sim.n / 60) * 1.3, level.name).toBeLessThan(level.par);
    });
  }, 60_000);

  it('runs the same in the page as in the room, from any picture on', () => {
    const s = start(12, [true, true]);
    for (let i = 0; s.q || s.at < 1; i++) if (i < 9000) tied.tick(s, 50); else throw new Error('never started');
    const w = worldFor(12, 5);
    const page = simOf(JSON.parse(JSON.stringify(look(s))) as TiedView, null);
    const at = s.at;
    for (let i = 0; i < 20; i++) {
      tied.tick(s, 50);
      while (page.n < s.sim.n) step(w, page, [think(w, page, 0, at), think(w, page, 1, at)]);
      s.sim.p.forEach((b, r) => expect(Math.hypot(b.x - page.p[r].x, b.y - page.p[r].y)).toBeLessThan(3));
    }
  });

  it('gives the team balloons for right answers, one brings a fallen player back, and with none both go to the flag', () => {
    const s = start(2, [false, false]);
    expect(look(s).q).toBeTruthy();
    answer(s);
    expect(look(s).bal).toBe(6);
    const drop = () => {
      Object.assign(s.sim.p[0], { x: 5 * T, y: s.sim.p[1].y, vx: 0, vy: 0 });
      Object.assign(s.sim.p[1], { x: 7 * T, y: 40 * T, vx: 0, vy: 0, g: 0 });
      tied.tick(s, 50);
    };
    tied.tick(s, 50);
    drop();
    expect([look(s).bal, look(s).oo, s.sim.p[1].out > 0, s.sim.p[0].out]).toEqual([5, 1, true, 0]);
    for (let i = 0; i < 30; i++) tied.tick(s, 50);
    expect(Math.abs(s.sim.p[1].x - 5 * T)).toBeLessThan(2.2 * T);
    s.balloons = 0;
    drop();
    expect(s.sim.p.every((b) => b.out > 0)).toBe(true);
    drop();
  });

  it('shrugs off junk, plays the buttons a device sends, and the helper takes a seat over and gives it back', () => {
    const s = start(1, [false, false]);
    answer(s);
    const was = JSON.stringify(look(s));
    for (const junk of [null, 'win', {}, { k: 'lift' }, { k: 5 }, { i: 1, k: NaN, b: 'x' }, { i: 'a', k: 1, b: 2 }, [1, 2]]) tied.input(s, 0, junk);
    expect(JSON.stringify(look(s))).toBe(was);
    const x = s.sim.p[0].x;
    tied.input(s, 0, { i: 1, k: s.sim.n + 1, b: 2 });
    tied.input(s, 1, { i: 1, k: s.sim.n + 1, b: 2 });
    // A message from before the last one is too old to count.
    tied.input(s, 0, { i: 1, k: s.sim.n + 1, b: 1 });
    for (let i = 0; i < 20; i++) tied.tick(s, 50);
    expect(s.sim.p[0].x).toBeGreaterThan(x + 2 * T);
    for (const seat of [0, 1] as const) tied.computer(s, seat, true);
    for (let i = 0; i < 300; i++) tied.tick(s, 50);
    expect(s.at).toBeGreaterThan(0);
    tied.computer(s, 0, false);
    expect(look(s).s[0][3]).toBe(0);
  });

  it('ends a Rope Rush when the clock runs out, and right answers give more time', () => {
    const alone = start(RUSH, [false, false], 9);
    answer(alone);
    expect(look(alone).r).toBeGreaterThan(90_000);
    for (let i = 0; i < 4000 && !tied.over(alone); i++) tied.tick(alone, 50);
    expect(tied.over(alone)?.best).toEqual([{ rush: 0 }, { rush: 0 }]);
    const team = start(RUSH, [true, true], 9);
    for (let i = 0; i < 30_000 && !tied.over(team); i++) tied.tick(team, 50);
    expect(tied.over(team)?.best?.[0].rush).toBeGreaterThan(12);
  });

  it('opens two new levels a day, keeps the best of two saves, and gives ropes for stars', () => {
    const day = (today: string) => ({ today, unlimited: false, double: false });
    let s = openLevels(newSave(), day('2026-12-23'));
    for (let lv = 1; lv <= 3; lv++) s = openLevels(afterLevel(s, lv, { beads: 3, stars: 3, tenths: 200 + lv }).save, day('2026-12-23'));
    expect(nextLevel(s)).toBe(0);
    s = openLevels(s, day('2026-12-24'));
    expect([nextLevel(s), s.open]).toEqual([4, 5]);
    const r = afterLevel(s, 4, { beads: 1, stars: 2, tenths: 90 });
    expect([r.mark, r.newStars, r.ropes]).toEqual([5, 2, []]);
    expect(s.board).toEqual({ levels: 3, stars: 9, beads: 9, rush: 0, first: 201 });
    // A level finished with a friend further on stays open.
    const far = afterLevel(newSave(), 20, { beads: 0, stars: 1, tenths: 900 }).save;
    expect([canPlay(far, 20), canPlay(far, 21), canPlay(far, 19)]).toEqual([true, false, false]);
    expect(mergeSaves(far, r.save).board).toMatchObject({ levels: 5, stars: 12, first: 201 });
    expect(readSave({ stars: 'no', rope: 9, open: -4 })).toEqual(newSave());
    expect(ROPES.at(-1)?.stars).toBeLessThanOrEqual(LEVELS.length * 3);
  });
});
