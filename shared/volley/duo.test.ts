import { describe, expect, it } from 'vitest';
import { RIVALS } from './config';
import rules, { type VolleyMove, type VolleyState } from './duo';
import { endKing, endMatch, freshSave, mergeSaves, readSave, rivalState, type VolleySave } from './save';

const start = (setup: unknown, bots: [boolean, boolean], seed = 5): VolleyState =>
  rules.start({ seed, setup, bots, picks: [rules.readPick(null, 0, setup), rules.readPick(null, 1, setup)] } as never);
const run = (s: VolleyState, ms: number) => {
  for (let at = 0; at < ms && !rules.over(s); at += 50) rules.tick(s, 50);
};
const today = (date: string) => ({ date, unlimited: false, double: false });

describe('Blobby Beach Volley', () => {
  it('plays every rival and King of the Beach to an end, with small pictures for slow wifi', () => {
    for (const setup of [...RIVALS.map((_, n) => ({ m: 'tour', n, e: 0 })), { m: 'king' }]) {
      const s = start(setup, [true, true], 11);
      let biggest = 0;
      for (let i = 0; i < 40 && !rules.over(s); i++) {
        run(s, 15_000);
        biggest = Math.max(biggest, JSON.stringify(rules.view(s, 0)).length);
      }
      expect(rules.over(s), JSON.stringify(setup)).not.toBeNull();
      expect(biggest).toBeLessThan(400);
    }
  });

  it('shows each friend themselves on the left, and carries on exactly from a stored match', () => {
    const s = start({ m: 'duo', b: 1 }, [true, true]);
    run(s, 9000);
    const [a, b] = [rules.view(s, 0), rules.view(s, 1)] as { a: number[][]; s: number[] }[];
    expect(a.a[0][0]).toBe(1200 - b.a[1][0]);
    expect(a.s).toEqual([...b.s].reverse());
    const stored = JSON.parse(JSON.stringify(s)) as VolleyState;
    run(s, 30_000);
    run(stored, 30_000);
    expect(stored).toEqual(s);
  });

  it('gives stars for right answers only, and shrugs off junk', () => {
    const s = start({ m: 'duo', b: 0 }, [false, false]);
    while (!s.pause) rules.tick(s, 50);
    const had = s.stars[0];
    for (const right of [true, true]) rules.boost(s, 0, { id: 'a', right, quick: false });
    for (const right of [false, false]) rules.boost(s, 1, { id: 'b', right, quick: false });
    run(s, 6000);
    expect(s.pause).toBeNull();
    expect(s.stars).toEqual([had + 3, had]);
    const held = JSON.stringify([s.heard, s.stars, s.w.blobs[0].bits]);
    for (const junk of [null, 'win', {}, [1], [NaN, 1], [1, 99], [1, -1], ['2', 1], [1.5, 1]]) rules.input(s, 0, junk as VolleyMove);
    expect(JSON.stringify([s.heard, s.stars, s.w.blobs[0].bits])).toBe(held);
  });

  it('brings one new rival a day, gentler after a loss, and loses nothing when two devices save', () => {
    const day1 = today('2026-12-23');
    const win = { won: true, mine: 5, theirs: 1, rally: 9 };
    let s: VolleySave = freshSave();
    expect([0, 2, 3].map((n) => rivalState(s, n, day1))).toEqual(['open', 'open', 'locked']);
    for (const n of [0, 1, 2, 3]) s = endMatch(s, n, win, day1).save;
    expect(rivalState(s, 4, day1)).toBe('tomorrow');
    expect(rivalState(s, 4, { ...day1, double: true })).toBe('open');
    expect(rivalState(s, 4, today('2026-12-24'))).toBe('open');
    const lost = endMatch(s, 4, { won: false, mine: 2, theirs: 5, rally: 20 }, today('2026-12-24')).save;
    expect(lost.lost[4]).toBe(1);
    const king = endKing(s, { won: false, mine: 7, theirs: 3, rally: 12 }, day1).save;
    expect(mergeSaves(lost, king).best).toMatchObject({ king: 7, rally: 20, points: 27, stars: 8 });
    expect(readSave('junk')).toEqual(freshSave());
  });
});
