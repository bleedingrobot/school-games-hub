import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LADDER, activeKeys } from '../../shared/maths/ladder';
import { TABLES } from '../../shared/maths/config';
import { LadderCheer } from './LadderCheer';
import { cheerShown, nextCheer, noteLadderAnswer, setLadderCopyForTest, setLadderSource } from './ladderWatch';
import type { Cheer } from './ladderCheers';
import { questionOpened } from './questionLog';

const ladder = { on: true, placed: 'skipped' as const, placement: null, furthest: null };
const first = LADDER.find((s) => s.built && s.inAuto !== false)!;
const keys = activeKeys(first, TABLES);
const nextSkill = LADDER.slice(LADDER.indexOf(first) + 1).find((s) => s.built && s.inAuto !== false)!;
const DAY = 24 * 3600_000;
const start = Date.UTC(2026, 11, 1, 0, 0);

function drain(): Cheer[] {
  const out: Cheer[] = [];
  for (let c = nextCheer(); c; c = nextCheer()) {
    out.push(c);
    cheerShown(c);
  }
  return out;
}

/** Every key answered right and quick, twice (box 2: secure), on the given day. */
function answerAll(day: number, drained = true, extra: { helped?: boolean; ms?: number } = {}) {
  const seen: Cheer[] = [];
  for (const key of keys)
    for (let i = 0; i < 2; i++) {
      noteLadderAnswer({ key, correct: true, ms: extra.ms ?? 1000, helped: extra.helped }, start + day * DAY + i * 1000);
      if (drained) seen.push(...drain());
    }
  return seen;
}

describe('ladder pop-ups', () => {
  beforeEach(() => {
    localStorage.clear();
    setLadderCopyForTest('pupil-1', { facts: [], settings: {}, ladder });
  });
  afterEach(() => {
    setLadderSource(null);
    vi.useRealTimers();
  });

  it('cheer halfway, ticked off (with what is next) and fluent, once each, and only between questions, in games that mark on the page or on their server', async () => {
    // Help me answers, slow answers and keys off the ladder never cheer.
    noteLadderAnswer({ key: 'not-a-key', correct: true, ms: 1000 });
    answerAll(0, true, { helped: true });
    answerAll(0, true, { ms: 200_000 });
    expect(drain()).toEqual([]);

    const cheers = answerAll(0);
    expect(cheers.map((c) => c.kind)).toEqual(['halfway', 'ticked']);
    expect(cheers[1].line).toContain(first.label);
    expect(cheers[1].next).toBe(`Next up: ${nextSkill.label}.`);
    expect(answerAll(1).concat(answerAll(2)).map((c) => c.kind)).toContain('fluent');
    // A fresh read of the same pupil's ladder doesn't cheer the same skill again.
    setLadderCopyForTest('pupil-1', { facts: [], settings: {}, ladder });
    expect(answerAll(0)).toEqual([]);

    // The pop-up waits for the question box to close; a ticked-off skill's waiting "Halfway" is dropped as old news.
    localStorage.clear();
    setLadderCopyForTest('pupil-2', { facts: [], settings: {}, ladder });
    vi.useFakeTimers();
    render(<LadderCheer />);
    const closeQuestion = questionOpened('Test');
    act(() => {
      answerAll(0, false);
    });
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.queryByRole('status')).toBeNull();
    closeQuestion();
    act(() => vi.advanceTimersByTime(1500));
    expect(screen.getByRole('status').textContent).toContain('Skill ticked off!');
    expect(screen.getByRole('status').textContent).toContain('Next up:');

    // A game whose server marks the answers (no fact key on the page): the ladder is read again soon after, and the change cheered.
    const saved = keys.map((key) => ({ key, attempts: 2, correct: 2, avgMs: 1000, box: 2, lastSeen: start, quickDays: ['2026-12-01'] }));
    setLadderCopyForTest('pupil-3', { facts: [], settings: {}, ladder }, Date.now() - 60_000, async () => ({ facts: saved, settings: {}, ladder }));
    noteLadderAnswer({ key: undefined, ladderSkill: first.id, correct: true, ms: 1000 });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000);
    });
    expect(nextCheer()?.kind).toBe('ticked');
  });
});
