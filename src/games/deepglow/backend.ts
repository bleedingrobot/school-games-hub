/**
 * What Deepglow's screens ask of the server: the calls of the `deepglow` function, exactly as shared/deepglow/server.ts reads
 * them (`body.type`). The real school server is `liveDeepglow` below (the named functions at the foot use it); the preview's trial
 * backend runs the very same rules in the browser and implements the same `DeepglowBackend`. Nothing that counts is decided here:
 * the server marks every answer and replays the floor's inputs.
 */
import { askGameFunction } from '../../lib/gameFunction';
import type { Progress } from '../../../shared/deepglow/collection';
import type { HeroId } from '../../../shared/deepglow/heroes';
import type { Slot } from '../../../shared/deepglow/loot';
import type { AnswerReply, FinishReply, GuideReply, LoadReply, Reply, ShopReply, StartReply } from '../../../shared/deepglow/server';

export type { AnswerReply, FinishReply, GuideReply, LoadReply, ShopReply, StartReply };

/** The progress as the browser sees it (the kept Smith question never leaves the server). */
export type PublicProgress = Omit<Progress, 'ask'>;

export interface DeepglowBackend {
  load(): Promise<LoadReply>;
  /** A fresh run on a floor ("1" to "12"). `gentle` is forced on by a class "gentle for all". */
  start(floor: string, gentle: boolean): Promise<StartReply>;
  /** Marks a question's answer once (slot = its place in the floor's plan); asking again gives the first mark. */
  answer(seed: string, slot: number, value: number, ms: number): Promise<AnswerReply>;
  /** `inputs` is encodeInputs() of every command. Null: the server couldn't check the run (it isn't saved). */
  finish(seed: string, inputs: string): Promise<FinishReply | null>;
  /** A Smith buy: a question for that upgrade (maths on), or bought straight away (maths off: `bought`). */
  shopAsk(upgrade: string): Promise<ShopReply>;
  /** The answer to the Smith question: right buys the asked upgrade, wrong clears it. */
  shopAnswer(value: number, ms: number): Promise<ShopReply>;
  shopEquip(itemId: string): Promise<PublicProgress>;
  shopUnequip(slot: Slot): Promise<PublicProgress>;
  shopSalvage(itemId: string): Promise<PublicProgress>;
  shopSalvageAll(): Promise<PublicProgress>;
  shopHero(hero: HeroId): Promise<PublicProgress>;
  /** The guided first go is done (or skipped): it isn't offered again on any device. */
  guideDone(): Promise<PublicProgress>;
}

/** A refusal or failure, with words a child (or their teacher) can be shown. */
export class DeepglowError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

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
  const progress = (r: Record<string, unknown>) => r.progress as PublicProgress;
  return {
    load: async () => (await ask({ type: 'load' })) as unknown as LoadReply,
    start: async (floor, gentle) => (await ask({ type: 'start', floor, gentle })) as unknown as StartReply,
    answer: async (seed, slot, value, ms) => (await ask({ type: 'answer', seed, slot, value, ms })) as unknown as AnswerReply,
    finish: async (seed, inputs) => {
      try {
        return (await ask({ type: 'finish', seed, inputs })) as unknown as FinishReply;
      } catch (e) {
        // A run the server couldn't check: the results screen says so kindly.
        if (e instanceof DeepglowError && (e.code === 'not-done' || e.code === 'too-fast')) return null;
        throw e;
      }
    },
    shopAsk: async (upgrade) => (await ask({ type: 'shop', ask: upgrade })) as unknown as ShopReply,
    shopAnswer: async (value, ms) => (await ask({ type: 'shop', answer: value, ms })) as unknown as ShopReply,
    shopEquip: async (itemId) => progress(await ask({ type: 'shop', equip: itemId })),
    shopUnequip: async (slot) => progress(await ask({ type: 'shop', unequip: slot })),
    shopSalvage: async (itemId) => progress(await ask({ type: 'shop', salvage: itemId })),
    shopSalvageAll: async () => progress(await ask({ type: 'shop', salvageAll: true })),
    shopHero: async (hero) => progress(await ask({ type: 'shop', hero })),
    guideDone: async () => progress(await ask({ type: 'guide' })),
  };
}

/** The real school server. */
export const liveDeepglow: DeepglowBackend = fromServer((body) =>
  askGameFunction('deepglow', body, 'Deepglow couldn’t be reached. Check the internet and try again.', 20_000),
);

export const loadDeepglow = (): Promise<LoadReply> => liveDeepglow.load();
export const startRun = (floor: string, gentle: boolean): Promise<StartReply> => liveDeepglow.start(floor, gentle);
export const answerQuestion = (seed: string, slot: number, value: number, ms: number): Promise<AnswerReply> => liveDeepglow.answer(seed, slot, value, ms);
export const finishRun = (seed: string, inputs: string): Promise<FinishReply | null> => liveDeepglow.finish(seed, inputs);
export const shopAsk = (upgrade: string): Promise<ShopReply> => liveDeepglow.shopAsk(upgrade);
export const shopAnswer = (value: number, ms: number): Promise<ShopReply> => liveDeepglow.shopAnswer(value, ms);
export const shopEquip = (itemId: string): Promise<PublicProgress> => liveDeepglow.shopEquip(itemId);
export const shopUnequip = (slot: Slot): Promise<PublicProgress> => liveDeepglow.shopUnequip(slot);
export const shopSalvage = (itemId: string): Promise<PublicProgress> => liveDeepglow.shopSalvage(itemId);
export const shopHero = (hero: HeroId): Promise<PublicProgress> => liveDeepglow.shopHero(hero);
export const guideDone = (): Promise<PublicProgress> => liveDeepglow.guideDone();
