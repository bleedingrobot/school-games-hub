import { beforeEach, expect, it, vi } from 'vitest';
import { loadWordGame, saveWordGame } from '../data/literacy';
import { newGame, readGame, saveGame, mechSave, type Game } from './mega-mech/engine';
import { battleSave } from './word-battle/record';
import { factorySave, NEW_SAVE, readSave, writeSave } from './word-factory/rules';
import { openWordSave, sendWordSave, wordSaved } from './wordSaves';

vi.mock('../data/literacy', () => ({ loadWordGame: vi.fn(), saveWordGame: vi.fn() }));
const load = vi.mocked(loadWordGame);
const save = vi.mocked(saveWordGame);

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  vi.useFakeTimers();
  load.mockResolvedValue(null);
  save.mockImplementation(async (_g, version) => ({ saved: true, version: version + 1, won: 0, counted: false }));
  return () => vi.useRealTimers();
});

it('carries over play from before saving, then sends a run of moves as one save and a finished go at once', async () => {
  writeSave('me', { ...NEW_SAVE, coins: 50 });
  await openWordSave('word-factory', 'me');
  await vi.advanceTimersByTimeAsync(4000);
  expect(save.mock.calls).toEqual([['word-factory', 0, { ...NEW_SAVE, coins: 50 }, false]]);

  for (const coins of [60, 70]) {
    writeSave('me', { ...NEW_SAVE, coins });
    wordSaved('word-factory', 'me');
  }
  wordSaved('word-factory', 'me', true);
  await vi.advanceTimersByTimeAsync(0);
  expect(save.mock.calls.slice(1)).toEqual([['word-factory', 1, { ...NEW_SAVE, coins: 70 }, true]]);
  // Nothing new, so nothing is sent when it closes.
  sendWordSave();
  await vi.advanceTimersByTimeAsync(60_000);
  expect(save).toHaveBeenCalledTimes(2);
});

it('opens with the newest save, and joins two devices that were both played', async () => {
  load.mockResolvedValue({ stash: { ...NEW_SAVE, coins: 9, stars: [3] }, version: 5, won: 0 });
  await openWordSave('word-factory', 'me');
  expect(readSave('me')).toMatchObject({ coins: 9, stars: [3] });

  // Another device saves while this one is being played.
  save.mockResolvedValueOnce({ saved: false, version: 8, stash: { ...NEW_SAVE, coins: 20, stars: [1, 2], machines: ['oil'] } });
  writeSave('me', { ...NEW_SAVE, coins: 15, stars: [3], machines: ['labels'] });
  wordSaved('word-factory', 'me', true);
  await vi.advanceTimersByTimeAsync(10);
  const both = { ...NEW_SAVE, coins: 20, stars: [3, 2], machines: ['labels', 'oil'] };
  expect(save.mock.lastCall).toEqual(['word-factory', 8, both, true]);
  expect(readSave('me')).toEqual({ ...both, rush: [] });
});

it('still plays with no internet, and sends it all the next time', async () => {
  load.mockRejectedValue(new Error('offline'));
  save.mockRejectedValue(new Error('offline'));
  await openWordSave('word-factory', 'me');
  writeSave('me', { ...NEW_SAVE, coins: 5 });
  wordSaved('word-factory', 'me', true);
  await vi.advanceTimersByTimeAsync(10);
  expect(save).toHaveBeenCalledTimes(1);
  save.mockResolvedValue({ saved: true, version: 1, won: 0, counted: true });
  await vi.advanceTimersByTimeAsync(30_000);
  // The finished go is not lost.
  expect(save.mock.lastCall).toEqual(['word-factory', 0, { ...NEW_SAVE, coins: 5 }, true]);
});

it('keeps the best of each game over all its goes', async () => {
  const at = (stats: Partial<Game['stats']>, more: Partial<Game> = {}) => {
    const g = newGame(1);
    return { ...g, ...more, stats: { ...g.stats, ...stats } };
  };
  await openWordSave('mega-mech', 'me');
  saveGame('me', at({ sentences: 4, bestHit: 30 }, { battle: 2 }));
  saveGame('me', at({ sentences: 6, bestHit: 40, blasts: 1 }, { battle: 2, phase: 'lost' }));
  // A new game starts its own counts again.
  saveGame('me', at({}));
  saveGame('me', at({ sentences: 1, bestHit: 10 }));
  expect(mechSave.read('me')?.bests).toEqual({ hit: 40, monsters: 2, sentences: 7, blasts: 1 });
  expect(readGame('me')?.stats.sentences).toBe(1);
  await vi.advanceTimersByTimeAsync(10_000);
  // The lost game counted as a finished go.
  expect(save.mock.calls.filter((c) => c[3])).toHaveLength(1);

  const bests = { bestHit: 9, bestWord: 'cat', longest: 'monster', furthest: 2, crowns: { volt: 'hard' as const } };
  const joined = battleSave.merge(
    { bests, battle: null },
    { bests: { ...bests, bestHit: 30, bestWord: 'jigsaw', longest: 'cat', crowns: { volt: 'easy', shelly: 'normal' } }, battle: null },
  );
  expect(joined.bests).toEqual({ bestHit: 30, bestWord: 'jigsaw', longest: 'monster', furthest: 2, crowns: { volt: 'hard', shelly: 'normal' } });
  expect(factorySave.read('nobody')).toBeNull();
});
