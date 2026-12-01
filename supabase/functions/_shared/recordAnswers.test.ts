import { afterEach, describe, expect, it, vi } from 'vitest';
import { batchIdFor, quickGroups, recordMathsAnswers, recordPackAnswers, type RpcWithData } from './recordAnswers';
import { setTiming } from '../../../shared/maths/untimed';

vi.mock('../../../shared/maths/slow', () => ({ SLOW_KEYS: new Set(['square:of']), quickMsForKey: (_k: string, base: number) => Math.max(12000, base) }));

const tables = { key: 'mul:6x7', correct: true, ms: 1000, at: 5 };

afterEach(() => vi.restoreAllMocks());

/** A stand-in database: record_fact_answers says how many it took (default all of them). */
function fakeDb(took?: (pack: string) => number | { code: string }) {
  return vi.fn<RpcWithData>(async (name, args) => {
    if (name !== 'record_fact_answers') return { data: null, error: null };
    const answer = took?.(String(args.pack)) ?? (args.answers as unknown[]).length;
    return typeof answer === 'number' ? { data: answer, error: null } : { data: null, error: answer };
  });
}

describe('saving marked maths answers', () => {

  it('the same save sent twice has the same batch ids, and a batch seen before is not counted for focuses again', async () => {
    const first = fakeDb();
    await recordMathsAnswers(first, 'student-1', [tables], 'seed-1:0', 'marble');
    const again = fakeDb(() => 0);
    const result = await recordMathsAnswers(again, 'student-1', [tables], 'seed-1:0', 'marble');
    expect(result.saved).toBe(0);
    const saveOf = (db: typeof first) => db.mock.calls.find(([name]) => name === 'record_fact_answers')![1];
    expect(saveOf(again).batch_id).toBe(saveOf(first).batch_id);
    // The skills switched on Admin > Ladder timing are loaded before saving, at most once a minute.
    expect(first.mock.calls[0][0]).toBe('ladder_timing_list');
    expect(again.mock.calls.some(([name]) => name === 'ladder_timing_list')).toBe(false);
    // A switched skill is timed (or untimed) in every game: bedmas switched to timed goes with the pack's quick time.
    setTiming([{ skill: 'bedmas', untimed: false }]);
    expect(quickGroups('generated', [{ key: 'bedmas:mul-first', correct: true, ms: 9000, at: 5 }]).map((g) => g.kind)).toEqual(['timed']);
    setTiming([]);
    expect(quickGroups('generated', [{ key: 'bedmas:mul-first', correct: true, ms: 9000, at: 5 }]).map((g) => g.kind)).toEqual(['untimed']);
    expect(again.mock.calls.some(([name]) => name === 'add_maths_focus_results')).toBe(false);
    // Saved answers also move the student's place on the ladder (it reads their records first); a save that took nothing new doesn't.
    expect(first.mock.calls.some(([name]) => name === 'space_maths_context')).toBe(true);
    expect(again.mock.calls.some(([name]) => name === 'space_maths_context')).toBe(false);
    // Untimed skills (order of operations) save in their own batch where any right answer is quick; times tables stay timed.
    const mixed = fakeDb();
    await recordMathsAnswers(mixed, 'student-1', [tables, { key: 'bedmas:mixed', correct: true, ms: 40000, at: 5 }], 'seed-2:0', 'lord', (o) => batchIdFor(o));
    const saves = mixed.mock.calls.filter(([name]) => name === 'record_fact_answers').map(([, a]) => a);
    expect(saves.map((a) => a.quick_ms)).toEqual([5000, 120000]);
    expect(saves.find((a) => a.quick_ms === 120000)?.answers).toHaveLength(1);
    expect(new Set(saves.map((a) => a.batch_id)).size).toBe(saves.length);
    // Two-step types (slow.ts) save in a batch of their own, with 12 seconds to be quick.
    const db = fakeDb();
    await recordMathsAnswers(db, 'student-1', [tables, { key: 'square:of', correct: true, ms: 11000, at: 5 }], 'seed-3:0', 'marble');
    const slowSaves = db.mock.calls.filter(([name]) => name === 'record_fact_answers').map(([, a]) => a);
    expect(slowSaves.map((a) => a.quick_ms)).toEqual([5000, 12000]);
    expect(new Set(slowSaves.map((a) => a.batch_id)).size).toBe(2);
    // A game with its own batch ids (Gem Keep, Monsters, Space, the bot games) gets the same split: its id stays on the timed part.
    const own = fakeDb();
    const packed = await recordPackAnswers(own, 'student-1', 'generated', 'gem-batch-1', [
      { key: 'times:tens', correct: true, ms: 7000, at: 5 },
      { key: 'bedmas:mixed', correct: true, ms: 40000, at: 5 },
      { key: 'square:of', correct: true, ms: 11000, at: 5 },
    ], 'gem-keep');
    const ownSaves = own.mock.calls.filter(([name]) => name === 'record_fact_answers').map(([, a]) => a);
    expect(ownSaves.map((a) => a.quick_ms)).toEqual([8000, 120000, 12000]);
    expect(ownSaves[0].batch_id).toBe('gem-batch-1');
    expect(new Set(ownSaves.map((a) => a.batch_id)).size).toBe(3);
    expect(packed).toEqual({ saved: 3, error: null });
    expect(await recordPackAnswers(fakeDb(() => ({ code: '40001' })), 'student-1', 'times-tables', 'b', [tables], 'gem-keep')).toEqual({ saved: 0, error: '40001' });
  });
});
