import { describe, expect, it } from 'vitest';
import type { Seat } from '../duo/types';
import { LOOKS, RIVALS } from './config';
import penalty, { type PenaltyState, type PenaltyView, type Setup } from './duo';
import { finishRound, openNext, readSave, waitingLooks, winLook } from './save';

const start = (setup: Setup, seed: number, bots: [boolean, boolean] = [false, true]): PenaltyState =>
  penalty.start({ seed, setup, bots, picks: [penalty.readPick(null, 0, setup), penalty.readPick(null, 1, setup)] } as never);

/** Plays a match for seat 0: half its questions right, and kicks and dives anywhere. Every so often the state goes through JSON. */
function play(setup: Setup, seed: number): { view: PenaltyView; secs: number; biggest: number } {
  let s = start(setup, seed);
  let dice = seed * 7919;
  const roll = (n: number) => { dice = (dice * 1103515245 + 12345) % 2147483648; return Math.floor((dice / 2147483648) * n); };
  let ms = 0;
  let biggest = 0;
  for (; !penalty.over(s) && ms < 30 * 60_000; ms += 100) {
    if (ms % 5000 === 0) s = JSON.parse(JSON.stringify(s)) as PenaltyState;
    const v = penalty.view(s, 0) as PenaltyView;
    if (ms % 1000 === 0) biggest = Math.max(biggest, JSON.stringify(v).length);
    if (v.br && v.br.a[0] < 2 && ms % 4000 === 0) penalty.boost(s, 0, { id: `${ms}`, right: roll(2) === 0, quick: false });
    if (v.ph === 'pick' && !v.me) penalty.input(s, 0, { go: roll(3), power: v.pw[0] > 0, n: v.n });
    penalty.tick(s, 100);
  }
  return { view: penalty.view(s, 0) as PenaltyView, secs: ms / 1000, biggest };
}

describe('Penalty Shootout', () => {
  it('ends every match against every rival, and a guesser beats each one now and then', () => {
    RIVALS.forEach((r, rival) => {
      let wins = 0;
      for (let seed = 1; seed <= 40; seed++) {
        const { view, secs, biggest } = play({ mode: 'cup', rival, ease: 0 }, seed * 31 + rival);
        expect(view.ph, r.name).toBe('over');
        expect(secs).toBeLessThan(300);
        expect(biggest).toBeLessThan(700);
        if (view.w === 0) wins++;
      }
      expect(wins, r.name).toBeGreaterThan(5);
    });
    expect(play({ mode: 'streak' }, 3).view.h).toBe(0);
  });

  it('saves the same place, lets a rocket past a normal dive, and stops it with giant gloves', () => {
    const kick = (shot: { go: number; power?: boolean }, dive: { go: number; power?: boolean }) => {
      const s = start({ mode: 'friend', ground: 0 }, 4, [false, false]);
      for (const seat of [0, 1] as Seat[]) for (const id of ['a', 'b']) penalty.boost(s, seat, { id: seat + id, right: true, quick: false });
      while (s.phase !== 'pick') penalty.tick(s, 100);
      const { by } = penalty.view(s, 0) as PenaltyView;
      const keeper = by === 0 ? 1 : 0;
      // Late, odd and second choices change nothing.
      for (const junk of [null, 'goal', { go: 7, n: 0 }, { go: 1, n: 5 }]) penalty.input(s, by, junk);
      penalty.input(s, by, { ...shot, n: 0 });
      penalty.input(s, by, { go: (shot.go + 1) % 3, n: 0 });
      expect(JSON.stringify(penalty.view(s, keeper))).not.toContain(`"at":${shot.go}`);
      penalty.input(s, keeper, { ...dive, n: 0 });
      penalty.tick(s, 100);
      return (penalty.view(s, 0) as PenaltyView).k?.goal;
    };
    expect(kick({ go: 0 }, { go: 0 })).toBe(false);
    expect(kick({ go: 0 }, { go: 2 })).toBe(true);
    expect(kick({ go: 0, power: true }, { go: 0 })).toBe(true);
    expect(kick({ go: 0, power: true }, { go: 0, power: true })).toBe(false);
    expect(kick({ go: 2 }, { go: 0, power: true })).toBe(true);
  });

  it('never waits for a pupil who has gone quiet', () => {
    const s = start({ mode: 'friend', ground: 1 }, 9, [false, false]);
    let ms = 0;
    for (; !penalty.over(s) && ms < 20 * 60_000; ms += 100) penalty.tick(s, 100);
    expect(penalty.over(s)).not.toBeNull();
    expect(ms).toBeLessThan(8 * 60_000);
  });

  it('brings one new rival a day, and new things to wear for weeks', () => {
    const on = (today: string) => ({ today, unlimited: false, double: false });
    let save = readSave(null, '2026-12-22');
    const won = play({ mode: 'cup', rival: 0, ease: 0 }, 1).view;
    const finish = (rival: number, today: string) => { save = finishRound(save, { mode: 'cup', rival, ease: 0 }, { ...won, w: 0 }, 0, on(today)).save; };
    for (let i = 0; i < 3; i++) finish(i, '2026-12-22');
    expect(save.open).toBe(3);
    save = openNext(save, on('2026-12-23'));
    expect(save.open).toBe(4);
    finish(3, '2026-12-23');
    expect(save.open).toBe(4);
    let days = 1;
    while (waitingLooks(save).length + save.looks.length < LOOKS.length && days < 200) {
      days++;
      for (let i = 0; i < 4; i++) finish(0, `day ${days}`);
      for (const l of waitingLooks(save)) save = winLook(save, l.id);
    }
    expect(days).toBeGreaterThan(14);
    expect(readSave(JSON.parse(JSON.stringify(save)) as Record<string, unknown>, 'x')).toEqual(save);
  });
});
