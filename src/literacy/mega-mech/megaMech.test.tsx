import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { BLASTS, goodAnswers, markBlast, OFFERS } from './blasts';
import { cardById, CARDS, check, STARTERS, written } from './cards';
import { fireBlast, goOn, MONSTERS, newGame, play, retry, saveGame, takeCard, type Game } from './engine';
import { MegaMech } from './MegaMech';

vi.mock('../../auth/AuthContext', () => ({ useAuth: () => ({ profile: { id: 'me' } }) }));
vi.mock('../../speech', () => ({ speak: vi.fn(), stopSpeaking: vi.fn() }));

const by = (text: string) => CARDS.find((c) => c.text === text)!;
const say = (...texts: string[]) => {
  const cards = texts.map(by);
  const done = check(cards);
  return done.ok ? written(cards, done.shape) : done.problem.say;
};

it('takes any proper order, writes it properly, and says what a wrong one needs', () => {
  expect(say('the giant mech', 'kicked the monster', 'on the beach', 'last night')).toBe('The giant mech kicked the monster on the beach last night.');
  expect(say('last night', 'the giant mech', 'loudly', 'kicked the monster')).toBe('Last night, the giant mech loudly kicked the monster.');
  expect(say('because', 'my little sister', 'yelled at the monster', 'a flying sheep', 'fired ten rockets')).toBe('Because my little sister yelled at the monster, a flying sheep fired ten rockets.');
  expect(say('a brave pilot', 'fired ten rockets', 'but', 'the giant mech', 'tripped the monster up')).toBe('A brave pilot fired ten rockets, but the giant mech tripped the monster up.');
  expect(say('a brave pilot', 'kicked the monster', 'and', 'the giant mech', 'tripped the monster up')).toBe('A brave pilot kicked the monster, and the giant mech tripped it up.');
  expect(say('kicked the monster')).toMatch(/^Who kicked the monster\?/);
  expect(say('and', 'the giant mech', 'kicked the monster')).toMatch(/goes in the middle/);
  expect(say('the giant mech', 'kicked the monster', 'my little sister', 'fired ten rockets')).toMatch(/joining word/);
  expect(say('the giant mech', 'kicked the monster', 'last night', 'at midnight')).toMatch(/One When card/);
  expect(new Set(CARDS.map((c) => c.id)).size).toBe(CARDS.length);
  expect(STARTERS).toHaveLength(21);
});

it('gives every Mega Blast a right answer and a wrong one', () => {
  for (const blast of BLASTS) {
    const good = goodAnswers(blast);
    expect(good.length).toBeGreaterThan(0);
    for (const answer of good) {
      expect(OFFERS[blast.link]).toContain(answer.word);
      expect(markBlast(blast, answer)).not.toBe('no');
    }
    expect(OFFERS[blast.link].some((word) => markBlast(blast, { word, place: 'middle', first: 'a' }) === 'no')).toBe(true);
  }
});

/** Plays every fight with who, did what and a joined part when there is one. */
function playOn(game: Game, stop: (g: Game) => boolean): Game {
  let g = game;
  for (let i = 0; i < 400 && !stop(g); i++) {
    const of = (kind: string) => g.hand.filter((id) => cardById(id).kind === kind);
    if (g.phase === 'blast') g = fireBlast(g, goodAnswers(BLASTS[g.blast!])[0]).game;
    else if (g.phase === 'card') g = takeCard(g, g.offers[0]);
    else if (g.phase === 'won') g = goOn(g);
    else if (g.phase === 'lost') g = retry(g);
    else g = play(g, [of('who')[0], of('did')[0], of('join')[0], of('who')[1], of('did')[1]]).game;
  }
  return g;
}

it('always deals a hand that can make a joined sentence, through all twelve monsters and on', () => {
  const won = playOn(newGame(7), (g) => g.phase === 'won');
  expect(won.battle).toBe(MONSTERS.length - 1);
  expect(won.deck).toHaveLength(STARTERS.length + MONSTERS.length - 1);
  const later = playOn(won, (g) => g.battle === MONSTERS.length && g.phase === 'turn');
  expect(later.foeMax).toBeGreaterThan(MONSTERS[0].hp);
});

it('hits harder for a new shape, and a lost fight starts again with every card', () => {
  const g = { ...newGame(3), foeHp: 9999 };
  const of = (kind: string) => g.hand.filter((id) => cardById(id).kind === kind);
  const plain = [of('who')[0], of('did')[0]];
  const first = play(g, plain);
  expect(first.boosts).toContain('New shape');
  expect(play({ ...g, shapes: ['who did'] }, plain).hit).toBeLessThan(first.hit);
  expect(() => play(g, ['nope'])).toThrow();
  const lost = play({ ...g, hp: 1 }, plain).game;
  expect(lost.phase).toBe('lost');
  expect(retry(lost)).toMatchObject({ phase: 'turn', hp: 100, battle: 0, deck: g.deck });
});

beforeEach(() => vi.useFakeTimers());
afterEach(() => { vi.useRealTimers(); localStorage.clear(); });

it('builds a sentence on screen, fires it, and picks up a saved game', () => {
  saveGame('me', newGame(3));
  render(<MemoryRouter><MegaMech /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: /Carry on: Crabzilla/ }));
  fireEvent.click(screen.getByRole('button', { name: /Help/ }));
  expect(screen.getByRole('status')).toHaveTextContent('Can you make it stronger?');
  fireEvent.click(screen.getByRole('button', { name: 'FIRE!' }));
  expect(screen.getByRole('button', { name: 'FIRE!' })).toBeDisabled();
  act(() => vi.advanceTimersByTime(8000));
  expect(screen.getByRole('img', { name: /^Crabzilla: / })).not.toHaveAccessibleName('Crabzilla: 80 of 80');
  expect(screen.getByText('Tap cards to build your sentence')).toBeVisible();
});
