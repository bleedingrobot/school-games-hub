/**
 * Literacy in any game whose server keeps an open set of questions (docs/plans/literacy-in-hub/PLAN.md). The game's own rules
 * know nothing about it: this goes round them, in one place, and adds what a literacy question needs. A maths question passes
 * straight through. The bank isn't imported here, so a preview in the browser can use it too.
 *   show {seed, slot}  Show me: the answer and why, only for the question they are on
 *   answer             a wrong literacy answer also carries the answer and why (`end`)
 */
import type { Question } from '../maths/skillPack';
import { isLiteracyKey } from './show';

interface Kept {
  questions: Question[];
  marks: Record<string, boolean>;
}
type Open = (...args: never[]) => Promise<Kept | null | 'busy'>;
interface Reply {
  status: number;
  body: Record<string, unknown>;
}

/**
 * `handle(services, player, body)` with literacy added. A game calls its open set `openVisit` with a `seed`; the two-player
 * games' shared rules call it `openSet` with a `set`.
 */
export async function withLiteracy<S extends object>(
  handle: (services: S, player: string, body: Record<string, unknown>) => Promise<Reply>,
  services: S,
  player: string,
  body: Record<string, unknown>,
): Promise<Reply> {
  const type = body.type ?? body.action;
  if (type !== 'show' && type !== 'answer') return handle(services, player, body);
  const name = 'openSet' in services ? 'openSet' : 'openVisit';
  const openSet = (services as Record<string, unknown>)[name] as Open;
  const slot = body.slot as number;

  if (type === 'show') {
    const args = name === 'openSet' ? [player, body.game] : [player];
    const open = await openSet(...(args as never[]));
    if (open === 'busy') return { status: 503, body: { error: 'The game is busy. Try again in a moment.', code: 'busy' } };
    const id = open && ('seed' in open ? open.seed : 'id' in open ? open.id : null);
    if (!open || id !== (body.seed ?? body.set)) return { status: 409, body: { error: 'That set has finished. Here comes a new one!', code: 'ended' } };
    const end = open.questions[slot]?.end;
    // Only the question they are on: never a look at the ones to come.
    return end && slot === Object.keys(open.marks).length ? { status: 200, body: { ...end } } : { status: 400, body: { error: 'That couldn’t be read.', code: 'bad' } };
  }

  // The set as the rules read it, before the answer closes it.
  let seen: Kept | null = null;
  const watched = {
    ...services,
    [name]: async (...args: never[]) => {
      const open = await openSet(...args);
      if (open && open !== 'busy') seen = open;
      return open;
    },
  } as S;
  const reply = await handle(watched, player, body);
  const end = (seen as Kept | null)?.questions[slot]?.end;
  return reply.status === 200 && reply.body.correct === false && end ? { ...reply, body: { ...reply.body, end } } : reply;
}

/** True when a set made earlier asks the other subject from the one picked now, so the game starts a fresh one. */
export const otherSubject = (questions: readonly Question[], literacy: boolean): boolean => questions.some((q) => isLiteracyKey(q.factKey) !== literacy);
