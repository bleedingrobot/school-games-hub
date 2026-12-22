import { describe, expect, it } from 'vitest';
import type { Seat } from '../duo/types';
import { GOLDS, TOOLS, TOWERS } from './config';
import malina, { H, towersOf, type MalinaView } from './duo';
import type { MalinaState } from './garden';
import { groundOf, LEVELS, NIGHT, offPath } from './levels';
import { afterLevel, canPlay, mergeSaves, newSave, nextLevel, openLevels, readSave } from './save';

const start = (lv: number, bots: [boolean, boolean], seed = 5): MalinaState => malina.start({ seed, setup: { lv }, bots, picks: [malina.readPick(null, 0, { lv }), malina.readPick(null, 1, { lv })] });
const look = (s: MalinaState, seat: Seat = 0) => malina.view(s, seat) as MalinaView;
const answer = (s: MalinaState, right = true) => {
  for (const seat of [0, 1] as const) for (const id of ['a', 'b']) malina.boost(s, seat, { id, right, quick: false });
  while (s.q) malina.tick(s, 100);
};
const run = (s: MalinaState, secs: number) => {
  for (let i = 0; i < secs * 10 && !malina.over(s); i++) malina.tick(s, 100);
};

describe('Malina', () => {
  it('has room to build beside every path, and golden berries in every battle', () => {
    for (let lv = NIGHT; lv <= LEVELS; lv++) {
      const g = groundOf(lv);
      expect(g.pads.length, g.name).toBeGreaterThanOrEqual(7);
      for (const [x, z] of g.pads) expect(offPath(g.lanes, x, z), g.name).toBeGreaterThanOrEqual(1.9);
      if (lv) expect(g.waves.flatMap((w) => w.groups).filter((x) => x.kind === 'gold').length, g.name).toBe(GOLDS);
    }
  });

  it('is won by two computers, picked up from a saved copy half way, with small pictures (all battles: scripts/malina-sim.mjs)', () => {
    for (const lv of [1, 12]) {
      let s = start(lv, [true, true]);
      let biggest = 0;
      for (let i = 0; i < 9000 && !malina.over(s); i++) {
        malina.tick(s, 100);
        if (i % 70) continue;
        biggest = Math.max(biggest, JSON.stringify(look(s)).length);
        s = JSON.parse(JSON.stringify(s)) as MalinaState;
      }
      expect(malina.over(s)?.add?.[0], `battle ${lv}`).toMatchObject({ won: 1, big: lv === 12 ? 1 : 0 });
      expect(biggest).toBeLessThan(600);
    }
  });

  it('lets a pupil build beside a pad they can pay for, shrugs off junk, and gives the seat to the computer and back', () => {
    const s = start(1, [false, false]);
    answer(s);
    const pad = groundOf(1).pads[0];
    const was = look(s).h[0][5];
    malina.input(s, 0, { b: [0, 0] });
    expect(look(s).o).toBe('');
    Object.assign(s.heroes[0], { x: pad[0], z: pad[1] + 2 });
    for (const junk of [null, 'win', {}, { b: [99, 0] }, { b: [0, 4] }, { b: 'pea' }, { u: 0 }, { s: -1 }, { n: 1, p: [NaN, 0, 0] }, { n: 7, p: [0, 0, 0] }, [1]]) malina.input(s, 0, junk);
    expect([look(s).o, look(s).h[0][5]]).toEqual(['', was]);
    malina.input(s, 0, { b: [0, 0] });
    expect(towersOf(look(s).o)).toMatchObject([{ pad: 0, k: 'pea', l: 1 }]);
    expect(look(s).h[0][5]).toBe(was - TOWERS.pea.cost);
    malina.computer(s, 0, true);
    run(s, 20);
    expect(look(s).h[0][3] & H.bot).toBe(H.bot);
    const n = look(s).h[0][4];
    malina.computer(s, 0, false);
    expect([look(s).h[0][3] & H.bot, look(s).h[0][4]]).toEqual([0, n + 1]);
  });

  it('stops both for questions once more when the bush is eaten, and a right answer from either brings it back', () => {
    const lose = (right: boolean) => {
      const s = start(6, [false, false]);
      answer(s, false);
      for (let i = 0; i < 6000 && s.q?.why !== 'save' && !s.end; i++) {
        if (s.q) answer(s, false);
        malina.tick(s, 100);
      }
      expect(s.q?.why).toBe('save');
      answer(s, right);
      return s;
    };
    expect(look(lose(true)).b).toBeGreaterThan(30);
    const s = lose(false);
    run(s, 5);
    expect(malina.over(s)?.add?.[0]).toMatchObject({ won: 0, stars: 0 });
  });

  it('opens two new battles a day, keeps the best of two saves, and gives tools for stars', () => {
    const day = (today: string) => ({ today, unlimited: false, double: false });
    let s = openLevels(newSave(), day('2026-12-23'));
    for (let lv = 1; lv <= 3; lv++) s = openLevels(afterLevel(s, lv, { mark: 7, gold: 3 }).save, day('2026-12-23'));
    expect(nextLevel(s)).toBe(0);
    s = openLevels(s, day('2026-12-24'));
    expect([nextLevel(s), s.open]).toEqual([4, 5]);
    const lost = afterLevel(s, 4, { mark: 0, gold: 2 }).save;
    expect([lost.lost[3], lost.board]).toEqual([1, { won: 3, stars: 9, gold: 9, night: 0 }]);
    const r = afterLevel(newSave(), 20, { mark: 7, gold: 3 });
    expect([canPlay(r.save, 20), canPlay(r.save, 21), canPlay(r.save, 19)]).toEqual([true, false, false]);
    expect(mergeSaves(r.save, s).board).toMatchObject({ won: 4, stars: 12 });
    expect(readSave({ stars: 'no', tool: 9, open: -4 })).toEqual(newSave());
    expect(TOOLS.at(-1)?.stars).toBeLessThanOrEqual(LEVELS * 3);
  });
});
