/** Preview only: literacy questions from the real server rules, run in this page (?literacy). Nothing is saved. */
import { literacyFocus } from '../../shared/literacy/pack';
import type { AskedQuestion, MarkReply } from '../../shared/literacy/ask';
import { LiteracyAsks } from '../../src/literacy/asks';
import { receipts, sealer } from '../../supabase/functions/_shared/literacyTokens';
import { makeHandler } from '../../supabase/functions/literacy/handler';

const handler = makeHandler({
  now: () => Date.now(),
  random: Math.random,
  randomHex: (bytes) => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, '0')).join(''),
  userIdFor: async () => 'you',
  context: async () => ({ facts: [], focus: literacyFocus(), settings: {} }),
  record: async () => true,
  ...sealer('preview', 'literacy-question'),
  receipt: receipts('preview').make,
});

async function call<T>(body: object): Promise<T> {
  const reply = await handler(new Request('https://preview.test', { method: 'POST', headers: { Authorization: 'Bearer you', 'Content-Type': 'application/json' }, body: JSON.stringify(body) }));
  // ?offline: nothing gets through.
  if (!reply.ok || new URLSearchParams(location.search).has('offline')) throw new Error('We couldn’t reach the server.');
  return reply.json() as Promise<T>;
}

export const literacyHere = (): LiteracyAsks | undefined => {
  if (!new URLSearchParams(location.search).has('literacy')) return undefined;
  const asks = new LiteracyAsks({
    ask: async (count) => (await call<{ questions: AskedQuestion[] }>({ type: 'ask', count })).questions,
    mark: (token, value) => call<MarkReply>({ type: 'mark', token, value }),
  });
  void asks.ready().catch(() => undefined);
  return asks;
};
