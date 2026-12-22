import { describe, expect, it } from 'vitest';
import { RIVALS } from './config';
import capy, { type CapyMove, type CapyState, type CapyView } from './duo';
import { afterRival, canPlay, newSave, openRivals, type CapySave } from './road';
import type { Seat } from '../duo/types';

const start = (setup: unknown, bots: [boolean, boolean], seed = 5): CapyState =>
  capy.start({ seed, setup, bots, picks: [capy.readPick(null, 0, setup), capy.readPick({ kind: 'pillow', hat: 'none', colour: 'red' }, 1, setup)] } as never);

const look = (s: CapyState) => capy.view(s, 0) as CapyView;

describe('Capy Duel', () => {
  it('plays every rival to a result, with small pictures for slow wifi', () => {
    for (let rival = 0; rival < RIVALS.length; rival++) {
      const s = start({ rival, ease: 0 }, [true, true], rival + 1);
      let biggest = 0;
      let ms = 0;
      while (!capy.over(s) && ms < 15 * 60_000) {
        capy.tick(s, 50);
        ms += 50;
        if (ms % 500 === 0) biggest = Math.max(biggest, JSON.stringify(capy.view(s, 0)).length);
      }
      expect(capy.over(s), RIVALS[rival].name).not.toBeNull();
      expect(biggest).toBeLessThan(700);
    }
  });

  it('gives oranges for right answers only, and carries on when a question can’t be fetched', () => {
    const s = start({ island: 'meadow' }, [false, false]);
    capy.boost(s, 0, { id: 'a', right: true, quick: false });
    capy.boost(s, 0, { id: 'b', right: true, quick: false });
    capy.input(s, 1, 'pass' as CapyMove);
    capy.input(s, 1, 'pass' as CapyMove);
    for (let i = 0; i < 200 && look(s).p === 'snack'; i++) capy.tick(s, 50);
    const v = look(s);
    expect(v.p).toBe('fight');
    expect(v.o).toEqual([3, 0]);
  });

  it('shrugs off junk, and lets go for a device that has gone quiet', () => {
    const s = start({ island: 'mud' }, [false, false]);
    for (const seat of [0, 1] as Seat[]) for (let i = 0; i < 2; i++) capy.input(s, seat, 'pass' as CapyMove);
    while (look(s).p === 'snack') capy.tick(s, 50);
    const still = JSON.stringify(s.hands);
    for (const junk of [null, 'win', { x: 1 }, [NaN, 1, 1, 1, 1, 1], [1, 900, 0, 0, 1, 1], [Infinity, 0, 0, 0, 0, 0], [1, 0, 0, 0, 1]]) capy.input(s, 0, junk);
    expect(JSON.stringify(s.hands)).toBe(still);
    capy.input(s, 0, [1, 0, -20, 0, 0, 0]);
    for (let i = 0; i < 200; i++) capy.tick(s, 50);
    const at = look(s).f?.[0].slice(0, 2);
    for (let i = 0; i < 20; i++) capy.tick(s, 50);
    expect(look(s).f?.[0].slice(0, 2)).toEqual(at);
  });

  it('brings one new rival a day, and makes a hard one easier after losses', () => {
    let save: CapySave = openRivals(newSave(), { today: '2026-12-23', unlimited: false, double: false });
    expect([canPlay(save, 0), canPlay(save, 1)]).toEqual([true, false]);
    for (let i = 0; i < 3; i++) save = afterRival(save, i, { won: true, lostRounds: 0, splashes: 1, fast: 9 }).save;
    expect(canPlay(openRivals(save, { today: '2026-12-23', unlimited: false, double: false }), 3)).toBe(false);
    save = openRivals(save, { today: '2026-12-24', unlimited: false, double: false });
    expect([canPlay(save, 3), canPlay(save, 4)]).toEqual([true, false]);
    save = afterRival(save, 3, { won: false, lostRounds: 2, splashes: 0, fast: null }).save;
    expect(save.lost).toEqual({ rival: 3, times: 1 });
    expect(save.board).toMatchObject({ rivals: 3, stars: 9, streak: 3, fast: 9 });
  });
});
