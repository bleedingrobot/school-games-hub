import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';
import { mondays, planProblem, USUAL_PLAN } from '../../shared/spelling/days';
import { hiddenPart } from '../../shared/spelling/decoys';
import { WORDS } from '../../shared/spelling/words';
import { hardest } from '../teacher/spelling/results';
import { SetWeek } from '../teacher/spelling/SetWeek';
import type { Go, MyWeek, PracticeWord, WeekDraft } from './data';
import { DayPlan } from './DayPlan';
import { gapOf, Practice, wordsForNow } from './Practice';
import { SpellingGo } from './SpellingGo';

const data = vi.hoisted(() => ({ saveWord: vi.fn(), finishGo: vi.fn(), saveWeek: vi.fn(), askForWord: vi.fn(), notePractised: vi.fn() }));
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
  fireEvent.change(screen.getByLabelText('Wednesday'), { target: { value: 'first' } });
  expect(screen.getByRole('alert')).toHaveTextContent('The first try has to come before the other days');
  expect(screen.getByRole('button', { name: 'Set this week' })).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Wednesday'), { target: { value: '' } });
  fireEvent.click(screen.getByRole('button', { name: 'Set this week' }));
  await waitFor(() => expect(onSaved).toHaveBeenCalledWith(3));
  const { items, days, starts } = data.saveWeek.mock.calls[0][2] as WeekDraft;
  expect(days).toEqual(['first', 'build', null, 'sentence', 'test']);
  expect(new Date(`${starts}T00:00:00Z`).getUTCDay()).toBe(1);
  expect(items.filter((i) => i.word === 'cough').map((i) => i.colours)).toEqual([['green', 'blue', 'red']]);
  expect(items.map((i) => i.word)).toContain('mātauranga');
  expect(items.map((i) => i.word)).not.toContain('zebra crossing');
  cleanup();
});

it('finds the words a class missed most and the gap in a sentence', () => {
  const word = (w: string, typed: string, right: boolean) => ({ word: w, parts: [w], back: false, typed, right, changed: false });
  const one = (student: string, words: ReturnType<typeof word>[], done = true) => ({ student, practised: 0, days: [], goes: [{ id: 1, kind: 'test' as const, again: false, done, colour: 'blue' as const, words }] });
  expect(hardest([one('a', [word('knee', 'nee', false), word('knot', 'knot', true)]), one('b', [word('knee', 'nee', false), word('knot', 'not', false)]), one('c', [word('knot', 'x', false)], false)], 'test'))
    .toEqual([{ word: 'knee', missed: 2, tried: 2, as: ['nee'] }, { word: 'knot', missed: 1, tried: 2, as: ['not'] }]);
  expect(gapOf('I hurt my knee, not my knees.', 'knee')).toEqual(['I hurt my', ', not my knees.']);
});

const word = (w: string, parts: string[], over: Partial<PracticeWord> = {}): PracticeWord => ({ word: w, parts, sentence: `Here is ${w} again.`, clip: 'aaaaaa', say: 'bbbbbb', times: 0, missed: true, ...over });

it('knows a plan that works, which Monday to start on, and which letters to hide', () => {
  expect(planProblem(USUAL_PLAN)).toBe('');
  expect(planProblem([null, null, null, 'game', null])).toBe('');
  expect(planProblem([null, null, null, null, null])).toMatch(/at least one/);
  expect(planProblem(['build', 'first', null, null, 'test'])).toMatch(/first try/);
  expect(planProblem(['first', 'test', 'game', null, null])).toMatch(/test/);
  expect(mondays('2026-12-29').usual).toBe('2026-12-28'); // a Tuesday
  expect(mondays('2026-12-30').usual).toBe('2027-01-04'); // a Wednesday
  expect(mondays('2027-01-03')).toMatchObject({ usual: '2027-01-04', all: expect.arrayContaining(['2026-12-28']) }); // a Sunday
  for (const w of WORDS) {
    const h = hiddenPart(w.parts);
    if (h) expect(h.wrong, w.word).not.toContain(w.parts[h.at]);
  }
  expect(WORDS.filter((w) => w.parts.length > 1 && hiddenPart(w.parts)).length / WORDS.length).toBeGreaterThan(0.95);
  // The missed words first, the least practised of those before the others.
  expect(wordsForNow([word('a', ['a'], { missed: false }), word('b', ['b'], { times: 2 }), word('c', ['c'])]).map((w) => w.word)).toEqual(['c', 'b', 'a']);
});

it('gives a missed day first, and says when the next one opens', () => {
  const day = (d: number, activity: 'first' | 'build' | 'game' | 'test', open: boolean, done: boolean) => ({ day: d, activity, opens: `2026-12-${28 + d}`, open, done });
  const week = (days: ReturnType<typeof day>[]) => ({ id: 1, stage: 'practice', first: 1, days }) as unknown as MyWeek & { days: ReturnType<typeof day>[] };
  const onDay = vi.fn();
  const show = (days: ReturnType<typeof day>[]) => render(<DayPlan week={week(days)} free={false} busy={false} today="2026-12-30" onDay={onDay} />);
  show([day(0, 'first', true, true), day(1, 'build', true, false), day(2, 'game', true, false), day(3, 'test', false, false)]);
  fireEvent.click(screen.getByRole('button', { name: 'Start Tuesday’s activity' }));
  expect(onDay).toHaveBeenCalledWith(expect.objectContaining({ day: 1 }));
  cleanup();
  show([day(0, 'first', true, true), day(1, 'build', false, false), day(3, 'test', false, false)]);
  expect(screen.queryByRole('button')).toBeNull();
  expect(screen.getByText(/The next one opens on Tuesday 29 December: Build the words/)).toBeInTheDocument();
});

it('plays the Word Eater to the end, and asks again if the day can’t be saved', async () => {
  data.notePractised.mockResolvedValue(undefined);
  const onDone = vi.fn().mockRejectedValueOnce(new Error('no')).mockResolvedValue(undefined);
  render(<MemoryRouter><Practice week={{ id: 1, rule: '', practice: [word('knee', ['kn', 'ee'])] }} activity="game" back="/spelling" onDone={onDone} /></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Start' }));
  const hidden = hiddenPart(['kn', 'ee'])!;
  fireEvent.click(screen.getByRole('button', { name: hidden.wrong[0] }));
  expect(screen.getByText(/Not those ones/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: ['kn', 'ee'][hidden.at] }));
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  type('nee');
  fireEvent.click(screen.getByRole('button', { name: 'Check' }));
  type('ne');
  fireEvent.click(screen.getByRole('button', { name: 'Check' }));
  expect(screen.getByText('knee')).toBeInTheDocument(); // two slips: the word is shown to copy
  type('knee');
  fireEvent.click(screen.getByRole('button', { name: 'Check' }));
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(screen.getByRole('heading', { name: 'You won back every word!' })).toBeInTheDocument();
  expect(data.notePractised).toHaveBeenCalledWith(1, 'knee');
  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));
  await waitFor(() => expect(screen.queryByText(/couldn’t save/)).toBeNull());
  expect(onDone).toHaveBeenCalledTimes(2);
});
