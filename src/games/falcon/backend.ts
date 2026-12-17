/**
 * What Falcon Flight's screens ask of the server: the calls of the `falcon` function, exactly as shared/falcon/server.ts reads
 * them (`body.type`). The real school server is `liveFalcon` below (the named functions at the foot use it); the preview's trial
 * backend runs the very same rules in the browser and implements the same `FalconBackend`. Nothing that counts is decided here:
 * the server marks every crate answer and replays the flight's inputs.
 */
import { askGameFunction } from '../../lib/gameFunction';
import type { Progress } from '../../../shared/falcon/collection';
import type { SpecialKind } from '../../../shared/falcon/gear';
import type { AnswerReply, FinishReply, GuideReply, LoadReply, Reply, ShopReply, StartReply } from '../../../shared/falcon/server';

export type { AnswerReply, FinishReply, GuideReply, LoadReply, ShopReply, StartReply };

/** The progress as the browser sees it (the kept Hangar question never leaves the server). */
export type PublicProgress = Omit<Progress, 'ask'>;

export interface FalconBackend {
  load(): Promise<LoadReply>;
  /** A fresh flight on a wave ("1" to "12"). `gentle` is forced on by a class "gentle for all". */
  start(wave: string, gentle: boolean): Promise<StartReply>;
  /** Marks a crate answer once (slot = the crate's opening order); asking again gives the first mark. */
  answer(seed: string, slot: number, value: number, ms: number): Promise<AnswerReply>;
  /** `inputs` is encodeInputs() of every step's input. Null: the server couldn't check the flight (it isn't saved). */
  finish(seed: string, inputs: string): Promise<FinishReply | null>;
  /** A Hangar buy: a question for that item (maths on), or bought straight away (maths off: `bought`). */
  shopAsk(item: string): Promise<ShopReply>;
  /** The answer to the Hangar question: right buys the asked item, wrong clears it. */
  shopAnswer(value: number, ms: number): Promise<ShopReply>;
  shopSell(item: string): Promise<PublicProgress>;
  /** Fits an owned special (spread, homing, laser) or none. */
  shopFit(special: SpecialKind | null): Promise<PublicProgress>;
  /** Picks a paint job won by beating a Far Islands boss (or null for the plain plane). Free, no question. */
  shopPaint(paint: string | null): Promise<PublicProgress>;
  /** The guided first go is done (or skipped): it isn't offered again on any device. */
  guideDone(): Promise<PublicProgress>;
}

/** A refusal or failure, with words a child (or their teacher) can be shown. */
export class FalconError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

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
  const progress = (r: Record<string, unknown>) => r.progress as PublicProgress;
  return {
    load: async () => (await ask({ type: 'load' })) as unknown as LoadReply,
    start: async (wave, gentle) => (await ask({ type: 'start', wave, gentle })) as unknown as StartReply,
    answer: async (seed, slot, value, ms) => (await ask({ type: 'answer', seed, slot, value, ms })) as unknown as AnswerReply,
    finish: async (seed, inputs) => {
      try {
        return (await ask({ type: 'finish', seed, inputs })) as unknown as FinishReply;
      } catch (e) {
        // A flight the server couldn't check: the results screen says so kindly.
        if (e instanceof FalconError && (e.code === 'not-done' || e.code === 'too-fast')) return null;
        throw e;
      }
    },
    shopAsk: async (item) => (await ask({ type: 'shop', ask: item })) as unknown as ShopReply,
    shopAnswer: async (value, ms) => (await ask({ type: 'shop', answer: value, ms })) as unknown as ShopReply,
    shopSell: async (item) => progress(await ask({ type: 'shop', sell: item })),
    shopFit: async (special) => progress(await ask({ type: 'shop', fit: special })),
    shopPaint: async (paint) => progress(await ask({ type: 'shop', paint })),
    guideDone: async () => progress(await ask({ type: 'guide' })),
  };
}

/** The real school server. */
export const liveFalcon: FalconBackend = fromServer((body) =>
  askGameFunction('falcon', body, 'Falcon Flight couldn’t be reached. Check the internet and try again.', 20_000),
);

export const loadFalcon = (): Promise<LoadReply> => liveFalcon.load();
export const startFlight = (wave: string, gentle: boolean): Promise<StartReply> => liveFalcon.start(wave, gentle);
export const answerCrate = (seed: string, slot: number, value: number, ms: number): Promise<AnswerReply> => liveFalcon.answer(seed, slot, value, ms);
export const finishFlight = (seed: string, inputs: string): Promise<FinishReply | null> => liveFalcon.finish(seed, inputs);
export const shopAsk = (item: string): Promise<ShopReply> => liveFalcon.shopAsk(item);
export const shopAnswer = (value: number, ms: number): Promise<ShopReply> => liveFalcon.shopAnswer(value, ms);
export const shopSell = (item: string): Promise<PublicProgress> => liveFalcon.shopSell(item);
export const shopPaint = (paint: string | null): Promise<PublicProgress> => liveFalcon.shopPaint(paint);
export const shopFit = (special: SpecialKind | null): Promise<PublicProgress> => liveFalcon.shopFit(special);
export const guideDone = (): Promise<PublicProgress> => liveFalcon.guideDone();
