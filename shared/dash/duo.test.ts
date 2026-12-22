import { describe, expect, it } from 'vitest';
import { RIVALS } from './config';
import dash, { type DashState, type DashView } from './duo';
import { afterRival, canPlay, newSave, openRivals, type DashSave } from './league';
import type { Seat } from '../duo/types';

const start = (setup: unknown, bots: [boolean, boolean], seed = 5): DashState =>
  dash.start({ seed, setup, bots, picks: [dash.readPick(null, 0, setup), dash.readPick({ car: 'van', paint: 'red', top: 'cone' }, 1, setup)] });
const look = (s: DashState, seat: Seat = 0) => dash.view(s, seat) as DashView;
/** Two pupils on the start line of the first leg, nobody with any turbo. */
function racing(s: DashState) {
  for (const seat of [0, 1] as const) {
    dash.input(s, seat, 'set');
    for (let i = 0; i < 2; i++) dash.input(s, seat, 'pass');
  }
  while (look(s).p !== 'go' || look(s).t <= 0) dash.tick(s, 100);
}

describe('Delivery Dash', () => {
  it('plays every rival to a result, with small pictures for slow wifi, from a copy of its state too', () => {
    for (let rival = 0; rival < RIVALS.length; rival++) {
      let s = start({ rival, ease: 0 }, [true, true], rival + 1);
      let biggest = 0;
      let ms = 0;
      while (!dash.over(s) && ms < 20 * 60_000) {
        dash.tick(s, 100);
        ms += 100;
        if (ms % 5000 === 0) s = JSON.parse(JSON.stringify(s)) as DashState;
        if (ms % 1000 === 0) biggest = Math.max(biggest, JSON.stringify(look(s)).length);
      }
      expect(dash.over(s), RIVALS[rival].name).not.toBeNull();
      expect(biggest).toBeLessThan(400);
    }
  });

  it('fills turbo cells for right answers only, and carries on when a question can’t be fetched', () => {
    const s = start({ place: 'plaza' }, [false, false]);
    dash.boost(s, 0, { id: 'a', right: true, quick: false });
    dash.boost(s, 0, { id: 'b', right: true, quick: false });
    dash.input(s, 1, 'pass');
    dash.input(s, 1, 'pass');
    for (let i = 0; i < 100 && look(s).p === 'snack'; i++) dash.tick(s, 100);
    expect(look(s).p).toBe('load');
    expect(look(s).c).toEqual([3, 0]);
  });

  it('believes a car that drives, not one that jumps across the city, and shrugs off junk', () => {
    const s = start({ place: 'fair' }, [false, false]);
    racing(s);
    const [, x, y, z] = look(s).a[0];
    const n = look(s).n;
    for (const junk of [null, 'win', { x: 1 }, [n, NaN, 0, 0, 0, 0, 0, 0, 0, 0], [n, x, y, z], ['s', n, 1e9, 1], [n + 5, 1, x, y, z, 0, 0, 0, 0, 0]]) dash.input(s, 0, junk);
    expect(look(s).a[0].slice(1, 4)).toEqual([x, y, z]);
    dash.input(s, 0, [n, 1, x + 100, y, z, 0, 10, 0, 0, 0]);
    expect(look(s).a[0][1]).toBe(x + 100);
    dash.input(s, 0, [n, 2, x + 6000, y, z, 0, 10, 0, 0, 0]);
    expect(look(s).a[0][1]).toBe(x + 100);
    expect(look(s).n).toBe(n + 1);
  });

  it('drives on from the same spot when a pupil’s wifi drops, and gives the car back', () => {
    const s = start({ place: 'yard' }, [false, false]);
    racing(s);
    const [, x, , z] = look(s).a[1];
    dash.computer(s, 1, true);
    dash.tick(s, 100);
    expect(Math.hypot(look(s).a[1][1] - x, look(s).a[1][3] - z)).toBeLessThan(60);
    for (let i = 0; i < 100; i++) dash.tick(s, 100);
    const there = look(s, 1);
    expect(Math.hypot(there.a[1][1] - x, there.a[1][3] - z)).toBeGreaterThan(300);
    dash.computer(s, 1, false);
    const back = look(s, 1);
    expect([back.b[1], back.n]).toEqual([0, there.n + 1]);
    dash.input(s, 1, [back.n, 1, back.a[1][1] + 20, 0, back.a[1][3], 0, 10, 0, 0, 0]);
    expect(look(s).a[1][1]).toBe(back.a[1][1] + 20);
  });

  it('brings one new rival a day, and counts losses so a hard one gets easier', () => {
    let save: DashSave = openRivals(newSave(), { today: '2026-12-23', unlimited: false, double: false });
    expect([canPlay(save, 0), canPlay(save, 1)]).toEqual([true, false]);
    for (let i = 0; i < 3; i++) save = afterRival(save, i, { won: true, lostLegs: 0, full: true, show: 900, fast: 52 }).save;
    expect(canPlay(openRivals(save, { today: '2026-12-23', unlimited: false, double: false }), 3)).toBe(false);
    save = openRivals(save, { today: '2026-12-24', unlimited: false, double: false });
    expect([canPlay(save, 3), canPlay(save, 4)]).toEqual([true, false]);
    save = afterRival(save, 3, { won: false, lostLegs: 2, full: false, show: 1200, fast: null }).save;
    expect(save.lost).toEqual({ rival: 3, times: 1 });
    expect(save.board).toMatchObject({ rivals: 3, stars: 9, streak: 3, show: 1200, fast: 52 });
  });
});
