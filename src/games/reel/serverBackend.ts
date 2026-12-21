/**
 * The `reel` function's replies, turned into a ReelBackend, for the preview's trial backend (the school's server is
 * ./backend.ts, which has the same shape and the same words), so errors and "busy" look the same to the screens: a refusal
 * becomes a ReelError with the server's own kind words (and its `code`, e.g. 'busy', 'locked').
 */
import type { Reply } from '../../../shared/reel/server';
import { ReelError, type AnswerReply, type CrabReply, type FinishReply, type LoadReply, type PotReply, type PublicProgress, type ReelBackend, type ShopReply, type StartReply } from './backend';

export type Send = (body: Record<string, unknown>) => Promise<Reply>;

export function fromServer(send: Send): ReelBackend {
  async function ask(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const r = await send(body);
    if (r.status === 200) return r.body;
    throw new ReelError(
      typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.',
      typeof r.body.code === 'string' ? r.body.code : undefined,
    );
  }
  return {
    load: async () => (await ask({ type: 'load' })) as unknown as LoadReply,
    start: async (spot, time, bait) => (await ask({ type: 'start', spot, time, ...(bait && bait !== 'plain' ? { bait } : {}) })) as unknown as StartReply,
    answer: async (seed, slot, value, ms) => (await ask({ type: 'answer', seed, slot, value, ms })) as unknown as AnswerReply,
    finish: async (seed, fights) => {
      try {
        return (await ask({ type: 'finish', seed, fights })) as unknown as FinishReply;
      } catch (e) {
        // A trip the server couldn't check: the fish stand says so kindly.
        if (e instanceof ReelError && (e.code === 'not-done' || e.code === 'too-fast' || e.code === 'bad')) return null;
        throw e;
      }
    },
    shopAsk: async (item) => (await ask({ type: 'shop', ask: item })) as unknown as ShopReply,
    shopAnswer: async (value, ms) => (await ask({ type: 'shop', answer: value, ms })) as unknown as ShopReply,
    guideDone: async () => (await ask({ type: 'guide' })).progress as PublicProgress,
    crabAsk: async (item) => (await ask({ type: 'shop', crab: item })) as unknown as ShopReply,
    crabDo: async (what) => (await ask({ type: 'crab', ...what })).progress as PublicProgress,
    crabRace: async (taps) => (await ask({ type: 'crab', do: 'race', taps })) as unknown as CrabReply,
    pullPot: async () => (await ask({ type: 'pot' })) as unknown as PotReply,
    setTank: async (fish, deco) => (await ask({ type: 'tank', fish, deco })).progress as PublicProgress,
    setLook: async (look) => (await ask({ type: 'look', look })).progress as PublicProgress,
  };
}
