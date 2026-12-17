/**
 * What Cinderwatch's screens ask of the `cinderwatch` server function, exactly as shared/cinderwatch/server.ts reads them
 * (`body.type`). Nothing that counts is decided here: the server marks every answer and checks every finished battle.
 */
import { askGameFunction } from '../../lib/gameFunction';
import type { Progress } from '../../../shared/cinderwatch/progress';
import type { AnswerReply, FinishReply, LoadReply, StartReply } from '../../../shared/cinderwatch/server';

export type { AnswerReply, FinishReply, LoadReply, StartReply };

export class CinderwatchError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

async function ask(body: Record<string, unknown>): Promise<Record<string, unknown>> {
  const r = await askGameFunction('cinderwatch', body, 'Cinderwatch couldn’t be reached. Check the internet and try again.');
  if (r.status === 200) return r.body;
  throw new CinderwatchError(
    typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.',
    typeof r.body.code === 'string' ? r.body.code : undefined,
  );
}

export interface BattleEnd {
  won: boolean;
  waves: number;
  flames: number;
  slain: number;
}

export const cinderwatchServer = {
  load: async () => (await ask({ type: 'load' })) as unknown as LoadReply,
  start: async (land: number) => (await ask({ type: 'start', land })) as unknown as StartReply,
  answer: async (seed: string, slot: number, value: number, ms: number) => (await ask({ type: 'answer', seed, slot, value, ms })) as unknown as AnswerReply,
  /** Null: the server couldn't check the battle (it isn't saved). */
  finish: async (seed: string, end: BattleEnd): Promise<FinishReply | null> => {
    try {
      return (await ask({ type: 'finish', seed, ...end })) as unknown as FinishReply;
    } catch (e) {
      if (e instanceof CinderwatchError && (e.code === 'not-done' || e.code === 'too-fast' || e.code === 'bad' || e.code === 'ended')) return null;
      throw e;
    }
  },
  guideDone: async () => (await ask({ type: 'guide' })).progress as Progress,
};
export type CinderwatchServer = typeof cinderwatchServer;
