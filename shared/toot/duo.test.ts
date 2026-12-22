import { describe, expect, it } from 'vitest';
import type { Seat } from '../duo/types';
import toot, { MAX_SHIELDS, type TootState, type TootView } from './duo';
import { courseFor, LEVELS, WILD } from './levels';
import { placeRaft } from './raft';
import { afterLevel, canPlay, HATS, mergeSaves, newSave, nextLevel, openLevels, readSave } from './save';

const start = (lv: number, bots: [boolean, boolean], seed = 5): TootState => toot.start({ seed, setup: { lv }, bots, picks: [toot.readPick(null, 0, { lv }), toot.readPick(null, 1, { lv })] });
const look = (s: TootState, seat: Seat = 0) => toot.view(s, seat) as TootView;
const answer = (s: TootState, right = true) => {
  for (const seat of [0, 1] as const) for (const id of ['a', 'b']) toot.boost(s, seat, { id, right, quick: false });
  toot.tick(s, 50);
  while ((s.ready ?? 0) > 0) toot.tick(s, 50);
};

describe('Toot Together', () => {
  it('can be finished by two computer hippos on every level inside the clock star, with small pictures, even from a saved copy half way', () => {
    LEVELS.forEach((level, i) => {
      let s = start(i + 1, [true, true], 11);
      let biggest = 0;
      for (let ms = 0; !toot.over(s) && ms < 5 * 60_000; ms += 50) {
        toot.tick(s, 50);
        if (ms % 1000) continue;
        biggest = Math.max(biggest, JSON.stringify(look(s)).length);
        if (ms % 9000 === 0) s = JSON.parse(JSON.stringify(s)) as TootState;
      }
      expect(toot.over(s)?.add?.[0], level.name).toMatchObject({ levels: 1 });
      expect(biggest, level.name).toBeLessThan(600);
      expect(courseFor(i + 1, 1).ducks, level.name).toHaveLength(3);
    });
  }, 60_000);

  it('gives both pupils one lot of bubbles, and a bubble takes a hit', () => {
    const s = start(3, [false, false]);
    answer(s);
    expect(look(s).b).toBe(4);
    toot.boost(s, 0, { id: 'c', right: true, quick: false });
    toot.boost(s, 1, { id: 'd', right: false, quick: false });
    expect(look(s).b).toBe(5);
    for (let i = 0; i < 9; i++) toot.boost(s, 1, { id: `m${i}`, right: true, quick: false });
    expect(look(s).b).toBe(MAX_SHIELDS);
    // Onto the spiked bank on the right.
    const c = courseFor(3, 5);
    placeRaft(s, c, c.startS + 60, 0);
    for (let ms = 0; ms < 2000; ms += 50) {
      toot.input(s, 0, { g: 157, f: 1 });
      toot.input(s, 1, { g: 0, f: 0 });
      toot.tick(s, 50);
    }
    expect(look(s).b).toBe(MAX_SHIELDS - 1);
    expect(s.raft.pops).toBe(0);
  });

  it('needs both hippos: each pushes to its own side only, and one alone still gets forward', () => {
    const drift = (seat: Seat, g: number) => {
      const s = start(1, [false, false]);
      answer(s, false);
      const c = courseFor(1, 5);
      for (let i = 0; i < 12; i++) {
        toot.input(s, seat, { g, f: 1 });
        toot.tick(s, 50);
      }
      return { ahead: s.raft.s - c.spawnS, right: s.raft.z };
    };
    const quarter = 157;
    expect(drift(0, quarter).right).toBeGreaterThan(0.5);
    expect(drift(1, -quarter).right).toBeLessThan(-0.5);
    // The wrong side: it helps forward and doesn't push the other way.
    expect(Math.abs(drift(0, -quarter).right)).toBeLessThan(0.5);
    expect(drift(0, -quarter).ahead).toBeGreaterThan(0.5);
  });

  it('shrugs off junk, minds a sleeping hippo, and ends Wild River when the clock runs out', () => {
    const s = start(2, [false, false]);
    answer(s);
    const was = JSON.stringify(look(s));
    for (const junk of [null, 'win', [], { k: 'float' }, { k: 'win' }, { b: 7 }]) toot.input(s, 0, junk);
    toot.input(s, 0, { g: Number.NaN, f: 9 });
    expect(JSON.stringify(look(s))).toBe(was);
    for (let i = 0; i < 400; i++) toot.tick(s, 50);
    expect(look(s).h.map((h) => h[10])).toEqual([3, 3]);
    expect(s.raft.s).toBeGreaterThan(50);
    toot.input(s, 0, { g: 0, f: 1 });
    expect(look(s).h[0][10]).toBe(0);
    const run = (right: boolean) => {
      const w = start(WILD, [true, true], 7919);
      answer(w, right);
      for (let i = 0; i < 20_000 && !toot.over(w); i++) toot.tick(w, 50);
      return toot.over(w)?.best?.[0].wild ?? 0;
    };
    expect(run(true)).toBeGreaterThan(400);
  });

  it('opens two new levels a day, keeps the best of two saves, and gives hats for stars', () => {
    const day = (today: string) => ({ today, unlimited: false, double: false });
    let s = openLevels(newSave(), day('2026-12-23'));
    for (let lv = 1; lv <= 3; lv++) s = openLevels(afterLevel(s, lv, { ducks: 3, stars: 3 }).save, day('2026-12-23'));
    expect(nextLevel(s)).toBe(0);
    s = openLevels(s, day('2026-12-24'));
    expect([nextLevel(s), s.open]).toEqual([4, 5]);
    const r = afterLevel(s, 4, { ducks: 1, stars: 2 });
    expect([r.mark, r.newStars, r.hats]).toEqual([5, 2, []]);
    expect(s.board).toEqual({ levels: 3, stars: 9, ducks: 9, wild: 0 });
    const far = afterLevel(newSave(), 20, { ducks: 0, stars: 1 }).save;
    expect([canPlay(far, 20), canPlay(far, 21), canPlay(far, 19)]).toEqual([true, false, false]);
    expect(mergeSaves(far, r.save).board).toMatchObject({ levels: 5, stars: 12 });
    expect(readSave({ stars: 'no', hat: 9, open: -4 })).toEqual(newSave());
    expect(HATS.at(-1)?.stars).toBeLessThanOrEqual(LEVELS.length * 3);
  });
});
