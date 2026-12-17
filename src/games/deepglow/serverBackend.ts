/**
 * The `deepglow` function's replies, turned into a DeepglowBackend, for the preview's trial backend (the school's server is
 * ./backend.ts, which has the same shape and the same words), so errors and "busy" look the same to the screens: a refusal
 * becomes a DeepglowError with the server's own kind words (and its `code`, e.g. 'busy', 'locked', 'turns').
 */
import type { Reply } from '../../../shared/deepglow/server';
import { DeepglowError, type AnswerReply, type DeepglowBackend, type FinishReply, type LoadReply, type PublicProgress, type ShopReply, type StartReply } from './api';

export type Send = (body: Record<string, unknown>) => Promise<Reply>;

export function fromServer(send: Send): DeepglowBackend {
  async function ask(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const r = await send(body);
    if (r.status === 200) return r.body;
    throw new DeepglowError(
      typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.',
      typeof r.body.code === 'string' ? r.body.code : undefined,
    );
  }
  return {
    load: async () => (await ask({ type: 'load' })) as unknown as LoadReply,
    start: async (floor, gentle) => (await ask({ type: 'start', floor, gentle })) as unknown as StartReply,
    answer: async (seed, slot, value, ms) => (await ask({ type: 'answer', seed, slot, value, ms })) as unknown as AnswerReply,
    finish: async (seed, inputs) => {
      try {
        return (await ask({ type: 'finish', seed, inputs })) as unknown as FinishReply;
      } catch (e) {
        // A run the server couldn't check: the results screen says so kindly.
        if (e instanceof DeepglowError && (e.code === 'not-done' || e.code === 'too-fast' || e.code === 'bad')) return null;
        throw e;
      }
    },
    shopAsk: async (upgrade) => (await ask({ type: 'shop', ask: upgrade })) as unknown as ShopReply,
    shopAnswer: async (value, ms) => (await ask({ type: 'shop', answer: value, ms })) as unknown as ShopReply,
    shopEquip: async (itemId) => (await ask({ type: 'shop', equip: itemId })).progress as PublicProgress,
    shopUnequip: async (slot) => (await ask({ type: 'shop', unequip: slot })).progress as PublicProgress,
    shopSalvage: async (itemId) => (await ask({ type: 'shop', salvage: itemId })).progress as PublicProgress,
    shopSalvageAll: async () => (await ask({ type: 'shop', salvageAll: true })).progress as PublicProgress,
    shopHero: async (hero) => (await ask({ type: 'shop', hero })).progress as PublicProgress,
    guideDone: async () => (await ask({ type: 'guide' })).progress as PublicProgress,
  };
}
