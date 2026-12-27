/** The `literacy` function, for the games that ask in the browser (src/literacy/asks.ts). */
import type { AskedQuestion, MarkReply } from '../../shared/literacy/ask';
import { askGameFunction } from '../lib/gameFunction';
import { LiteracyAsks } from '../literacy/asks';

async function call<T>(body: object): Promise<T> {
  const reply = await askGameFunction('literacy', body, 'We couldn’t reach the server. Check the internet and try again.');
  if (reply.status !== 200) throw new Error(typeof reply.body.error === 'string' ? reply.body.error : 'Something went wrong. Try again.');
  return reply.body as T;
}

export const fetchLiteracyAsks = (): LiteracyAsks =>
  new LiteracyAsks({
    ask: async (count) => (await call<{ questions: AskedQuestion[] }>({ type: 'ask', count })).questions,
    mark: (token, value, practice) => call<MarkReply>({ type: 'mark', token, value, ...(practice ? { practice } : {}) }),
  });
