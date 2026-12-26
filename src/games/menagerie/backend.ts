/**
 * What Menagerie's screens ask of the server: the calls of the `menagerie` function, exactly as shared/menagerie/server.ts
 * reads them (`body.type`). The real school server is reached through src/data/menagerie.ts; the preview's trial backend
 * (./trial.ts) runs the very same rules in this browser. Nothing that counts is decided here: the server makes and marks
 * every question.
 */
import type { LiteracyEnd } from '../../../shared/literacy/show';
import type { Activity } from '../../../shared/menagerie/config';
import type { AnswerReply, LoadReply, Reply, RunReply, VisitReply } from '../../../shared/menagerie/server';

export type { AnswerReply, LoadReply, VisitReply };

export interface MenagerieBackend {
  load(): Promise<LoadReply>;
  /** The open crate if it has questions left, else a new one. */
  start(): Promise<VisitReply>;
  answer(seed: string, slot: number, value: number, ms: number, activity: Activity): Promise<AnswerReply>;
  /** Show me on a literacy question: its answer and why. */
  show(seed: string, slot: number): Promise<LiteracyEnd>;
  /** A run ended with a tower this tall. */
  run(height: number): Promise<RunReply>;
}

/** A refusal or failure, with words a child (or their teacher) can be shown. */
export class MenagerieError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

export type Send = (body: Record<string, unknown>) => Promise<Reply>;

export function fromServer(send: Send): MenagerieBackend {
  async function ask(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const r = await send(body);
    if (r.status === 200) return r.body;
    throw new MenagerieError(
      typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.',
      typeof r.body.code === 'string' ? r.body.code : undefined,
    );
  }
  return {
    load: async () => (await ask({ type: 'load' })) as unknown as LoadReply,
    start: async () => (await ask({ type: 'start' })) as unknown as VisitReply,
    answer: async (seed, slot, value, ms, activity) => (await ask({ type: 'answer', seed, slot, value, ms, activity })) as unknown as AnswerReply,
    show: async (seed, slot) => (await ask({ type: 'show', seed, slot })) as unknown as LiteracyEnd,
    run: async (height) => (await ask({ type: 'run', height })) as unknown as RunReply,
  };
}
