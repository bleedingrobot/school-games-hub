/**
 * Literacy questions for the games that ask in the browser (Gem Keep, Maths Monsters, Wormholes & Black Holes); see
 * ../_shared/literacyTokens.ts.
 *   ask  {count}                    -> {questions}: each as shown, with its `token`; 409 `maths` when the player is on Maths
 *   mark {token, value, practice?}  -> {correct, answer, end?, receipt}: marked, and saved once (never for practice)
 */
import type { AskedQuestion, MarkReply } from '../../../shared/literacy/ask';
import type { LiteracyEnd } from '../../../shared/literacy/show';
import type { FactAnswer } from '../../../shared/maths/leitner';
import { endIfWrong, makeRunQuestions, markQuestion, publicQuestion, sameAnswer, type MathsContext } from '../../../shared/maths/serverQuestions';
import { bearerToken, corsHeaders, readJsonBody } from '../_shared/http';
import { RateLimiter } from '../_shared/limits';

export interface Services {
  now(): number;
  random(): number;
  randomHex(bytes: number): string;
  /** Who owns this sign-in token? Null if it's missing, expired or fake. */
  userIdFor(token: string): Promise<string | null>;
  /** What to ask this player from (`subjectContext`). */
  context(player: string): Promise<MathsContext | 'busy'>;
  /** Saves a marked answer, once for each `once`. False when it couldn't be saved. */
  record(player: string, once: string, answers: FactAnswer[]): Promise<boolean>;
  seal(text: string): Promise<string>;
  open(token: string): Promise<string | null>;
  receipt(player: string, id: string, right: boolean): Promise<string>;
}

export const MAX_REQUESTS_PER_MINUTE = 60;
export const MAX_ASKED = 12;
const MAX_TOKEN = 6000;

/** What a token holds. */
interface Sealed {
  id: string;
  player: string;
  key: string;
  answer: number;
  end?: LiteracyEnd;
}

export function makeHandler(services: Services) {
  const limiter = new RateLimiter(() => services.now());

  return async function handleLiteracy(request: Request): Promise<Response> {
    const cors = corsHeaders(request.headers.get('Origin'));
    const reply = (status: number, body: object) =>
      new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return reply(405, { error: 'Not allowed.' });
    const signedIn = bearerToken(request);
    const player = signedIn ? await services.userIdFor(signedIn) : null;
    if (!player) return reply(401, { error: 'Please sign in again.' });
    if (!limiter.allow(player, MAX_REQUESTS_PER_MINUTE)) return reply(429, { error: 'Slow down a little!' });
    const body = (await readJsonBody(request)) as Record<string, unknown> | null;
    const busy = () => reply(503, { error: 'We couldn’t get your questions just now. Try again.' });
    const unread = () => reply(400, { error: 'That couldn’t be read.' });

    if (body?.type === 'ask') {
      const { count } = body;
      if (typeof count !== 'number' || !Number.isInteger(count) || count < 1 || count > MAX_ASKED) return unread();
      const context = await services.context(player);
      if (context === 'busy') return busy();
      // Only a literacy focus makes its own pack.
      if (!context.focus?.makePack) return reply(409, { error: 'You are on Maths now. Go back to the home page to change.', code: 'maths' });
      const made = makeRunQuestions(context, count, () => services.random());
      const questions: AskedQuestion[] = await Promise.all(
        made.map(async (q, slot) => {
          const sealed: Sealed = { id: services.randomHex(16), player, key: q.factKey, answer: q.answer, ...(q.end ? { end: q.end } : {}) };
          return { ...publicQuestion(q, slot), token: await services.seal(JSON.stringify(sealed)) };
        }),
      );
      return reply(200, { questions });
    }

    if (body?.type === 'mark') {
      const { token, value, practice } = body;
      if (typeof token !== 'string' || token.length > MAX_TOKEN || typeof value !== 'number' || !Number.isInteger(value)) return unread();
      const text = await services.open(token);
      const sealed = text ? (JSON.parse(text) as Sealed) : null;
      if (!sealed || sealed.player !== player) return unread();
      const q = { answer: sealed.answer, factKey: sealed.key, end: sealed.end } as Parameters<typeof markQuestion>[0];
      const marked = markQuestion(q);
      if (!marked) return unread();
      const correct = sameAnswer(value, marked.answer);
      if (practice !== true && !(await services.record(player, sealed.id, [{ key: marked.key, correct, ms: 0, at: services.now() }]))) {
        return reply(503, { error: 'We couldn’t check that one. Try again.' });
      }
      return reply(200, { correct, answer: marked.answer, ...endIfWrong(q, correct), receipt: await services.receipt(player, sealed.id, correct) } satisfies MarkReply);
    }
    return unread();
  };
}
