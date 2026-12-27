import { describe, expect, it } from 'vitest';
import { literacyFocus } from '../../../shared/literacy/pack';
import { receiptRight, type AskedQuestion } from '../../../shared/literacy/ask';
import type { FactAnswer } from '../../../shared/maths/leitner';
import { receipts, sealer } from '../_shared/literacyTokens';
import { makeHandler } from './handler';

function setup() {
  let n = 0;
  const state = { literacy: true, saved: new Map<string, FactAnswer[]>(), up: true };
  const handler = makeHandler({
    now: () => 1000,
    random: Math.random,
    randomHex: (bytes) => (++n).toString(16).padStart(bytes * 2, '0'),
    userIdFor: async (token) => (token === 'ana' || token === 'ben' ? token : null),
    context: async () => ({ facts: [], settings: {}, ...(state.literacy ? { focus: literacyFocus() } : {}) }),
    record: async (_player, once, answers) => {
      if (state.up && !state.saved.has(once)) state.saved.set(once, answers);
      return state.up;
    },
    ...sealer('secret', 'literacy-question'),
    receipt: receipts('secret').make,
  });
  const send = async (who: string, body: object) => {
    const reply = await handler(new Request('https://x.test', { method: 'POST', headers: { Authorization: `Bearer ${who}` }, body: JSON.stringify(body) }));
    return { status: reply.status, body: await reply.json() };
  };
  return { state, send };
}

describe('the literacy server function', () => {
  it('hands out questions with no answer in reach, marks each once, says why after a wrong one, and gives a receipt that is good only for that player; literacy ones too', async () => {
    const { state, send } = setup();
    const { questions } = (await send('ana', { type: 'ask', count: 12 })).body as { questions: AskedQuestion[] };
    expect(questions).toHaveLength(12);
    expect(questions.every((q) => q.literacy && q.token)).toBe(true);
    expect(JSON.stringify(questions)).not.toMatch(/"end"|"answer"|"factKey"|lit:/);

    const q = questions[0];
    const values = q.choices!;
    const replies = [];
    for (const value of values) replies.push((await send('ana', { type: 'mark', token: q.token, value })).body);
    const answer = replies[0].answer;
    expect(replies.map((r) => r.correct)).toEqual(values.map((v) => v === answer));
    expect(replies.find((r) => !r.correct).end).toMatchObject({ answer: q.choiceLabels![answer], why: expect.any(String) });
    expect(replies.find((r) => r.correct)).not.toHaveProperty('end');
    // However often it is sent, the first answer is the one that counts.
    expect([...state.saved.values()]).toEqual([[{ key: expect.stringMatching(/^lit:/), correct: values[0] === answer, ms: 0, at: 1000 }]]);

    const { good } = receipts('secret');
    for (const { receipt, correct } of replies) {
      expect(receiptRight(receipt)).toBe(correct);
      expect(await good('ana', receipt)).toBe(true);
      expect(await good('ben', receipt)).toBe(false);
      expect(await good('ana', receipt.replace(/\.[01]\./, correct ? '.0.' : '.1.'))).toBe(false);
    }
    // Turns on one device are marked and never saved.
    expect((await send('ana', { type: 'mark', token: questions[1].token, value: 0, practice: true })).status).toBe(200);
    expect(state.saved.size).toBe(1);

    // The same for a player on Literacy.
    {
      const { state, send } = setup();
      const { questions } = (await send('ana', { type: 'ask', count: 1 })).body as { questions: AskedQuestion[] };
      const { token } = questions[0];
      expect((await send('nobody', { type: 'ask', count: 1 })).status).toBe(401);
      expect((await send('ana', { type: 'ask', count: 13 })).status).toBe(400);
      expect((await send('ben', { type: 'mark', token, value: 0 })).status).toBe(400);
      expect((await send('ana', { type: 'mark', token: `${token.slice(0, -4)}AAAA`, value: 0 })).status).toBe(400);
      state.up = false;
      expect((await send('ana', { type: 'mark', token, value: 0 })).status).toBe(503);
      state.literacy = false;
      expect((await send('ana', { type: 'ask', count: 1 })).body.code).toBe('maths');
    }
  });
});
