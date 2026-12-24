import { describe, expect, it } from 'vitest';
import type { Seat } from '../duo/types';
import { firstLand } from '../../src/games/lands/coach';
import { WIZARDS } from './config';
import lands, { isLand, starterDeck, type LandsState, type LandsView } from './duo';

const start = (setup: unknown, bots: [boolean, boolean], seed = 5): LandsState =>
  lands.start({ seed, setup, bots, picks: [lands.readPick(null, 0, setup), lands.readPick(null, 1, setup)] } as never);
const look = (s: LandsState, seat: Seat = 0) => lands.view(s, seat) as LandsView;
const run = (s: LandsState, until: (v: LandsView) => boolean) => { for (let i = 0; i < 3000 && !until(look(s)); i++) lands.tick(s, 100); };
const answered = (s: LandsState, right: [boolean, boolean]) => {
  for (const id of ['a', 'b']) for (const seat of [0, 1] as Seat[]) lands.boost(s, seat, { id, right: right[seat], quick: false });
};

describe('Five Lands', () => {
  it('plays every wizard to a result, and never shows a card in the other hand', () => {
    for (let wizard = 0; wizard < WIZARDS.length; wizard++) {
      // Through JSON half way, as the room does when it sleeps.
      let s = start({ kind: 'wizard', wizard, help: 0 }, [true, true], wizard + 1);
      for (let ms = 0; !lands.over(s) && ms < 30 * 60_000; ms += 100) {
        lands.tick(s, 100);
        if (ms === 60_000) s = JSON.parse(JSON.stringify(s));
        if (ms % 2000) continue;
        const v = look(s);
        expect(JSON.stringify(v).length).toBeLessThan(2000);
        expect(Object.keys(v.them)).not.toContain('hand');
      }
      expect(lands.over(s), WIZARDS[wizard].name).not.toBeNull();
    }
    // The guided first duel: a turn, no questions yet, and a land to put down that pays for a creature.
    for (let seed = 1; seed <= 40; seed++) {
      const v = look(start({ kind: 'wizard', wizard: 0, help: 0, guided: true }, [false, true], seed));
      expect(v.p).toBe('turn');
      expect(firstLand(v), `seed ${seed}`).not.toBeNull();
    }
  });

  it('gives sparks for right answers only, and passes the turn on when somebody goes quiet', () => {
    const s = start({ kind: 'friend' }, [false, false]);
    expect(look(s).p).toBe('break');
    answered(s, [true, false]);
    run(s, (v) => v.p === 'turn');
    expect(look(s).me.k).toBeGreaterThan(look(s, 1).me.k);
    const first: Seat = look(s).mine ? 0 : 1;
    expect(look(s, first === 0 ? 1 : 0).mine).toBe(false);
    const t = look(s).t;
    run(s, (v) => v.t > t && v.p === 'turn');
    expect(look(s, first).mine).toBe(false);
  });

  it('shrugs off junk and cheating', () => {
    expect(lands.readPick({ lands: [0, 0], cards: [59, 59, 59] }, 0, { kind: 'friend' })).toEqual(starterDeck(0, 1));
    const s = start({ kind: 'friend' }, [false, false]);
    answered(s, [false, false]);
    run(s, (v) => v.p === 'turn');
    const seat: Seat = look(s).mine ? 0 : 1;
    const other: Seat = seat === 0 ? 1 : 0;
    const v = look(s, seat);
    const before = JSON.stringify(s);
    // The wrong player, the wrong turn, cards that aren't there, no sparks to buy with, and nonsense.
    for (const [u] of look(s, other).me.hand) {
      lands.input(s, other, { t: v.t, c: u });
      lands.input(s, other, { t: v.t, l: u });
      lands.input(s, seat, { t: v.t, c: u });
    }
    for (const junk of [null, 'win', { t: v.t + 1, e: 1 }, { t: v.t, c: 9999 }, { t: v.t, a: 1, x: -2 }, { t: v.t, d: 1 }, { t: v.t, l: NaN }]) lands.input(s, seat, junk);
    expect(JSON.stringify(s)).toBe(before);
    // One land a turn.
    const inHand = v.me.hand.filter(([, c]) => isLand(c));
    for (const [u] of inHand) lands.input(s, seat, { t: v.t, l: u });
    expect(look(s, seat).me.l[0] + look(s, seat).me.l[1]).toBe(Math.min(1, inHand.length));
  });
});
