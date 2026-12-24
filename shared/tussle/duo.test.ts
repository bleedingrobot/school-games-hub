import { describe, expect, it } from 'vitest';
import type { Seat } from '../duo/types';
import { coach } from '../../src/games/tussle/coach';
import { CARDS, HAND, LANDS, RIVALS } from './config';
import tussle, { deckOf, type TussleState, type TussleView } from './duo';

const start = (setup: unknown, bots: [boolean, boolean], seed = 5): TussleState =>
  tussle.start({ seed, setup, bots, picks: [tussle.readPick(null, 0, setup), tussle.readPick(null, 1, setup)] } as never);
const look = (s: TussleState, seat: Seat = 0) => tussle.view(s, seat) as TussleView;
const run = (s: TussleState, until: (v: TussleView) => boolean) => { for (let i = 0; i < 3000 && !until(look(s)); i++) tussle.tick(s, 100); };
const skipBreak = (s: TussleState) => {
  for (const seat of [0, 1] as Seat[]) for (let i = 0; i < 2; i++) tussle.input(s, seat, { skip: 1 });
  run(s, (v) => v.p === 'pick');
};
const card = (id: string) => CARDS.findIndex((c) => c.id === id);
/** Both play these cards, whatever was dealt. */
const both = (s: TussleState, a: string, b: string) => {
  [a, b].forEach((id, seat) => {
    s.sides[seat].hand[0] = card(id);
    s.sides[seat].stuff = [50, 50, 50];
    tussle.input(s, seat as Seat, { v: s.round, c: 0, w: 0, d: 0, go: 1 });
  });
  tussle.tick(s, 100);
};

describe('Tower Tussle', () => {
  it('plays every rival to a result, the same after a restart, and never shows the other hand', () => {
    for (let rival = 0; rival < RIVALS.length; rival++) {
      let s = start({ kind: 'rival', rival, help: 0, won: [] }, [true, true], rival + 1);
      const twin = start({ kind: 'rival', rival, help: 0, won: [] }, [true, true], rival + 1);
      for (let ms = 0; !tussle.over(s) && ms < 15 * 60_000; ms += 100) {
        tussle.tick(s, 100);
        tussle.tick(twin, 100);
        // Through JSON, as the room does when it sleeps.
        if (ms % 20_000 === 0) s = JSON.parse(JSON.stringify(s));
        if (ms % 1000) continue;
        const v = look(s);
        expect(JSON.stringify(v).length).toBeLessThan(800);
        expect(Object.keys(v.them).sort()).toEqual(['c', 'ready']);
        expect(v.me.c[0] >= 0 && v.me.c[1] >= 0 && v.me.c[3].every((n) => n >= 0) && v.me.hand.length === HAND).toBe(true);
      }
      expect(tussle.over(s), RIVALS[rival].name).not.toBeNull();
      expect(s).toEqual(twin);
    }
    // The guided first match starts with a card to pick, and the coach says how to win.
    const v = look(start({ kind: 'rival', rival: 0, help: 0, won: [], guided: true }, [false, true]));
    expect(v.p).toBe('pick');
    expect(coach(v, new Set())?.id).toBe('win');
  });

  it('builds for both first, then bumps, so neither side goes first', () => {
    const s = start({ kind: 'friend', land: 0 }, [false, false]);
    expect(look(s, 1).me.c).toEqual(look(s).me.c);
    skipBreak(s);
    const { tower, wall } = LANDS[0];
    both(s, 'wall', 'ram');
    expect(look(s).show?.mid.mine.slice(0, 2)).toEqual([tower, wall + 7]);
    expect(look(s).me.c.slice(0, 2)).toEqual([tower, wall + 7 - 9]);
    run(s, (v) => v.p === 'pick');
    both(s, 'ram', 'comet');
    expect(look(s).me.c.slice(0, 2)).toEqual([tower - 7, 4]);
    expect(look(s).them.c.slice(0, 2)).toEqual([tower - 3, 0]);
  });

  it('gives stars for right answers only, and spends them: a double, a bubble, a quick card', () => {
    const s = start({ kind: 'friend', land: 0 }, [false, false]);
    for (const id of ['a', 'b']) { tussle.boost(s, 0, { id, right: true, quick: false }); tussle.boost(s, 1, { id, right: false, quick: false }); }
    run(s, (v) => v.p === 'pick');
    expect([look(s).me.stars, look(s, 1).me.stars]).toEqual([3, 0]);
    s.sides[0].hand = [card('twinkle'), card('mouse'), 0, 1, 2];
    tussle.input(s, 0, { v: 1, q: 1, n: card('mouse') });
    // The same message again (bad wifi) plays nothing more.
    tussle.input(s, 0, { v: 1, q: 1, n: card('mouse') });
    expect(s.sides[0].quick).toEqual([card('mouse')]);
    tussle.input(s, 0, { v: 1, c: 0, w: 0, d: 1, go: 1 });
    // The other one has no stars for a bubble and has gone quiet: the round still goes.
    tussle.input(s, 1, { v: 1, u: 'bubble' });
    run(s, (v) => v.p === 'show');
    expect(look(s).show?.mine).toMatchObject({ double: true, card: card('twinkle') });
    expect(look(s).show?.theirs.bubble).toBe(false);
    expect(look(s).show?.mid.mine[0]).toBe(LANDS[0].tower + 6);
    expect(look(s).me.stars).toBe(1);
    run(s, (v) => v.p === 'pick');
    s.sides[1].bubble = true;
    const before = look(s).them.c.slice(0, 2);
    both(s, 'rhino', 'frog');
    expect(look(s).them.c.slice(0, 2)).toEqual(before);
  });

  it('shrugs off junk and cheating', () => {
    const s = start({ kind: 'friend', land: 'x' }, [false, false]);
    skipBreak(s);
    s.sides[0].hand = [card('dragon'), card('frog'), 3, 4, 5];
    const before = JSON.stringify(s);
    // Too dear, a stranger round, no such card, not a quick card, no stars.
    for (const junk of [null, 'win', { v: 1, c: 0, go: 1 }, { v: 9, c: 1, go: 1 }, { v: 1, c: 1.5, go: 1 }, { v: 1, c: 77, go: 1 }, { v: 1, q: 1, n: card('frog') }, { v: 1, u: 'parcel' }, { v: 1, u: 'hand' }]) tussle.input(s, 0, junk);
    expect(JSON.stringify(s)).toBe(before);
    expect(deckOf([99, -1])).toEqual(deckOf([]));
    // Every rival gives one card, and every card is in the game.
    expect(deckOf(RIVALS.map((_, i) => i))).toHaveLength(CARDS.length);
    expect(new Set(CARDS.flatMap((c) => c.win ?? [])).size).toBe(RIVALS.length);
  });
});
