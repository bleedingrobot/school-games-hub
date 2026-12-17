/**
 * The `falcon` function's replies, turned into a FalconBackend, for the preview's trial backend (the school's server is
 * ./backend.ts, which has the same shape and the same words), so errors and "busy" look the same to the screens: a refusal
 * becomes a FalconError with the server's own kind words (and its `code`, e.g. 'busy', 'locked', 'turns').
 */
import type { Reply } from '../../../shared/falcon/server';
import { FalconError, type AnswerReply, type FalconBackend, type FinishReply, type LoadReply, type PublicProgress, type ShopReply, type StartReply } from './api';

export type Send = (body: Record<string, unknown>) => Promise<Reply>;

export function fromServer(send: Send): FalconBackend {
  async function ask(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const r = await send(body);
    if (r.status === 200) return r.body;
    throw new FalconError(
      typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.',
      typeof r.body.code === 'string' ? r.body.code : undefined,
    );
  }
  return {
    load: async () => (await ask({ type: 'load' })) as unknown as LoadReply,
    start: async (wave, gentle) => (await ask({ type: 'start', wave, gentle })) as unknown as StartReply,
    answer: async (seed, slot, value, ms) => (await ask({ type: 'answer', seed, slot, value, ms })) as unknown as AnswerReply,
    finish: async (seed, inputs) => {
      try {
        return (await ask({ type: 'finish', seed, inputs })) as unknown as FinishReply;
      } catch (e) {
        // A flight the server couldn't check: the results screen says so kindly.
        if (e instanceof FalconError && (e.code === 'not-done' || e.code === 'too-fast' || e.code === 'bad')) return null;
        throw e;
      }
    },
    shopAsk: async (item) => (await ask({ type: 'shop', ask: item })) as unknown as ShopReply,
    shopAnswer: async (value, ms) => (await ask({ type: 'shop', answer: value, ms })) as unknown as ShopReply,
    shopSell: async (item) => (await ask({ type: 'shop', sell: item })).progress as PublicProgress,
    shopFit: async (special) => (await ask({ type: 'shop', fit: special })).progress as PublicProgress,
    shopPaint: async (paint) => (await ask({ type: 'shop', paint })).progress as PublicProgress,
    guideDone: async () => (await ask({ type: 'guide' })).progress as PublicProgress,
  };
}
