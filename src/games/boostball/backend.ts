/**
 * What Boost Ball's screens ask of the server: the calls of the `boostball` function, exactly as shared/boostball/server.ts reads
 * them (`body.type`). Nothing that counts is decided here: the server makes and marks every question, and checks every match it
 * is asked to save (docs/BOOSTBALL-PLAN.md section 3). The reply types are the server's own.
 */
import { askGameFunction } from '../../lib/gameFunction';
import type { PublicProgress } from '../../../shared/boostball/progress';
import type { AnswerReply, FinishReply, GuideReply, LoadReply, QuitReply, Reply, ShopReply, StartReply } from '../../../shared/boostball/server';

export type { AnswerReply, FinishReply, GuideReply, LoadReply, PublicProgress, QuitReply, ShopReply, StartReply };

/** A match to start: the pupil's current league round, or a quick match of a size and level. */
export type StartOptions = { kind: 'league' } | { kind: 'quick'; size: 1 | 2 | 3; level: 'easy' | 'medium' | 'hard' | 'pro' };

/** A refusal or failure, with words a child (or their teacher) can be shown. `code` is the server's ('turns', 'done', 'off', 'busy', ...). */
export class BoostballError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

export type Send = (body: Record<string, unknown>) => Promise<Reply>;

/** Every call Boost Ball's screens make, on whatever answers `send`: the school's server, or the preview's pretend one. */
export function makeBackend(send: Send) {
  async function ask(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const r = await send(body);
    if (r.status === 200) return r.body;
    throw new BoostballError(
      typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.',
      typeof r.body.code === 'string' ? r.body.code : undefined,
    );
  }
  const progress = (r: Record<string, unknown>) => r.progress as PublicProgress;
  return {
    load: async (): Promise<LoadReply> => (await ask({ type: 'load' })) as unknown as LoadReply,
    start: async (opts: StartOptions): Promise<StartReply> => (await ask({ type: 'start', ...opts })) as unknown as StartReply,
    /** Marks a slot's answer once (slots 0..15 kickoffs, 16..23 maths pads); asking again gives the first mark. */
    answer: async (seed: string, slot: number, value: number, ms: number): Promise<AnswerReply> =>
      (await ask({ type: 'answer', seed, slot, value, ms })) as unknown as AnswerReply,
    /** Null: the server couldn't check the match (it isn't saved): `too-fast` or `not-done`. */
    async finish(seed: string, goalsFor: number, goalsAgainst: number): Promise<FinishReply | null> {
      try {
        return (await ask({ type: 'finish', seed, goalsFor, goalsAgainst })) as unknown as FinishReply;
      } catch (e) {
        if (e instanceof BoostballError && (e.code === 'not-done' || e.code === 'too-fast')) return null;
        throw e;
      }
    },
    /** Closes an open match without a result (it still counts as a go used today). */
    quit: async (seed: string): Promise<PublicProgress> => progress(await ask({ type: 'quit', seed })),
    /** A Garage buy: a question for that item (right buys, wrong keeps the coins). */
    shopAsk: async (item: string): Promise<ShopReply> => (await ask({ type: 'shop', ask: item })) as unknown as ShopReply,
    shopAnswer: async (value: number, ms: number): Promise<ShopReply> => (await ask({ type: 'shop', answer: value, ms })) as unknown as ShopReply,
    /** Fits an owned car, paint or boost colour. Free, no question. */
    fit: async (item: string): Promise<PublicProgress> => progress(await ask({ type: 'shop', fit: item })),
    /** The guided first go is done (or skipped): it isn't offered again on any device. */
    guideDone: async (): Promise<PublicProgress> => progress(await ask({ type: 'guide' })),
  };
}

export type Backend = ReturnType<typeof makeBackend>;

/** The real school server. */
export const liveBackend: Backend = makeBackend((body) =>
  askGameFunction('boostball', body, 'Boost Ball couldn’t be reached. Check the internet and try again.', 20_000));
