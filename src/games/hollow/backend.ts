/**
 * What Harvest Hollow's screens ask of the server: the calls of the `hollow` function (shared/hollow/handle.ts). The
 * school's server is reached through src/data/hollow.ts; the trial backend (./trial.ts) runs the same rules in the browser
 * for the preview.
 */
import type { Action } from '../../../shared/hollow/engine';
import type { FarmView } from '../../../shared/hollow/handle';

export type { FarmView };

export interface ActReply extends FarmView {
  done: number;
  marked?: { correct: boolean; answer: number; quick: boolean; tip: number };
}

export interface LoadReply extends FarmView {
  /** Plots that grew while the pupil was away. */
  awayGrown: number;
}

export interface HollowBackend {
  load(): Promise<LoadReply>;
  /** `open`: no answer, but a question was just put on screen (its clock starts now). */
  act(version: number, actions: Action[], answer?: { slot: number; value: number }, open?: boolean): Promise<ActReply>;
  guideSeen(): Promise<FarmView>;
}

export class HollowError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

export interface Reply {
  status: number;
  body: Record<string, unknown>;
}
export type Send = (body: Record<string, unknown>) => Promise<Reply>;

export function fromServer(send: Send): HollowBackend {
  async function ask(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const r = await send(body);
    if (r.status === 200) return r.body;
    throw new HollowError(
      typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.',
      typeof r.body.code === 'string' ? r.body.code : undefined,
    );
  }
  return {
    load: async () => (await ask({ type: 'load' })) as unknown as LoadReply,
    act: async (version, actions, answer, open) =>
      (await ask({ type: 'act', version, actions, ...(answer ? { answer } : open ? { open: true } : {}) })) as unknown as ActReply,
    guideSeen: async () => (await ask({ type: 'guide-seen' })) as unknown as FarmView,
  };
}
