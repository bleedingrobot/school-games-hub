/**
 * What Thrill Park's screens ask of the server: the calls of the `thrill` function, exactly as shared/thrill/server.ts reads
 * them (`body.type`). The school's server is `liveThrill`; the preview runs the very same rules in the browser through
 * `fromServer` with memory services. Nothing about maths is decided here: the server makes and marks every question.
 */
import { askGameFunction } from '../../lib/gameFunction';
import type { Progress } from '../../../shared/thrill/progress';
import type { AnswerReply, FinishReply, GrantReply, LoadReply, Reply, SaveReply } from '../../../shared/thrill/server';

export type { AnswerReply, FinishReply, GrantReply, LoadReply, SaveReply };

export interface ThrillBackend {
  load(): Promise<LoadReply>;
  /** A new park grant: its seed and questions (none with maths off). */
  grant(): Promise<GrantReply>;
  answer(seed: string, slot: number, value: number, ms: number): Promise<AnswerReply>;
  finish(seed: string): Promise<FinishReply>;
  /** Saves the park (gzipped OpenCoaster save, base64) with its scenario. */
  save(park: string, scenario: string, name: string): Promise<SaveReply>;
  guideDone(): Promise<Progress>;
}

/** A refusal or failure, with words a child can be shown, and the server's code ('busy', 'turns' ...). */
export class ThrillError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

export type Send = (body: Record<string, unknown>) => Promise<Reply>;

export function fromServer(send: Send): ThrillBackend {
  async function ask(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const r = await send(body);
    if (r.status === 200) return r.body;
    throw new ThrillError(
      typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.',
      typeof r.body.code === 'string' ? r.body.code : undefined,
    );
  }
  return {
    load: async () => (await ask({ type: 'load' })) as unknown as LoadReply,
    grant: async () => (await ask({ type: 'grant' })) as unknown as GrantReply,
    answer: async (seed, slot, value, ms) => (await ask({ type: 'answer', seed, slot, value, ms })) as unknown as AnswerReply,
    finish: async (seed) => (await ask({ type: 'finish', seed })) as unknown as FinishReply,
    save: async (park, scenario, name) => (await ask({ type: 'save', park, scenario, name })) as unknown as SaveReply,
    guideDone: async () => (await ask({ type: 'guide' })).progress as Progress,
  };
}

/** The real school server. */
export const liveThrill: ThrillBackend = fromServer((body) =>
  askGameFunction('thrill', body, 'Thrill Park couldn’t be reached. Check the internet and try again.', 30_000),
);
