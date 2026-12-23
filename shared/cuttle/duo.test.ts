import { describe, expect, it } from 'vitest';
import type { Seat } from '../duo/types';
import { rankOf, RIVALS } from './config';
import cuttle, { type CuttleState, type CuttleView } from './duo';

const start = (setup: unknown, bots: [boolean, boolean], seed = 5): CuttleState =>
  cuttle.start({ seed, setup, bots, picks: [cuttle.readPick(null, 0, setup), cuttle.readPick(null, 1, setup)] } as never);
const look = (s: CuttleState, seat: Seat = 0) => cuttle.view(s, seat) as CuttleView;
const run = (s: CuttleState, until: (v: CuttleView) => boolean) => { for (let i = 0; i < 3000 && !until(look(s)); i++) cuttle.tick(s, 100); };
const answered = (s: CuttleState, right: [boolean, boolean]) => {
  for (const id of ['a', 'b']) for (const seat of [0, 1] as Seat[]) cuttle.boost(s, seat, { id, right: right[seat], quick: false });
};
/** Every card there is: in both hands, on the table, in the pack, used, or on show. */
const cards = (s: CuttleState) => [
  ...s.t.sides.flatMap((x) => [...x.hand, ...[...x.pts, ...x.help].flatMap((p) => [p.c, ...p.j])]), ...s.t.deck, ...s.t.scrap, ...(s.seven ?? []),
  ...(s.trick ? [s.trick.play.c, ...s.trick.twos] : []),
];

describe('Cuttle Cove', () => {
  it('plays every rival to a result without losing a card, and never shows a hidden hand', () => {
    for (let rival = 0; rival < RIVALS.length; rival++) {
      // Through JSON half way, as the room does when it sleeps.
      let s = start({ kind: 'rival', rival, help: 0 }, [true, true], rival + 1);
      const pack = cards(s).length;
      for (let ms = 0; !cuttle.over(s) && ms < 30 * 60_000; ms += 100) {
        cuttle.tick(s, 100);
        if (ms === 30_000) s = JSON.parse(JSON.stringify(s));
        if (ms % 1000) continue;
        const all = cards(s);
        expect([all.length, new Set(all).size], RIVALS[rival].name).toEqual([pack, pack]);
        const v = look(s);
        expect(JSON.stringify(v).length).toBeLessThan(2500);
        const glasses = v.me.help.some(([c]) => rankOf(c) === 7);
        if (v.p !== 'over' && RIVALS[rival].sea !== 5 && !glasses && !v.peek) expect(v.them.hand).toBeNull();
      }
      expect(cuttle.over(s), RIVALS[rival].name).not.toBeNull();
    }
  });

  it('gives pearls for right answers only, and passes the turn on when somebody goes quiet', () => {
    const s = start({ kind: 'friend', easy: false }, [false, false]);
    expect(look(s).p).toBe('break');
    answered(s, [true, false]);
    run(s, (v) => v.p === 'turn');
    expect(look(s).me.pearls).toBeGreaterThan(0);
    expect(look(s, 1).me.pearls).toBe(0);
    const first: Seat = look(s).mine ? 0 : 1;
    const t = look(s).t;
    run(s, (v) => v.t > t && v.p === 'turn');
    expect(look(s, first).mine).toBe(false);
  });

  it('shrugs off junk and cheating', () => {
    const s = start({ kind: 'friend', easy: false }, [false, false]);
    answered(s, [false, false]);
    run(s, (v) => v.p === 'turn');
    const seat: Seat = look(s).mine ? 0 : 1;
    const other: Seat = seat === 0 ? 1 : 0;
    const n = look(s, seat).n;
    const before = JSON.stringify(s);
    // The wrong player, somebody else's cards, no pearls to spend, the wrong moment, and nonsense.
    for (const c of look(s, other).me.hand) {
      cuttle.input(s, other, { n, c, as: 'p' });
      cuttle.input(s, seat, { n, c, as: 'p' });
    }
    const mine = look(s, seat).me.hand[0];
    for (const junk of [null, 'win', { n: n - 1, d: 1 }, { n, c: 99, as: 'p' }, { n, c: NaN, as: 't' }, { n, c: mine, as: 'win' }, { n, c: mine, as: 's', x: 51 },
      { n, u: 'peek' }, { n, u: 'extra' }, { n, u: 'constructor' }, { n, ok: 1 }, { n, two: 1 }, { n, g: [mine, mine] }]) cuttle.input(s, seat, junk);
    expect(JSON.stringify(s)).toBe(before);
    cuttle.input(s, seat, { n, d: 1 });
    expect(look(s, seat).mine).toBe(false);
  });
});
