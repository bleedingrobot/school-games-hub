import { describe, expect, it } from 'vitest';
import { LEAGUE } from './config';
import dodge, { type DodgeState, type DodgeView } from './duo';
import { afterMatch, animalsWon, canPlay, newSave, openTeams, readSave, type DodgeSave } from './league';

const start = (setup: unknown, bots: [boolean, boolean], seed = 5): DodgeState =>
  dodge.start({ seed, setup, bots, picks: [dodge.readPick(null, 0, setup), dodge.readPick(null, 1, setup)] } as never);
const look = (s: DodgeState, seat: 0 | 1 = 0) => dodge.view(s, seat) as DodgeView;
const until = (s: DodgeState, p: DodgeView['p']) => {
  for (let i = 0; i < 2000 && look(s).p !== p; i++) dodge.tick(s, 50);
};

describe('Dodgeball Duel', () => {
  it('plays every League team to a result, the same from a saved copy, with small pictures for slow wifi', () => {
    LEAGUE.forEach((team, rival) => {
      let s = start({ rival, soft: 0 }, [true, true], rival + 1);
      let biggest = 0;
      let ms = 0;
      while (!dodge.over(s) && ms < 15 * 60_000) {
        dodge.tick(s, 50);
        ms += 50;
        if (ms % 500 === 0) biggest = Math.max(biggest, JSON.stringify(look(s)).length);
        if (ms === 60_000) {
          const copy = JSON.parse(JSON.stringify(s)) as DodgeState;
          for (let i = 0; i < 200; i++) {
            dodge.tick(s, 50);
            dodge.tick(copy, 50);
          }
          expect(copy, team.name).toEqual(s);
          s = copy;
        }
      }
      expect(dodge.over(s), team.name).not.toBeNull();
      expect(biggest).toBeLessThan(800);
    });
  });

  it('gives a shield and a super throw for right answers only, and never waits for a question that couldn’t be fetched', () => {
    const s = start({ court: 'gym' }, [false, false]);
    for (const id of ['a', 'b']) dodge.boost(s, 0, { id, right: true, quick: false });
    dodge.input(s, 1, 'skip');
    dodge.input(s, 1, 'skip');
    until(s, 'set');
    dodge.input(s, 0, 'go');
    dodge.input(s, 1, 'go');
    until(s, 'count');
    const [mine, theirs] = [look(s, 0), look(s, 1)];
    expect([mine.r[mine.m[0]][3] >> 3, mine.m[2]]).toEqual([1, 1]);
    expect([theirs.r[theirs.m[0]][3] >> 3, theirs.m[2]]).toEqual([0, 0]);
  });

  it('shrugs off junk, and nobody can jump across the court or over the line', () => {
    const s = start({ court: 'ice' }, [false, false]);
    for (const seat of [0, 1] as const) for (const m of ['skip', 'skip', 'go']) dodge.input(s, seat, m);
    until(s, 'play');
    const before = JSON.stringify(s);
    for (const junk of [null, 'win', 7, [], { x: 1 }, { x: NaN, y: 0, f: 0, t: 0, n: 1 }, { x: 0, y: 0, f: 0, t: s.t, n: -4 }]) dodge.input(s, 0, junk);
    expect(JSON.stringify(s)).toBe(before);
    const v = look(s);
    const x = v.r[v.m[0]][0];
    dodge.input(s, 0, { x: 5000, y: 0, f: 0, t: s.t, n: v.m[1] });
    expect(Math.abs(look(s).r[v.m[0]][0] - x)).toBeLessThan(120);
    for (let i = 0; i < 400 && look(s).p === 'play'; i++) {
      const now = look(s);
      const [mx, my] = now.r[now.m[0]];
      dodge.input(s, 0, { x: mx + 14, y: my, f: 0, t: now.t, n: now.m[1] });
      dodge.tick(s, 50);
      expect(look(s).r[now.m[0]][0]).toBeLessThan(0);
    }
  });

  it('opens one new team a day, keeps what is won, and softens a team after a loss', () => {
    const win = { winner: 0 as const, add: [{ outs: 4, catches: 1, rounds: 2 }, { outs: 0, catches: 0, rounds: 0 }], best: [{ outs: 4, left: 3 }, { outs: 0, left: 0 }], least: [{ fast: 40 }, {}] } as never;
    const day = (today: string) => ({ today, unlimited: false, double: false });
    let save: DodgeSave = openTeams(newSave(), day('2026-12-23'));
    expect([canPlay(save, 0), canPlay(save, 1)]).toEqual([true, false]);
    for (let i = 0; i < 3; i++) save = afterMatch(save, i, win).save;
    expect(canPlay(openTeams(save, day('2026-12-23')), 3)).toBe(false);
    save = openTeams(save, day('2026-12-24'));
    expect([canPlay(save, 3), canPlay(save, 4)]).toEqual([true, false]);
    save = afterMatch(save, 3, { winner: 1, add: [{ outs: 1 }, {}], best: [{ outs: 1 }, {}], least: [{}, {}] } as never).save;
    expect(save.lost).toEqual({ rival: 3, times: 1 });
    expect(save.board).toMatchObject({ teams: 3, stars: 9, outs: 4, fast: 40 });
    expect(animalsWon(readSave(JSON.parse(JSON.stringify(save))))).toContain('rabbit');
  });
});
