/**
 * What Mini Golf's screens ask of the server: the calls of the `golf` function, exactly as shared/golf/server.ts reads
 * them (`body.type`). The real school server is reached through src/data/golf.ts; the preview's trial backend (./trial.ts)
 * runs the very same rules in this browser. Nothing that counts is decided here: the server makes and marks every question.
 */
import type { LiteracyEnd } from '../../../shared/literacy/show';
import type { Activity } from '../../../shared/golf/config';
import type { AnswerReply, LoadReply, Reply, RoundReply, VisitReply } from '../../../shared/golf/server';

export type { AnswerReply, LoadReply, RoundReply, VisitReply };

export interface GolfBackend {
  load(): Promise<LoadReply>;
  /** The open visit if it has questions left, else a new one. */
  start(): Promise<VisitReply>;
  answer(seed: string, slot: number, value: number, ms: number, activity: Activity): Promise<AnswerReply>;
  /** Show me on a literacy question: its answer and why. */
  show(seed: string, slot: number): Promise<LiteracyEnd>;
  /** Keeps the game's own save. Returns the new version; on a clash, the version now kept (try again with it). */
  save(version: number, stash: Record<string, unknown>): Promise<{ ok: boolean; version: number }>;
  /** All nine holes played (counted at most one every MIN_ROUND_MS). */
  round(): Promise<RoundReply>;
}

/** A refusal or failure, with words a child (or their teacher) can be shown. */
export class GolfError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

export type Send = (body: Record<string, unknown>) => Promise<Reply>;

export function fromServer(send: Send): GolfBackend {
  async function ask(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const r = await send(body);
    if (r.status === 200) return r.body;
    throw new GolfError(
      typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.',
      typeof r.body.code === 'string' ? r.body.code : undefined,
    );
  }
  return {
    load: async () => (await ask({ type: 'load' })) as unknown as LoadReply,
    start: async () => (await ask({ type: 'start' })) as unknown as VisitReply,
    answer: async (seed, slot, value, ms, activity) => (await ask({ type: 'answer', seed, slot, value, ms, activity })) as unknown as AnswerReply,
    show: async (seed, slot) => (await ask({ type: 'show', seed, slot })) as unknown as LiteracyEnd,
    round: async () => (await ask({ type: 'round' })) as unknown as RoundReply,
    save: async (version, stash) => {
      const r = await send({ type: 'save', version, stash });
      if (r.status === 200) return { ok: true, version: Number(r.body.version) };
      if (r.status === 409 && typeof r.body.version === 'number') return { ok: false, version: r.body.version };
      throw new GolfError(typeof r.body.error === 'string' ? r.body.error : 'Your game couldn’t be saved.');
    },
  };
}
