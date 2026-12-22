import { describe, expect, it } from 'vitest';
import heist, { FULL_BONUS, hasBit, ZOOM_MS, type HeistState, type HeistView } from './duo';
import { fieldOf, FULL, reach, segAt } from './field';
import { LEVELS, RAID } from './levels';
import { afterLevel, canPlay, HATS, mergeSaves, newSave, nextLevel, openLevels, readSave } from './save';

const start = (lv: number, bots: [boolean, boolean], seed = 5, e = 0): HeistState =>
  heist.start({ seed, setup: { lv, e }, bots, picks: [heist.readPick(null, 0, { lv }), heist.readPick(null, 1, { lv })] });
const look = (s: HeistState) => heist.view(s, 0) as HeistView;
const run = (s: HeistState, ms: number) => {
  for (let i = 0; i < ms && !heist.over(s); i += 50) heist.tick(s, 50);
  return s;
};
/** Both answer the break's two questions right. */
const answer = (s: HeistState) => {
  for (const seat of [0, 1] as const) for (const id of ['a', 'b']) heist.boost(s, seat, { id, right: true, quick: false });
  while (s.q) heist.tick(s, 50);
};

describe('Carrot Heist', () => {
  it('two computers fill every hamper, with small pictures, even picked up from a saved copy half way', () => {
    LEVELS.forEach((l, i) => {
      let s = start(i + 1, [true, true]);
      let biggest = 0;
      for (let ms = 0; !heist.over(s) && ms < 5 * 60_000; ms += 50) {
        heist.tick(s, 50);
        if (ms % 1000) continue;
        biggest = Math.max(biggest, JSON.stringify(look(s)).length);
        if (ms % 9000 === 0) s = JSON.parse(JSON.stringify(s)) as HeistState;
      }
      expect(heist.over(s)?.add?.[0], l.name).toMatchObject({ levels: 1 });
      expect(biggest, l.name).toBeLessThan(600);
    });
  }, 60_000);

  it('the computer waits for a pupil who is not playing, so no garden is won while they do nothing', () => {
    LEVELS.forEach((l, i) => {
      const s = start(i + 1, [false, true]);
      answer(s);
      run(s, 5 * 60_000);
      expect(heist.over(s)?.add?.[0], l.name).not.toMatchObject({ levels: 1 });
      expect(s.reached, l.name).toBeNull();
    });
  }, 60_000);

  it('lets a rabbit with a full basket get from every carrot to every other, and home', () => {
    LEVELS.forEach((l, i) => {
      const f = fieldOf(i + 1);
      const spots = [...l.beds, l.giant, ...(l.shed ? [l.shed.plate] : [])];
      // From the burrow to each spot, and back again, with the shed's door open.
      const home = segAt(f, l.burrows[0], 442);
      const out = reach(f, home, l.burrows[0], true, true);
      for (const [x, y] of spots) {
        const seg = segAt(f, x, y);
        expect(seg, `${l.name} ${x},${y}`).toBeGreaterThanOrEqual(0);
        expect(out.cost[seg], `${l.name} to ${x},${y}`).toBeLessThan(1e6);
        expect(reach(f, seg, x, true, true).cost[home], `${l.name} home from ${x},${y}`).toBeLessThan(1e6);
      }
    });
  });

  it('a pupil picks, carries, banks, sips and zooms, junk does nothing, and the computer takes a seat over and gives it back', () => {
    const s = start(1, [false, false]);
    answer(s);
    const l = LEVELS[0];
    const juice = look(s).s[0][6];
    for (const junk of [null, 'win', {}, { n: 0 }, { n: 99, p: [1, 1] }, { n: look(s).s[0][12], p: [NaN, 3] }, [1], { stop: 1 }, { n: look(s).s[0][12], p: [5, 442], c: [['b', 0], ['zz', 1], 7] }]) heist.input(s, 0, junk);
    expect(look(s).s[0][4]).toBe(0);
    l.beds.slice(0, FULL).forEach(([x, y], i) => heist.input(s, 0, { n: look(s).s[0][12], p: [x, y], d: 1, g: 1, c: [['b', i], ['b', i]] }));
    expect(look(s).s[0][4]).toBe(Math.min(FULL, l.beds.length));
    expect(hasBit(look(s).b, 0)).toBe(false);
    heist.input(s, 0, { n: look(s).s[0][12], p: [l.burrows[0], 442], d: 1, g: 1, z: 1, c: [['h', 0]] });
    expect(look(s).k[0]).toBe(l.beds.length >= FULL ? FULL + FULL_BONUS : l.beds.length);
    expect([look(s).s[0][6], look(s).s[0][7]]).toEqual([juice - 1, ZOOM_MS / 100]);
    const left = look(s).k[2];
    heist.boost(s, 0, { id: 'c', right: true, quick: false });
    expect(look(s).k[2]).toBe(left + 120);
    heist.computer(s, 0, true);
    run(s, 9000);
    const at = look(s).s[0];
    expect(at[3] & 4).toBe(4);
    heist.computer(s, 0, false);
    const v = look(s).s[0];
    expect([v[0], v[1], v[3] & 4, v[12]]).toEqual([at[0], at[1], 0, at[12] + 1]);
  });

  it('ends when the clock runs out, gives more time after a miss, and a raid goes on while hampers are filled', () => {
    const s = start(1, [false, false]);
    run(s, 400_000);
    expect(heist.over(s)?.add?.[0]).toMatchObject({ levels: 0, stars: 0 });
    expect(start(1, [false, false], 5, 2).left).toBeGreaterThan(start(1, [false, false]).left * 1.25);
    const raid = run(start(RAID, [true, true], 9), 40 * 60_000);
    expect(heist.over(raid)?.best?.[0].raid).toBeGreaterThan(5);
  });

  it('opens two new gardens a day, keeps the best of two saves, and gives hats for stars', () => {
    const day = (today: string) => ({ today, unlimited: false, double: false });
    let s = openLevels(newSave(), day('2026-12-23'));
    for (let lv = 1; lv <= 3; lv++) s = openLevels(afterLevel(s, lv, 7).save, day('2026-12-23'));
    expect(nextLevel(s)).toBe(0);
    s = openLevels(s, day('2026-12-24'));
    expect([nextLevel(s), s.open]).toEqual([4, 5]);
    s = afterLevel(afterLevel(s, 4, 0).save, 4, 0).save;
    expect([s.miss[3], s.stars[3]]).toEqual([2, 0]);
    const r = afterLevel(s, 4, 5);
    expect([r.save.miss[3], r.newStars, r.hats]).toEqual([0, 2, []]);
    expect(r.save.board).toEqual({ levels: 4, stars: 11, golds: 3, raid: 0 });
    // A garden finished with a friend further on stays open.
    const far = afterLevel(newSave(), 20, 1).save;
    expect([canPlay(far, 20), canPlay(far, 21), canPlay(far, 19)]).toEqual([true, false, false]);
    expect(mergeSaves(far, r.save).board).toMatchObject({ levels: 5, stars: 12 });
    expect(readSave({ stars: 'no', hat: 9, open: -4 })).toEqual(newSave());
    expect(HATS.at(-1)?.stars).toBeLessThanOrEqual(LEVELS.length * 3);
  });
});
