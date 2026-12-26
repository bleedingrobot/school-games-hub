/**
 * What the Claw Machine's screens ask of the server: the calls of the `claw` function, exactly as shared/claw/server.ts
 * reads them (`body.type`). The real school server is reached through src/data/claw.ts; the preview's trial backend
 * (./trial.ts) runs the very same rules in this browser. Nothing that counts is decided here: the server keeps the coins
 * and the album, and makes and marks every question.
 */
import type { LiteracyEnd } from '../../../shared/literacy/show';
import type { Activity, ToyKey } from '../../../shared/claw/config';
import type { AnswerReply, CatchReply, LoadReply, Reply, SpendReply, VisitReply } from '../../../shared/claw/server';

export type { AnswerReply, LoadReply, VisitReply };

export interface ClawBackend {
  load(): Promise<LoadReply>;
  /** One coin for a go (a ClawError with code `broke` when there are none). */
  spend(): Promise<SpendReply>;
  /** A toy dropped into the prize hole this go. */
  caught(toy: ToyKey): Promise<CatchReply>;
  /** The open crate if it has questions left, else a new one. */
  start(): Promise<VisitReply>;
  answer(seed: string, slot: number, value: number, ms: number, activity: Activity): Promise<AnswerReply>;
  /** Show me on a literacy question: its answer and why. */
  show(seed: string, slot: number): Promise<LiteracyEnd>;
}

/** A refusal or failure, with words a child (or their teacher) can be shown. */
export class ClawError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

export type Send = (body: Record<string, unknown>) => Promise<Reply>;

export function fromServer(send: Send): ClawBackend {
  async function ask(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const r = await send(body);
    if (r.status === 200) return r.body;
    throw new ClawError(
      typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.',
      typeof r.body.code === 'string' ? r.body.code : undefined,
    );
  }
  return {
    load: async () => (await ask({ type: 'load' })) as unknown as LoadReply,
    spend: async () => (await ask({ type: 'spend' })) as unknown as SpendReply,
    caught: async (toy) => (await ask({ type: 'catch', toy })) as unknown as CatchReply,
    start: async () => (await ask({ type: 'start' })) as unknown as VisitReply,
    answer: async (seed, slot, value, ms, activity) => (await ask({ type: 'answer', seed, slot, value, ms, activity })) as unknown as AnswerReply,
    show: async (seed, slot) => (await ask({ type: 'show', seed, slot })) as unknown as LiteracyEnd,
  };
}
