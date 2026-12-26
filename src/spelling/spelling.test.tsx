import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';
import { hardest } from '../teacher/spelling/results';
import { SetWeek } from '../teacher/spelling/SetWeek';
import type { Go, WeekDraft } from './data';
import { gapOf } from './Practice';
import { SpellingGo } from './SpellingGo';

const data = vi.hoisted(() => ({ saveWord: vi.fn(), finishGo: vi.fn(), saveWeek: vi.fn(), askForWord: vi.fn() }));
const say = vi.hoisted(() => ({ sayInTest: vi.fn(), sayInPractice: vi.fn(), hush: vi.fn(), loadAhead: vi.fn() }));
vi.mock('./data', async (original) => ({ ...(await original<typeof import('./data')>()), ...data }));
vi.mock('./say', () => say);

const go = (over: Partial<Go> = {}): Go => ({
  id: 7, week: 1, kind: 'test', again: false, done: false,
  words: [{ clip: 'aaaaaa', say: 'bbbbbb', typed: 'nee' }, { clip: 'cccccc', say: 'dddddd', typed: null }], ...over,
});
const type = (word: string) => [...word].forEach((key) => fireEvent.keyDown(window, { key }));

beforeEach(() => vi.clearAllMocks());

it('carries on a test at the next word, keeps what was typed when it can’t save, and shows marks only at the end', async () => {
  data.saveWord.mockRejectedValueOnce(new Error('That didn’t save.')).mockResolvedValue('ok');
  data.finishGo.mockResolvedValue(go({ done: true, words: [
    { clip: 'aaaaaa', say: 'bbbbbb', typed: 'nee', word: 'knee', parts: ['kn', 'ee'], back: false, right: false },
    { clip: 'cccccc', say: 'dddddd', typed: 'knot', word: 'knot', parts: ['kn', 'o', 't'], back: true, right: true },
  ] }));
  render(<SpellingGo go={go()} onLeave={() => {}} />);
  fireEvent.click(screen.getByRole('button', { name: 'Carry on' }));
  expect(screen.getByText('Word 2 of 2')).toBeInTheDocument();
  expect(say.sayInTest).toHaveBeenCalledTimes(1);
  type('knot');
  fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
  expect(await screen.findByText('That didn’t save.')).toBeInTheDocument();
  await waitFor(() => expect(screen.getByRole('button', { name: 'Finish' })).toBeEnabled());
  fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
  expect(await screen.findByRole('heading', { name: 'Check your words' })).toBeInTheDocument();
  expect(data.saveWord).toHaveBeenLastCalledWith(7, 1, 'knot');
  expect(screen.queryByText('knee')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Hand in my test' }));
  expect(await screen.findByRole('heading', { name: 'You spelled 1 of 2' })).toBeInTheDocument();
  expect(screen.getByText('You wrote: nee')).toBeInTheDocument();
  expect(screen.getByText(/You remembered knot from before/)).toBeInTheDocument();
});

it('sets one of the school’s weeks, merges a word that is there twice, and asks for a word Bella hasn’t recorded', async () => {
  data.saveWeek.mockResolvedValue(3);
  data.askForWord.mockResolvedValue(undefined);
  const onSaved = vi.fn();
  render(<MemoryRouter><SetWeek classId="c1" yearLevel={6} editing={null} used={new Set()} onSaved={onSaved} onAsked={() => {}} onCancel={() => {}} /></MemoryRouter>);
  fireEvent.change(screen.getByLabelText(/Pick one of the school/), { target: { value: '3' } });
  fireEvent.change(screen.getByLabelText(/Add your own words/), { target: { value: 'cough, matauranga, zebra crossing' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add words' }));
  fireEvent.click(screen.getByRole('button', { name: 'Use mātauranga' }));
  fireEvent.click(screen.getByRole('button', { name: 'Ask for it' }));
  await waitFor(() => expect(data.askForWord).toHaveBeenCalledWith('zebra crossing', ''));
  fireEvent.click(screen.getByRole('button', { name: 'Set this week' }));
  await waitFor(() => expect(onSaved).toHaveBeenCalledWith(3));
  const { items } = data.saveWeek.mock.calls[0][2] as WeekDraft;
  expect(items.filter((i) => i.word === 'cough').map((i) => i.colours)).toEqual([['green', 'blue', 'red']]);
  expect(items.map((i) => i.word)).toContain('mātauranga');
  expect(items.map((i) => i.word)).not.toContain('zebra crossing');
  cleanup();
});

it('finds the words a class missed most and the gap in a sentence', () => {
  const word = (w: string, typed: string, right: boolean) => ({ word: w, parts: [w], back: false, typed, right, changed: false });
  const one = (student: string, words: ReturnType<typeof word>[], done = true) => ({ student, practised: 0, goes: [{ id: 1, kind: 'test' as const, again: false, done, colour: 'blue' as const, words }] });
  expect(hardest([one('a', [word('knee', 'nee', false), word('knot', 'knot', true)]), one('b', [word('knee', 'nee', false), word('knot', 'not', false)]), one('c', [word('knot', 'x', false)], false)], 'test'))
    .toEqual([{ word: 'knee', missed: 2, tried: 2, as: ['nee'] }, { word: 'knot', missed: 1, tried: 2, as: ['not'] }]);
  expect(gapOf('I hurt my knee, not my knees.', 'knee')).toEqual(['I hurt my', ', not my knees.']);
});
