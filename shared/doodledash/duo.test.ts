import { describe, expect, it } from 'vitest';
import { gotIt, look } from './brain';
import { RIVALS, TIME, WORDS_IN } from './config';
import doodledash, { type DashMove, type DashState, type DashView } from './duo';
import { readInk } from './ink';
import { afterRival, afterWord, canPlay, newSave, openRivals, type DashSave } from './road';
import { SAMPLES } from './samples';
import { WORDS } from './words';
import type { Seat } from '../duo/types';

const start = (setup: unknown, bots: [boolean, boolean], seed = 5): DashState =>
  doodledash.start({ seed, setup, bots, picks: [doodledash.readPick(null, 0, setup), doodledash.readPick(null, 1, setup)] } as never);
const see = (s: DashState, seat: Seat = 0) => doodledash.view(s, seat) as DashView;
const until = (s: DashState, part: DashView['p']) => {
  for (let i = 0; i < 2000 && see(s).p !== part; i++) doodledash.tick(s, 100);
};
/** Both skip their questions, so the word comes. */
const toDrawing = (s: DashState) => {
  for (const seat of [0, 1] as Seat[]) for (let i = 0; i < 2; i++) doodledash.input(s, seat, 'pass' as DashMove);
  until(s, 'draw');
};

describe('Doodle Dash', () => {
  it('plays every rival to a result, with small pictures for slow wifi', () => {
    for (let rival = 0; rival < RIVALS.length; rival++) {
      let s = start({ rival, ease: 0 }, [true, true], rival + 1);
      let biggest = 0;
      let ms = 0;
      while (!doodledash.over(s) && ms < 15 * 60_000) {
        doodledash.tick(s, 100);
        ms += 100;
        if (ms % 1000 === 0) biggest = Math.max(biggest, JSON.stringify(see(s)).length);
        // The room keeps a match as JSON while everyone is away.
        if (ms % 20_000 === 0) s = JSON.parse(JSON.stringify(s)) as DashState;
      }
      expect(doodledash.over(s), RIVALS[rival].name).not.toBeNull();
      expect(biggest).toBeLessThan(1600);
    }
  });

  it('knows every word: each kept drawing is one Nib guesses', () => {
    expect(SAMPLES).toHaveLength(WORDS.length);
    expect(newSave().album).toHaveLength(WORDS.length);
    SAMPLES.forEach((all, w) => all.forEach((ink) => expect(gotIt(look(readInk(ink) ?? []), w, 5, false), WORDS[w].name).toBe(true)));
  });

  it('believes "Nib got it" only when its own Nib agrees, and never dates it back further than the wifi lag', () => {
    const s = start({ page: 'scrap' }, [false, false]);
    toDrawing(s);
    const { n, w } = see(s);
    const other = (w + 40) % WORDS.length;
    for (let i = 0; i < 30; i++) doodledash.tick(s, 100);
    doodledash.input(s, 0, ['g', n, SAMPLES[other][0], 900] satisfies DashMove);
    for (const junk of [null, 'win', ['g', n, 'not ink', 900], ['g', n + 1, SAMPLES[w][0], 900], ['t', n, 'splat'], ['g', n, 'A'.repeat(99_999), 1]]) doodledash.input(s, 1, junk);
    expect(see(s).done).toEqual([null, null]);
    for (let i = 0; i < 5; i++) doodledash.tick(s, 100);
    doodledash.input(s, 1, ['g', n, SAMPLES[w][0], 1] satisfies DashMove);
    expect(see(s).done).toEqual([null, 3500 - TIME.lag]);
    until(s, 'show');
    expect(see(s).pts).toEqual([0, 3]);
    expect(s.of).toBe(WORDS_IN.friend);
  });

  it('ends the Marathon after three misses', () => {
    const s = start({ marathon: true }, [false, true]);
    for (let i = 0; i < 6000 && !doodledash.over(s); i++) {
      if (see(s).p === 'break') doodledash.input(s, 0, 'pass' as DashMove);
      const v = see(s);
      if (v.p === 'draw' && v.n < 2) doodledash.input(s, 0, ['g', v.n, SAMPLES[v.w][0], 2000] satisfies DashMove);
      doodledash.tick(s, 100);
    }
    expect(doodledash.over(s)).toMatchObject({ winner: null, add: [{ words: 2 }, { words: 0 }] });
  });

  it('brings one new rival a day, and keeps the best of the album', () => {
    let save: DashSave = openRivals(newSave(), { today: '2026-12-23', unlimited: false, double: false });
    for (let i = 0; i < 3; i++) save = afterRival(save, i, { won: true, all: true, quick: false }).save;
    expect(canPlay(openRivals(save, { today: '2026-12-23', unlimited: false, double: false }), 3)).toBe(false);
    save = openRivals(save, { today: '2026-12-24', unlimited: false, double: false });
    expect([canPlay(save, 3), canPlay(save, 4)]).toEqual([true, false]);
    save = afterWord(afterWord(save, 7, 4200).save, 7, 9000).save;
    expect(save.board).toMatchObject({ rivals: 3, stars: 6, words: 1, fast: 4.2 });
  });
});
