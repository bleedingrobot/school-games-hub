import { readFileSync } from 'node:fs';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it, vi } from 'vitest';
import { AuthContext, type AuthState } from '../../auth/AuthContext';
import { makeDictionary } from './dictionary';
import { attack, finishBoss, freeTiles, hitFor, newBattle, pickPower, shuffle, spelled, teamOf, tilesFor, whyNot, wordsNow, type Battle } from './engine';
import { saveBattle } from './record';
import { TEAMS } from './teams';
import { WordBattle } from './WordBattle';

vi.mock('../../speech', async (real) => ({ ...(await real<object>()), speak: vi.fn(), stopSpeaking: vi.fn() }));

const dictionary = makeDictionary(readFileSync('src/literacy/word-battle/words.txt', 'utf8'));

it('always leaves a word to find, and every word it finds can be spelled from the tiles and played', () => {
  for (let seed = 1; seed <= 30; seed++) {
    let b: Battle = newBattle(seed, 'blaze', dictionary, 'easy', TEAMS[seed % TEAMS.length].id);
    for (let i = 0; i < 40 && b.phase !== 'lost' && b.phase !== 'won'; i++) {
      if (b.phase === 'pick') b = pickPower(b, b.offers[0], dictionary);
      else if (b.phase === 'finish') b = finishBoss(b, b.finish!.word, dictionary).battle;
      else {
        const words = wordsNow(b, dictionary);
        expect(words.length).toBeGreaterThan(0);
        for (const w of words.slice(0, 8)) expect(spelled(b, tilesFor(b, w) ?? [])).toBe(w);
        if (freeTiles(b).some((t) => t.text.length > 1)) expect(words[0]).toContain(teamOf(b).id);
        b = attack(b, tilesFor(b, words[i % words.length])!, dictionary).battle;
      }
    }
  }
});

it('hits harder for longer words and letter teams, and turns away words that are used, too short or not real', () => {
  const b = newBattle(5, 'shelly', dictionary, 'normal', 'igh');
  expect(hitFor(b, 'light').team).toBe(true);
  expect(hitFor(b, 'light').damage).toBeGreaterThan(hitFor(b, 'stone').damage);
  expect(hitFor(b, 'stones').damage).toBeGreaterThan(hitFor(b, 'stone').damage);
  expect(whyNot({ ...b, used: ['light'] }, 'light', dictionary)).toBe('used');
  expect([whyNot(b, 'at', dictionary), whyNot(b, 'lihgt', dictionary), whyNot(b, 'favourite', dictionary), whyNot(b, 'haka', dictionary)]).toEqual(['short', 'unknown', null, null]);
  // One free shuffle, then the monster gets its go.
  const once = shuffle(b, dictionary);
  expect([once.hurt, once.battle.foe.turns]).toEqual([0, 0]);
  expect(shuffle(once.battle, dictionary).battle.foe.turns).toBe(1);
});

it('brings a boss back once for a missed spelling, with the same word, then lets the pupil go on', () => {
  const start = newBattle(9, 'blaze', dictionary);
  const boss: Battle = { ...start, fight: 2, foe: { ...start.foe, id: 'gobblesaurus', hp: 1, max: 100 } };
  const down = (b: Battle) => attack({ ...b, foe: { ...b.foe, hp: 1 } }, tilesFor(b, wordsNow(b, dictionary)[0])!, dictionary).battle;
  const finish = down(boss);
  expect(finish.phase).toBe('finish');
  const word = finish.finish!.word;
  expect(finishBoss(finish, word, dictionary)).toMatchObject({ right: true, battle: { phase: 'pick', stats: { finished: [word], missed: [] } } });
  const back = finishBoss(finish, 'zzz', dictionary).battle;
  expect(back).toMatchObject({ phase: 'fight', foe: { hp: 20 }, stats: { missed: [word] } });
  const again = down(back);
  expect(again.finish).toEqual({ word, misses: 1 });
  expect(finishBoss(again, 'zzz', dictionary).battle.phase).toBe('pick');
});

it('starts a battle, takes typed words, says why a word is no good, and carries on where it was left', async () => {
  const auth = { status: 'signed-in', profile: { id: 'made-up', display_name: 'Calm Fox', avatar: {}, role: 'teacher' }, message: null } as unknown as AuthState;
  const open = () => render(<AuthContext.Provider value={auth}><MemoryRouter><WordBattle /></MemoryRouter></AuthContext.Provider>);
  const b = newBattle(3, 'volt', dictionary);
  saveBattle('made-up', b);
  open();
  fireEvent.click(await screen.findByRole('button', { name: /Carry on: Volt, fight 1/ }));
  const word = wordsNow(b, dictionary)[0];
  [...word].forEach((key) => fireEvent.keyDown(window, { key }));
  const line = document.querySelector('.wb-word')!;
  expect(line).toHaveTextContent(new RegExp(`^${word}$`));
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  expect(line).not.toHaveTextContent(new RegExp(`^${word}$`));
  fireEvent.keyDown(window, { key: word.at(-1)! });
  expect(line).toHaveTextContent(new RegExp(`^${word}$`));
  fireEvent.click(screen.getByRole('button', { name: 'Attack!' }));
  await waitFor(() => expect(JSON.parse(localStorage.getItem('sgh-word-battle-battle-made-up')!).battle.used).toEqual([word]));
  cleanup();
  open();
  expect(await screen.findByRole('button', { name: /Carry on: Volt/ })).toBeInTheDocument();
});
