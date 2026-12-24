import { describe, expect, it } from 'vitest';
import type { Seat } from '../duo/types';
import { CARDS, cardNumber, CREWS, type CrewId } from './cards';
import { ANSWER_SPARKS, CELLS, deckWith, goodDeck, RIVALS, starterDeck } from './config';
import rumble, { flip, movesOf, unpack, type RumbleState, type RumbleView } from './duo';

const start = (setup: unknown, bots: [boolean, boolean], seed = 5): RumbleState =>
  rumble.start({ seed, setup, bots, picks: [rumble.readPick(null, 0, setup), rumble.readPick({ crew: 1 }, 1, setup)] });
const look = (s: RumbleState, seat: Seat = 0) => rumble.view(s, seat) as RumbleView;

describe('Rumblewild', () => {
  it('has a prize for every rival, and a fair deck for every crew and rival', () => {
    const won = RIVALS.flatMap((r) => ('card' in r.prize ? [r.prize.card] : []));
    expect(new Set(won)).toEqual(new Set(CARDS.filter((c) => !c.basic && !c.token).map((c) => c.id)));
    for (const [i] of CREWS.entries()) expect(goodDeck(starterDeck(i as CrewId), i as CrewId)).toBe(true);
    for (const r of RIVALS) {
      expect(goodDeck(deckWith(r.crew, r.extra), r.crew), r.name).toBe(true);
      expect(CARDS[cardNumber(r.face)], r.name).toBeDefined();
      for (const id of r.extra ?? []) expect([null, r.crew], `${r.name}: ${id}`).toContain(CARDS[cardNumber(id)].crew);
    }
    expect(CARDS[54].token).toBe(true);
  });

  it('always ends, carries on from a saved copy, and shows both sides the same board turned round', () => {
    // Every first hand has a critter the first sparks can pay for.
    for (let seed = 1; seed <= 60; seed++) {
      const s = start({ kind: 'rival', rival: 0, help: 0 }, [false, true], seed);
      for (const side of s.sides) expect(side.hand.some((n) => CARDS[n].kind === 'critter' && CARDS[n].cost <= 2), `seed ${seed}`).toBe(true);
    }
    for (const rival of [0, 9, 24]) {
      let s = start({ kind: 'rival', rival, help: 0 }, [true, true], rival + 1);
      let n = 0;
      for (; !rumble.over(s) && n < 4000; n++) {
        s.think = 0;
        rumble.tick(s, 100);
        if (n === 20) s = JSON.parse(JSON.stringify(s));
        const [a, b] = [look(s), look(s, 1)];
        expect(JSON.stringify(a).length).toBeLessThan(1800);
        expect(a.units.map(unpack).map((x) => [x.u, x.at])).toEqual(b.units.map(unpack).map((x) => [x.u, flip(x.at)]));
        expect(new Set(s.units.map((x) => x.at)).size).toBe(s.units.length);
      }
      expect(rumble.over(s), RIVALS[rival].name).not.toBeNull();
    }
  });

  it('gives a right answer one extra spark next turn, and a friend who goes quiet still loses their turn', () => {
    const s = start({ kind: 'friend', land: 0 }, [false, false]);
    const on = s.now;
    const off = (1 - on) as Seat;
    expect([look(s, off).me.ask, look(s, on).me.ask]).toEqual([true, false]);
    rumble.boost(s, off, { id: 'a', right: true, quick: false });
    rumble.boost(s, off, { id: 'b', right: true, quick: false });
    expect(s.sides[off].bonus).toBe(ANSWER_SPARKS);
    for (let ms = 0; ms < 60_000 && s.now === on; ms += 100) rumble.tick(s, 100);
    expect(s.now).toBe(off);
    // Two to start with, one for going second, one for the answer.
    expect(look(s, off).me.sparks).toBe(3 + ANSWER_SPARKS);
    expect(look(s, on).me.ask).toBe(true);
  });

  it('shrugs off junk, cheating and the other side’s turn', () => {
    const s = start({ kind: 'rival', rival: 'x' }, [false, true]);
    const before = JSON.stringify(s);
    const mine = s.units[0];
    const theirs = s.units[1];
    for (const junk of [null, 'win', {}, { t: 1, m: 'x' }, { t: 1, m: [mine.u, 999] }, { t: 1, m: [theirs.u, 12] }, { t: 1, a: [mine.u, theirs.u] }, { t: 1, c: [0, 53, 1, 0] },
      { t: 1, c: [0, s.sides[0].hand[0], 20, 0] }, { t: 1, p: [theirs.u] }, { t: 9, e: 1 }, { t: 1, w: [NaN] }]) rumble.input(s, 0, junk);
    rumble.input(s, 1, { t: 1, e: 1 });
    expect(JSON.stringify(s)).toBe(before);
    const to = movesOf(s, mine)[0];
    rumble.input(s, 0, { t: 1, m: [mine.u, to] });
    rumble.input(s, 0, { t: 1, m: [mine.u, (to + 1) % CELLS] });
    expect(s.units[0].at).toBe(to);
    expect(rumble.readPick({ crew: 0, deck: Array(20).fill(53) }, 0, null)).toEqual({ crew: 0, deck: starterDeck(0) });
  });
});
