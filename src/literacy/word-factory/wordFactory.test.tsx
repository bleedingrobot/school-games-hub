import { readFileSync } from 'node:fs';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';
import { AuthContext, type AuthState } from '../../auth/AuthContext';
import { makeDictionary } from '../word-battle/dictionary';
import { buy, finishShift, isBoss, leversFor, markParts, NEW_SAVE, openShift, orderFor, ordersFor, SHIFTS, STAGES, wingOf } from './rules';
import { WordFactory } from './WordFactory';
import { RUSHES, rushWord, WINGS } from './words';

vi.mock('../../speech', async (real) => ({ ...(await real<object>()), speak: vi.fn(), stopSpeaking: vi.fn() }));

const dictionary = makeDictionary(readFileSync('src/literacy/word-battle/words.txt', 'utf8'));

it('joins every order into a real word, with the right lever there to pull, and can make every rush word', () => {
  // The list stops at 10 letters.
  for (const { words } of WINGS) for (const w of words) {
    if (w.word.length <= 10) expect(dictionary.has(w.word), w.word).toBe(true);
    if (w.suffix) expect(leversFor(w).map((l) => l.join), w.word).toContain(w.join);
    expect(w.gap.join(' ')).not.toContain(w.word);
  }
  for (const r of RUSHES) {
    const made = ['', ...r.prefixes].flatMap((p) => ['', ...r.suffixes].map((s) => rushWord(r.base, p, s)));
    for (const w of r.words) expect(made).toContain(w);
  }
});

it('puts the right parts on the shelf for every order, and doesn’t count another real word as a miss', () => {
  for (let shift = 0; shift < SHIFTS; shift++) {
    const orders = ordersFor(shift, Math.random, false);
    expect(orders).toHaveLength(isBoss(shift) ? 8 : 6);
    for (const o of orders) {
      expect(markParts(o, o.word)).toBe('right');
      expect(o.bases).toContain(o.word.base);
      if (o.word.prefix) expect(o.prefixes).toContain(o.word.prefix);
      if (o.word.suffix) expect(o.suffixes).toContain(o.word.suffix);
    }
  }
  const shiny = orderFor(STAGES, wingOf(STAGES).words.find((w) => w.word === 'shiny')!, Math.random, false);
  expect(shiny.suffixes).not.toContain('ing');
  expect(markParts(shiny, { prefix: '', base: 'shine', suffix: '' })).toBe('needs-more');
  expect(markParts(shiny, { prefix: '', base: 'write', suffix: 'er' })).toBe('other-word');
  expect(markParts(shiny, { prefix: '', base: 'write', suffix: 'est' })).toBe('parts');
});

it('opens shifts in order, keeps the best stars, and sells a machine once', () => {
  const one = finishShift(NEW_SAVE, 0, { misses: 0, coins: 100, rush: 4, streak: 6 });
  expect([openShift(NEW_SAVE, 1), openShift(one, 1), openShift(one, 2)]).toEqual([false, true, false]);
  const again = finishShift(one, 0, { misses: 5, coins: 20, rush: 2, streak: 1 });
  expect([again.stars[0], again.rush[0], again.bestStreak, again.coins]).toEqual([3, 4, 6, 120]);
  const bought = buy(again, 'labels');
  expect([bought.coins, bought.machines, buy(bought, 'labels'), buy(bought, 'rocket')]).toEqual([40, ['labels'], bought, bought]);
});

it('takes an order from its meaning to the finished word', () => {
  const auth = { status: 'signed-in', profile: { id: 'made-up', display_name: 'Calm Fox', avatar: {}, role: 'teacher' }, message: null } as unknown as AuthState;
  render(<AuthContext.Provider value={auth}><MemoryRouter><WordFactory /></MemoryRouter></AuthContext.Provider>);
  fireEvent.click(screen.getByRole('button', { name: 'Start shift 1' }));
  fireEvent.click(screen.getByRole('button', { name: 'Start the machine' }));
  const word = WINGS[0].words.find((w) => screen.queryByText(w.meaning))!;
  fireEvent.click(screen.getByRole('button', { name: word.base }));
  if (word.prefix) fireEvent.click(screen.getByRole('button', { name: `${word.prefix}-` }));
  if (word.suffix) fireEvent.click(screen.getByRole('button', { name: `-${word.suffix}` }));
  fireEvent.click(screen.getByRole('button', { name: 'STAMP!' }));
  expect(screen.getByText(word.word)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Next customer' })).toBeInTheDocument();
});
