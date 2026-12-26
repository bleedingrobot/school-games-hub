/**
 * What Rocket Cars's screens ask of the server: the calls of the `rocketcars` function, exactly as shared/rocketcars/server.ts reads
 * them (`body.type`). The real school server is reached through src/data/rocketcars.ts; the preview's trial backend (./trial.ts)
 * runs the very same rules in this browser. Nothing that counts is decided here: the server makes and marks every question.
 */
import type { LiteracyEnd } from '../../../shared/literacy/show';
import type { Activity } from '../../../shared/rocketcars/config';
import type { AnswerReply, LoadReply, Reply, FinishReply, VisitReply } from '../../../shared/rocketcars/server';

export type { AnswerReply, LoadReply, FinishReply, VisitReply };

export interface RocketCarsBackend {
  load(): Promise<LoadReply>;
  /** The open visit if it has questions left, else a new one. */
  start(): Promise<VisitReply>;
  answer(seed: string, slot: number, value: number, ms: number, activity: Activity): Promise<AnswerReply>;
  /** Show me on a literacy question: its answer and why. */
  show(seed: string, slot: number): Promise<LiteracyEnd>;
  /** Keeps the game's own save. Returns the new version; on a clash, the version now kept (try again with it). */
  save(version: number, stash: Record<string, unknown>): Promise<{ ok: boolean; version: number }>;
  /** A race ended, or Pilot School was passed (counted at most one every MIN_FINISH_MS). */
  finish(): Promise<FinishReply>;
}

/** A refusal or failure, with words a child (or their teacher) can be shown. */
export class RocketCarsError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

export type Send = (body: Record<string, unknown>) => Promise<Reply>;

export function fromServer(send: Send): RocketCarsBackend {
  async function ask(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const r = await send(body);
    if (r.status === 200) return r.body;
    throw new RocketCarsError(
      typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.',
      typeof r.body.code === 'string' ? r.body.code : undefined,
    );
  }
  return {
    load: async () => (await ask({ type: 'load' })) as unknown as LoadReply,
    start: async () => (await ask({ type: 'start' })) as unknown as VisitReply,
    answer: async (seed, slot, value, ms, activity) => (await ask({ type: 'answer', seed, slot, value, ms, activity })) as unknown as AnswerReply,
    show: async (seed, slot) => (await ask({ type: 'show', seed, slot })) as unknown as LiteracyEnd,
    finish: async () => (await ask({ type: 'finish' })) as unknown as FinishReply,
    save: async (version, stash) => {
      const r = await send({ type: 'save', version, stash });
      if (r.status === 200) return { ok: true, version: Number(r.body.version) };
      if (r.status === 409 && typeof r.body.version === 'number') return { ok: false, version: r.body.version };
      throw new RocketCarsError(typeof r.body.error === 'string' ? r.body.error : 'Your game couldn’t be saved.');
    },
  };
}
