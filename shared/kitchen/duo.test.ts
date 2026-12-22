import { describe, expect, it } from 'vitest';
import type { Seat } from '../duo/types';
import kitchen, { type KitchenView } from './duo';
import { combosFor, RECIPES, without } from './food';
import { floorOf } from './floor';
import { LEVELS, RUSH } from './levels';
import { afterGo, canPlay, HATS, mergeSaves, newSave, nextLevel, openLevels, readSave, TOOLS } from './save';
import type { KitchenState } from './state';

const start = (lv: number, bots: [boolean, boolean], seed = 5): KitchenState =>
  kitchen.start({ seed, setup: { lv }, bots, picks: [kitchen.readPick(null, 0, { lv }), kitchen.readPick(null, 1, { lv })] });
const look = (s: KitchenState, seat: Seat = 0) => kitchen.view(s, seat) as KitchenView;
/** This seat answers the break's two questions. */
const answer = (s: KitchenState, seat: Seat, right = true) => ['a', 'b'].forEach((id) => kitchen.boost(s, seat, { id, right, quick: false }));

describe('Kitchen Sync', () => {
  it('lets one chef win a star in every kitchen while a mate stands still, with small pictures, even from a saved copy half way', () => {
    LEVELS.forEach((level, i) => {
      // Everything on the menu can be made from what is there.
      const f = floorOf(i + 1);
      const boxes = Object.values(f.box);
      const combos = combosFor(level.menu);
      const made = (tok: string): boolean => {
        const c = combos.find((x) => x.out === tok);
        return c ? !!f.find[c.tool] && c.in.every(made) : boxes.includes(tok.replace('+', '')) && (!tok.endsWith('+') || !!f.find.B);
      };
      for (const r of level.menu) expect(RECIPES[r].needs.every(made), `${level.name}: ${r}`).toBe(true);

      let s = start(i + 1, [false, true]);
      let biggest = 0;
      for (let ms = 0; !kitchen.over(s) && ms < 6 * 60_000; ms += 100) {
        if (s.q && !s.q.answered[0]) answer(s, 0, false);
        kitchen.tick(s, 100);
        if (ms % 1000) continue;
        biggest = Math.max(biggest, JSON.stringify(look(s)).length);
        if (ms % 9000 === 0) s = JSON.parse(JSON.stringify(s)) as KitchenState;
      }
      // The working chef (the second here) wins it; the pupil who only watched gets no stars.
      expect(kitchen.over(s)?.add?.[1].stars, level.name).toBeGreaterThan(0);
      expect(kitchen.over(s)?.add?.[0].stars, level.name).toBe(0);
      expect(biggest, level.name).toBeLessThan(600);
    });
  }, 60_000);

  it('makes a salad by hand: fetch, chop, plate and serve, with zest for right answers', () => {
    const s = start(1, [false, false]);
    answer(s, 0);
    answer(s, 1);
    // It stays long enough to read how the last answer went.
    kitchen.tick(s, 100);
    expect(s.q).toBeTruthy();
    for (let i = 0; i < 12; i++) kitchen.tick(s, 100);
    expect(s.q).toBeNull();
    expect(look(s).s[0][5]).toBe(3);
    const n = look(s).s[0][7];
    const f = floorOf(1);
    /** Stands under (or over) a bench on the top (or bottom) wall and uses it. */
    const at = (cell: number) => kitchen.input(s, 0, { n, p: [(cell % 13) * 100 + 50, cell < 13 ? 150 : 550], u: cell });
    const box = (food: string) => Number(Object.keys(f.box).find((c) => f.box[Number(c)] === food));
    for (const [i, food] of ['le', 'to'].entries()) {
      at(box(food));
      at(f.find.B[i]);
      for (let k = 0; k < 20; k++) kitchen.tick(s, 100);
      expect(s.on[f.find.B[i]]).toBe(`${food}+`);
    }
    // Still raw, wrong and empty-handed goes come to nothing.
    at(f.find.W[0]);
    expect(s.served).toBe(0);
    at(f.find.P[0]);
    at(f.find.B[0]);
    at(f.find.B[1]);
    expect(look(s).s[0][3]).toBe('@le+,to+');
    at(f.find.W[0]);
    expect([s.served, s.chefs[0].served, s.chefs[0].hold]).toEqual([1, 1, '']);
    expect(s.points).toBeGreaterThanOrEqual(RECIPES.salad.points);
  });

  it('shrugs off junk, and the computer takes a chef over and gives it back', () => {
    const s = start(4, [false, false]);
    answer(s, 0);
    answer(s, 1);
    kitchen.tick(s, 100);
    const was = JSON.stringify(look(s));
    const n = look(s).s[0][7];
    for (const junk of [null, 'win', {}, { u: 2 }, { n, u: 2 }, { n, u: -1 }, { n, u: 1e9 }, { n, p: [0, 0] }, { n, p: [NaN, 1] }, { n, p: ['1', 2] }, { n: n + 1, p: [250, 150], u: 2 }, [1]]) kitchen.input(s, 0, junk);
    expect(JSON.stringify(look(s))).toBe(was);
    kitchen.computer(s, 0, true);
    for (let i = 0; i < 400; i++) kitchen.tick(s, 100);
    expect(s.chefs[0].served + s.chefs[1].served).toBeGreaterThan(0);
    kitchen.computer(s, 0, false);
    const v = look(s).s[0];
    kitchen.input(s, 0, { n, p: [150, 150] });
    expect(look(s).s[0].slice(0, 2)).toEqual(v.slice(0, 2));
    kitchen.input(s, 0, { n: v[7], p: [150, 150] });
    expect(look(s).s[0].slice(0, 2)).toEqual([150, 150]);
  });

  it('ends every Dinner Rush, sooner with nobody cooking, and right answers wind the clock back up', () => {
    const alone = start(RUSH, [false, false], 9);
    answer(alone, 0);
    answer(alone, 1);
    for (let i = 0; i < 2000 && !kitchen.over(alone); i++) kitchen.tick(alone, 100);
    expect(kitchen.over(alone)?.best).toEqual([{ rush: 0 }, { rush: 0 }]);
    const team = start(RUSH, [true, true], 9);
    for (let i = 0; i < 9000 && !kitchen.over(team); i++) kitchen.tick(team, 100);
    expect(kitchen.over(team)?.best?.[0].rush).toBeGreaterThan(10);
  });

  it('opens two new kitchens a day, keeps the best of two saves, and gives hats and tools for stars', () => {
    const day = (today: string) => ({ today, unlimited: false, double: false });
    const go = { stars: 3, points: 900, meals: 9 };
    let s = openLevels(newSave(), day('2026-12-23'));
    for (let lv = 1; lv <= 3; lv++) s = openLevels(afterGo(s, lv, go).save, day('2026-12-23'));
    expect(nextLevel(s)).toBe(0);
    s = openLevels(s, day('2026-12-24'));
    expect([nextLevel(s), s.open]).toEqual([4, 5]);
    // No star: nothing opens, but the meals still count.
    const poor = afterGo(s, 4, { stars: 0, points: 50, meals: 1 });
    expect([canPlay(poor.save, 5), poor.save.board]).toEqual([false, { levels: 3, stars: 9, rush: 0, meals: 28 }]);
    expect([afterGo(s, 4, go).hats, afterGo(s, 4, go).tools]).toEqual([[], [2]]);
    const far = afterGo(newSave(), 20, { ...go, stars: 1 }).save;
    expect([canPlay(far, 20), canPlay(far, 21), canPlay(far, 19)]).toEqual([true, false, false]);
    expect(mergeSaves(far, s).board).toMatchObject({ levels: 4, stars: 10, meals: 27 });
    expect(readSave({ stars: 'no', hat: 9, tool: 5, open: -4 })).toEqual(newSave());
    for (const list of [HATS, TOOLS]) expect(list.at(-1)?.stars).toBeLessThanOrEqual(LEVELS.length * 3);
    expect(without(['a', 'a', 'b'], ['a'])).toEqual(['a', 'b']);
  });
});
