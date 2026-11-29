import { expect, it } from 'vitest';
import { copyToLadder } from './ladderCopy';

const answer = (key: string, correct = true, ms = 2000) => ({ key, correct, ms, at: 1_700_000_000_000, given: 42 });

it('copies Training times-table and division answers to the ladder through the training saver only', async () => {
  const calls: { name: string; args: Record<string, unknown> }[] = [];
  const rpc = async (name: string, args: Record<string, unknown>) => {
    calls.push({ name, args });
    return { data: name.includes('fact_answers') ? 1 : null, error: null };
  };
  const result = await copyToLadder(rpc, 'p1', 'b1', [answer('mul:6x7'), answer('div:42/6', false), answer('quick:dots5')]);
  const saves = calls.filter((c) => c.name.includes('fact_answers'));
  expect(saves.map((c) => [c.name, c.args.pack, (c.args.answers as { key: string }[]).map((a) => a.key)])).toEqual([
    ['record_training_fact_answers', 'times-tables', ['mul:6x7']],
    ['record_training_fact_answers', 'division', ['div:42/6']],
  ]);
  expect(saves.every((c) => c.args.quick_ms === 5000)).toBe(true);
  expect(result.saved).toBe(2);
  // Nothing on the ladder: nothing is called.
  calls.length = 0;
  expect(await copyToLadder(rpc, 'p1', 'b2', [answer('quick:dots5')])).toEqual({ saved: 0, failed: 0 });
  expect(calls).toEqual([]);
});
