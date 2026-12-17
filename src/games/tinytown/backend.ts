/**
 * What Tiny Town's screens ask of the server: the calls of the `tinytown` function, exactly as shared/tinytown/server.ts reads
 * them (`body.type`). The school's server is `liveTinyTown`; the preview runs the very same rules in the browser through
 * `fromServer` with memory services. Nothing that counts is decided here: the server marks every answer and counts every brick.
 */
import { askGameFunction } from '../../lib/gameFunction';
import type { Progress } from '../../../shared/tinytown/progress';
import type { AnswerReply, CartReply, FinishReply, LoadReply, MapState, Reply, SaveReply } from '../../../shared/tinytown/server';

export type { AnswerReply, CartReply, FinishReply, LoadReply, MapState, SaveReply };

export interface TinyTownBackend {
  /** Loads map `map`'s town (map 1 if not given or not open) and every map's state. */
  load(map?: number): Promise<LoadReply>;
  /** A new brick cart: its seed and questions (none with maths off). */
  cart(): Promise<CartReply>;
  answer(seed: string, slot: number, value: number, ms: number): Promise<AnswerReply>;
  finish(seed: string): Promise<FinishReply>;
  /** Saves the town (Little City's town code). Refused with code 'bricks' if it uses more bricks than were earned. */
  save(code: string, map: number): Promise<SaveReply>;
  guideDone(): Promise<Progress>;
}

/** A refusal or failure, with words a child can be shown, and the server's code ('busy', 'turns', 'bricks' ...). */
export class TinyTownError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

export type Send = (body: Record<string, unknown>) => Promise<Reply>;

export function fromServer(send: Send): TinyTownBackend {
  async function ask(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const r = await send(body);
    if (r.status === 200) return r.body;
    throw new TinyTownError(
      typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.',
      typeof r.body.code === 'string' ? r.body.code : undefined,
    );
  }
  return {
    load: async (map) => (await ask({ type: 'load', ...(map ? { map } : {}) })) as unknown as LoadReply,
    cart: async () => (await ask({ type: 'cart' })) as unknown as CartReply,
    answer: async (seed, slot, value, ms) => (await ask({ type: 'answer', seed, slot, value, ms })) as unknown as AnswerReply,
    finish: async (seed) => (await ask({ type: 'finish', seed })) as unknown as FinishReply,
    save: async (code, map) => (await ask({ type: 'save', code, map })) as unknown as SaveReply,
    guideDone: async () => (await ask({ type: 'guide' })).progress as Progress,
  };
}

/** The real school server. */
export const liveTinyTown: TinyTownBackend = fromServer((body) =>
  askGameFunction('tinytown', body, 'Tiny Town couldn’t be reached. Check the internet and try again.', 20_000),
);
