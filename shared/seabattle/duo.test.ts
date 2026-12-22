import { describe, expect, it } from 'vitest';
import type { Seat } from '../duo/types';
import { CAPTAINS, CHEST_PEARLS, SEAS } from './config';
import sea, { cellsOf, goodFleet, type SeaState, type SeaView } from './duo';

const start = (setup: unknown, bots: [boolean, boolean], seed = 5): SeaState =>
  sea.start({ seed, setup, bots, picks: [sea.readPick(null, 0, setup), sea.readPick(null, 1, setup)] } as never);
const look = (s: SeaState, seat: Seat = 0) => sea.view(s, seat) as SeaView;
const run = (s: SeaState, until: (v: SeaView) => boolean) => { for (let i = 0; i < 3000 && !until(look(s)); i++) sea.tick(s, 100); };

describe('Sea Battle', () => {
  it('plays every captain to a result, and never lets a boat still hidden out of the room', () => {
    for (let captain = 0; captain < CAPTAINS.length; captain++) {
      // Through JSON half way, as the room does when it sleeps.
      let s = start({ kind: 'captain', captain, help: 0 }, [true, true], captain + 1);
      for (let ms = 0; !sea.over(s) && ms < 15 * 60_000; ms += 100) {
        sea.tick(s, 100);
        if (ms === 60_000) s = JSON.parse(JSON.stringify(s));
        if (ms % 1000 || sea.over(s)) continue;
        const v = look(s);
        expect(JSON.stringify(v).length).toBeLessThan(900);
        for (const b of v.them.b) expect(cellsOf(b, v.size).every((c) => v.them.m[c] === 'x')).toBe(true);
      }
      expect(sea.over(s), CAPTAINS[captain].name).not.toBeNull();
    }
  });

  it('gives both the same sea, and pearls for right answers only', () => {
    const s = start({ kind: 'friend', sea: 1 }, [false, false]);
    expect(look(s).me.b.map((b) => b.len)).toEqual(SEAS[1].boats);
    expect(look(s).me.m).toBe(look(s, 1).me.m);
    for (const seat of [0, 1] as Seat[]) sea.input(s, seat, { f: look(s, seat).me.b.map((b) => [b.at, b.down]), go: 1 });
    run(s, (v) => v.p === 'break');
    for (const id of ['a', 'b']) { sea.boost(s, 0, { id, right: true, quick: false }); sea.boost(s, 1, { id, right: false, quick: false }); }
    run(s, (v) => v.p === 'aim');
    expect([look(s).me.pearls, look(s, 1).me.pearls]).toEqual([3, 0]);
    // One ready, the other gone quiet: the volley still goes, with every ball thrown.
    sea.input(s, 0, { v: 1, a: [0, 9, 18], x: 0, b: -1, go: 1 });
    run(s, (v) => v.p === 'fire');
    expect(look(s).p).toBe('fire');
    expect(new Set(look(s).shots?.theirs.map((l) => l[2])).size).toBe(SEAS[1].balls);
    expect(look(s).me.pearls).toBeLessThanOrEqual(3 + CHEST_PEARLS * 3);
  });

  it('shrugs off junk and cheating', () => {
    const s = start({ kind: 'friend', sea: 'x' }, [false, false]);
    const before = JSON.stringify(s);
    for (const junk of [null, 'win', { f: 'x' }, { f: [[0, 0], [0, 0], [0, 0], [0, 0]], go: 1 }, { f: [[-1, 0], [900, 1], [NaN, 0], [7, 0]], go: 1 }, { v: 0, a: [1] }]) sea.input(s, 0, junk);
    expect(JSON.stringify(s)).toBe(before);
    for (const seat of [0, 1] as Seat[]) sea.input(s, seat, { f: look(s, seat).me.b.map((b) => [b.at, b.down]), go: 1 });
    run(s, (v) => v.p === 'break');
    for (const seat of [0, 1] as Seat[]) for (let i = 0; i < 2; i++) sea.input(s, seat, { skip: 1 });
    run(s, (v) => v.p === 'aim');
    // No pearls: no extra balls, big splash, dolphin or bubble, and no square twice.
    sea.input(s, 0, { v: 1, d: 30 });
    sea.input(s, 0, { v: 1, u: 1 });
    sea.input(s, 0, { v: 1, a: [1, 1, 2, 3, 4, 5, 999, -4, 1.5], x: 5, b: 1 });
    expect(s.sides[0]).toMatchObject({ aims: [1, 2, 3], extra: 0, big: -1, bubble: false, seen: {} });
    expect(goodFleet(s.sides[0].boats, s.size, s.sides[0].marks)).toBe(true);
  });
});
