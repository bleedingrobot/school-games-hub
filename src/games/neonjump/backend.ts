/**
 * What Neon Jump's screens ask of the server: the calls of the `neonjump` function, exactly as shared/neonjump/server.ts
 * reads them (`body.type`). The real school server is reached through src/data/neonjump.ts; the preview's trial backend
 * (./trial.ts) runs the very same rules in this browser. Nothing that counts is decided here: the server marks every
 * answer and replays the run's inputs.
 */
import type { LiteracyEnd } from '../../../shared/literacy/show';
import type { DoorSign, FinishReply, LoadReply, Reply, StartReply } from '../../../shared/neonjump/server';
import type { LookSlot, Progress } from '../../../shared/neonjump/collection';

export type { DoorSign, FinishReply, LoadReply, StartReply };

export interface Mark {
  correct: boolean;
  answer: number;
  /** A wrong literacy answer: the answer and why. */
  end?: LiteracyEnd;
}

export interface NeonJumpBackend {
  load(): Promise<LoadReply>;
  start(level: string, gentle: boolean): Promise<StartReply>;
  /** Marks a station or boss answer once; asking again gives the first mark. */
  answer(seed: string, slot: number, value: number, ms: number): Promise<Mark>;
  /** Show me on a literacy question: its answer and why. */
  show(seed: string, slot: number): Promise<LiteracyEnd>;
  /** The robot just ran through a door (call once, as the engine's `door` event fires): was it the right one? */
  door(seed: string, group: number, lane: number): Promise<Mark>;
  /** `inputs` is encodeInputs() of every step's input. Null: the server couldn't check the run (it isn't saved). */
  finish(seed: string, inputs: string): Promise<FinishReply | null>;
  buy(id: string): Promise<Progress>;
  wear(slot: LookSlot, id: string | null): Promise<Progress>;
  /** The guided first go is done (or skipped): it isn't offered again on any device. */
  guideDone(): Promise<Progress>;
}

/** A refusal or failure, with words a child (or their teacher) can be shown. */
export class NeonJumpError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

export type Send = (body: Record<string, unknown>) => Promise<Reply>;

export function fromServer(send: Send): NeonJumpBackend {
  async function ask(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const r = await send(body);
    if (r.status === 200) return r.body;
    throw new NeonJumpError(
      typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.',
      typeof r.body.code === 'string' ? r.body.code : undefined,
    );
  }
  const mark = (r: Record<string, unknown>): Mark => ({ correct: r.correct === true, answer: Number(r.answer), ...(r.end ? { end: r.end as LiteracyEnd } : {}) });
  const progress = (r: Record<string, unknown>) => r.progress as Progress;
  return {
    load: async () => (await ask({ type: 'load' })) as unknown as LoadReply,
    start: async (level, gentle) => (await ask({ type: 'start', level, gentle })) as unknown as StartReply,
    answer: async (seed, slot, value, ms) => mark(await ask({ type: 'answer', seed, slot, value, ms })),
    show: async (seed, slot) => (await ask({ type: 'show', seed, slot })) as unknown as LiteracyEnd,
    door: async (seed, group, lane) => mark(await ask({ type: 'door', seed, group, lane })),
    finish: async (seed, inputs) => {
      try {
        return (await ask({ type: 'finish', seed, inputs })) as unknown as FinishReply;
      } catch (e) {
        // A run the server couldn't check: the results screen says so kindly.
        if (e instanceof NeonJumpError && (e.code === 'not-done' || e.code === 'too-fast')) return null;
        throw e;
      }
    },
    buy: async (id) => progress(await ask({ type: 'workshop', buy: id })),
    wear: async (slot, id) => progress(await ask({ type: 'workshop', wear: { slot, id } })),
    guideDone: async () => progress(await ask({ type: 'guide' })),
  };
}
