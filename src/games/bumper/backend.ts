/**
 * What Bumper Car Battle's screens ask of the server: the calls of the `bumper` function, exactly as shared/bumper/server.ts reads
 * them (`body.type`). The real school server is reached through src/data/bumper.ts; the preview's trial backend (./trial.ts)
 * runs the very same rules in this browser. Nothing that counts is decided here: the server makes and marks every question.
 */
import type { LiteracyEnd } from '../../../shared/literacy/show';
import type { Activity } from '../../../shared/bumper/config';
import type { AnswerReply, FinishReply, LoadReply, Reply, VisitReply } from '../../../shared/bumper/server';

export type { AnswerReply, FinishReply, LoadReply, VisitReply };

export interface BumperBackend {
  load(): Promise<LoadReply>;
  /** The open visit if it has questions left, else a new one. */
  start(): Promise<VisitReply>;
  answer(seed: string, slot: number, value: number, ms: number, activity: Activity): Promise<AnswerReply>;
  /** Show me on a literacy question: its answer and why. */
  show(seed: string, slot: number): Promise<LiteracyEnd>;
  /** A level was finished: the server checks order, the day's new levels and the gap. */
  finish(level: number): Promise<FinishReply>;
  /** Keeps the game's own save. Returns the new version; on a clash, the version now kept (try again with it). */
  save(version: number, stash: Record<string, unknown>): Promise<{ ok: boolean; version: number }>;
}

/** A refusal or failure, with words a child (or their teacher) can be shown. */
export class BumperError extends Error {
  constructor(message: string, readonly code?: string, readonly status?: number, readonly body?: Record<string, unknown>) {
    super(message);
  }
}

export type Send = (body: Record<string, unknown>) => Promise<Reply>;

export function fromServer(send: Send): BumperBackend {
  async function ask(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const r = await send(body);
    if (r.status === 200) return r.body;
    throw new BumperError(
      typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.',
      typeof r.body.code === 'string' ? r.body.code : undefined,
      r.status,
      r.body,
    );
  }
  return {
    load: async () => (await ask({ type: 'load' })) as unknown as LoadReply,
    start: async () => (await ask({ type: 'start' })) as unknown as VisitReply,
    answer: async (seed, slot, value, ms, activity) => (await ask({ type: 'answer', seed, slot, value, ms, activity })) as unknown as AnswerReply,
    show: async (seed, slot) => (await ask({ type: 'show', seed, slot })) as unknown as LiteracyEnd,
    finish: async (level) => (await ask({ type: 'finish', level })) as unknown as FinishReply,
    save: async (version, stash) => {
      const r = await send({ type: 'save', version, stash });
      if (r.status === 200) return { ok: true, version: Number(r.body.version) };
      if (r.status === 409 && typeof r.body.version === 'number') return { ok: false, version: r.body.version };
      throw new BumperError(typeof r.body.error === 'string' ? r.body.error : 'Your game couldn’t be saved.');
    },
  };
}
