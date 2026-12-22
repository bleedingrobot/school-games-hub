import { describe, expect, it } from 'vitest';
import type { Seat } from '../duo/types';
import { COURSES, LONG } from './courses';
import tandem, { MAX_TURBOS, type TandemState, type TandemView } from './duo';
import { afterCourse, afterRoad, canPlay, CARS, mergeSaves, newSave, nextCourse, openCourses, readSave } from './save';

const start = (lv: number, bots: [boolean, boolean], seed = 5): TandemState =>
  tandem.start({ seed, setup: { lv }, bots, picks: [tandem.readPick(null, 0, { lv }), tandem.readPick(null, 1, { lv })] });
const look = (s: TandemState, seat: Seat = 0) => tandem.view(s, seat) as TandemView;
/** Both answer the pit stop's two questions right. */
const answer = (s: TandemState) => {
  for (const seat of [0, 1] as const) for (const id of ['a', 'b']) tandem.boost(s, seat, { id, right: true, quick: false });
  while (s.q) tandem.tick(s, 50);
};
const run = (s: TandemState, ms: number) => {
  for (let i = 0; i < ms && !tandem.over(s); i += 50) tandem.tick(s, 50);
};

describe('Tandem Drift', () => {
  it('can be finished by two computers on every track with every star, with small pictures, even picked up from a saved copy', () => {
    COURSES.forEach((course, i) => {
      let s = start(i + 1, [true, true]);
      let biggest = 0;
      for (let ms = 0; !tandem.over(s) && ms < 5 * 60_000; ms += 50) {
        tandem.tick(s, 50);
        if (ms % 1000) continue;
        biggest = Math.max(biggest, JSON.stringify(look(s)).length);
        if (ms % 9000 === 0) s = JSON.parse(JSON.stringify(s)) as TandemState;
      }
      expect(tandem.over(s)?.add?.[0], course.name).toMatchObject({ courses: 1, wheels: 3, stars: 3 });
      expect(biggest, course.name).toBeLessThan(600);
      // Nobody needs to be perfect for the fast star.
      expect(s.t, course.name).toBeLessThan(course.par * 1000 * 0.85);
    });
  }, 60_000);

  it('drives the car from both halves: only the wheel steers, only the pedals go, and a swap changes them over', () => {
    const s = start(1, [false, false]);
    expect(look(s).q).toBeTruthy();
    answer(s);
    expect(look(s).tb).toBe(7);
    const { w } = look(s);
    const p: Seat = w ? 0 : 1;
    tandem.input(s, w, { n: 1, s: 0, g: 1, b: 0, d: 0 });
    run(s, 1000);
    expect(s.car.vz).toBeCloseTo(0);
    tandem.input(s, p, { n: 1, s: 100, g: 1, b: 0, d: 0 });
    run(s, 1000);
    expect(s.car.vz).toBeGreaterThan(5);
    expect(s.car.h).toBeCloseTo(look(s).c[6] / 1000);
    expect(s.car.st).toBe(0);
    tandem.input(s, w, { k: 'turbo' });
    expect([look(s).tb, s.car.boost > 0]).toEqual([6, true]);
    tandem.input(s, p, { k: 'swap' });
    expect(look(s).w).toBe(w);
    tandem.input(s, w, { k: 'swap' });
    expect(look(s).w).toBe(p);
    for (const seat of [w, p]) tandem.input(s, seat, { n: 2, s: 0, g: 0, b: 1, d: 0 });
    // Falling a few times in one place brings the tow truck.
    expect(look(s).tow).toBeUndefined();
    for (let i = 0; i < 3; i++) {
      Object.assign(s.car, { y: -50, air: true });
      run(s, 1500);
    }
    expect(look(s).tow).toBe(1);
    const { p: part } = look(s);
    tandem.input(s, w, { k: 'tow' });
    expect(look(s).p).toBe(part + 1);
  });

  it('shrugs off junk, and the computer takes a half over and gives it back, also while its pupil thinks', () => {
    const s = start(3, [false, false]);
    answer(s);
    const was = JSON.stringify(look(s));
    for (const junk of [null, 'win', {}, { k: 'tow' }, { k: 'fly' }, { n: 'x', s: 1 }, { n: -4, s: 100 }, [1, 2]]) tandem.input(s, 0, junk);
    expect(JSON.stringify(look(s))).toBe(was);
    tandem.input(s, 0, { n: 9, s: 1e9, g: 7, b: '1', d: null });
    expect(look(s).u[0]).toEqual([100, 0]);
    tandem.computer(s, 0, true);
    tandem.input(s, 1, { k: 'think', on: 1 });
    run(s, 15_000);
    const on = look(s).c[13];
    expect(on).toBeGreaterThan(50);
    // A right answer is a turbo, and never more than the tank holds.
    for (let i = 0; i < 9; i++) tandem.boost(s, 1, { id: `t${i}`, right: true, quick: false });
    expect(look(s).tb).toBe(MAX_TURBOS);
    tandem.input(s, 1, { k: 'think', on: 0 });
    tandem.computer(s, 0, false);
    expect(look(s).u).toEqual([[0, 0], [0, 0]]);
    tandem.input(s, 0, { n: 10, s: -50, g: 0, b: 0, d: 0 });
    expect(look(s).u[0]).toEqual([-50, 0]);
  });

  it('ends the Long Road when the clock runs out, and good driving goes much further', () => {
    const alone = start(LONG, [false, false], 9);
    answer(alone);
    run(alone, 200_000);
    expect(tandem.over(alone)?.best?.[0].road).toBeLessThan(40);
    const team = start(LONG, [true, true], 9);
    run(team, 1_500_000);
    expect(tandem.over(team)?.best?.[0].road).toBeGreaterThan(2000);
  });

  it('opens two new tracks a day, keeps the best of two saves, and gives cars for stars', () => {
    const day = (today: string) => ({ today, unlimited: false, double: false });
    let s = openCourses(newSave(), day('2026-12-23'));
    for (let lv = 1; lv <= 3; lv++) s = openCourses(afterCourse(s, lv, { wheels: 3, ms: 40_000 }).save, day('2026-12-23'));
    expect(nextCourse(s)).toBe(0);
    s = openCourses(s, day('2026-12-24'));
    expect([nextCourse(s), s.open]).toEqual([4, 5]);
    const r = afterCourse(s, 4, { wheels: 1, ms: 40_000 });
    expect([r.mark, r.cars]).toEqual([5, []]);
    expect(s.board).toEqual({ courses: 3, stars: 9, road: 0, fast: 40_000 });
    expect(afterCourse(s, 1, { wheels: 0, ms: 39_000 })).toMatchObject({ best: true, save: { board: { fast: 39_000 } } });
    // A track finished with a friend further on stays open.
    const far = afterRoad(afterCourse(newSave(), 20, { wheels: 0, ms: 3e6 }).save, 1234);
    expect([canPlay(far, 20), canPlay(far, 21), canPlay(far, 19)]).toEqual([true, false, false]);
    expect(mergeSaves(far, r.save).board).toEqual({ courses: 5, stars: 12, road: 1234, fast: 40_000 });
    expect(readSave({ stars: 'no', car: 9, open: -4, board: 3 })).toEqual(newSave());
    expect(readSave(JSON.parse(JSON.stringify(r.save)))).toEqual(r.save);
    expect(CARS.at(-1)?.stars).toBeLessThanOrEqual(COURSES.length * 3);
  });
});
