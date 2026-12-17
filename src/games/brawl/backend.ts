/**
 * What Bolt Brawlers' screens ask of the server: the calls of the `brawl` function, exactly as shared/brawl/server.ts reads
 * them (`body.type`). The real school server is `liveBrawl` below (the named functions at the foot use it); the preview's trial
 * backend runs the very same rules in the browser and implements the same `BrawlBackend` (./serverBackend.ts turns the
 * function's replies into one). Nothing that counts is decided here: the server marks every Super answer and replays the
 * fight's inputs.
 */
import { askGameFunction } from '../../lib/gameFunction';
import type { Progress } from '../../../shared/brawl/collection';
import type { AnswerReply, FinishReply, GuideReply, LoadReply, Reply, ShopReply, StartReply } from '../../../shared/brawl/server';

export type { AnswerReply, FinishReply, GuideReply, LoadReply, ShopReply, StartReply };

/** The progress as the browser sees it (the kept Garage question never leaves the server). */
export type PublicProgress = Omit<Progress, 'ask'>;

/** What fitting a look changes: a paint colour, a head top (null: none), or both. */
export interface Look {
  paint?: string;
  top?: string | null;
}

export interface BrawlBackend {
  load(): Promise<LoadReply>;
  /** A fresh fight against a rival ("1" to "12"). `gentle` is forced on by a class "gentle for all". */
  start(rival: string, gentle: boolean, champion?: boolean): Promise<StartReply>;
  /** Marks a Super answer once (slot = the Super ask's index); asking again gives the first mark. */
  answer(seed: string, slot: number, value: number, ms: number): Promise<AnswerReply>;
  /** `inputs` is encodeInputs() of every step's input. Null: the server couldn't check the fight (it isn't saved). */
  finish(seed: string, inputs: string): Promise<FinishReply | null>;
  /** A Garage buy: a question for that part (maths on), or bought straight away (maths off: `bought`). */
  shopAsk(item: string): Promise<ShopReply>;
  /** The answer to the Garage question: right buys the asked part, wrong clears it. */
  shopAnswer(value: number, ms: number): Promise<ShopReply>;
  shopSell(item: string): Promise<PublicProgress>;
  /** Fits an owned paint job and/or head top. Free, no question. */
  shopFit(look: Look): Promise<PublicProgress>;
  /** The guided first fight is done (or skipped): it isn't offered again on any device. */
  guideDone(): Promise<PublicProgress>;
}

/** A refusal or failure, with words a child (or their teacher) can be shown. */
export class BrawlError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

export type Send = (body: Record<string, unknown>) => Promise<Reply>;

export function fromServer(send: Send): BrawlBackend {
  async function ask(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const r = await send(body);
    if (r.status === 200) return r.body;
    throw new BrawlError(
      typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.',
      typeof r.body.code === 'string' ? r.body.code : undefined,
    );
  }
  const progress = (r: Record<string, unknown>) => r.progress as PublicProgress;
  return {
    load: async () => (await ask({ type: 'load' })) as unknown as LoadReply,
    start: async (rival, gentle, champion) => (await ask({ type: 'start', rival, gentle, ...(champion ? { champion: true } : {}) })) as unknown as StartReply,
    answer: async (seed, slot, value, ms) => (await ask({ type: 'answer', seed, slot, value, ms })) as unknown as AnswerReply,
    finish: async (seed, inputs) => {
      try {
        return (await ask({ type: 'finish', seed, inputs })) as unknown as FinishReply;
      } catch (e) {
        // A fight the server couldn't check: the results screen says so kindly.
        if (e instanceof BrawlError && (e.code === 'not-done' || e.code === 'too-fast' || e.code === 'bad')) return null;
        throw e;
      }
    },
    shopAsk: async (item) => (await ask({ type: 'shop', ask: item })) as unknown as ShopReply,
    shopAnswer: async (value, ms) => (await ask({ type: 'shop', answer: value, ms })) as unknown as ShopReply,
    shopSell: async (item) => progress(await ask({ type: 'shop', sell: item })),
    shopFit: async (look) => progress(await ask({ type: 'shop', fit: look })),
    guideDone: async () => progress(await ask({ type: 'guide' })),
  };
}

/** The real school server. */
export const liveBrawl: BrawlBackend = fromServer((body) =>
  askGameFunction('brawl', body, 'Bolt Brawlers couldn’t be reached. Check the internet and try again.', 20_000),
);

export const loadBrawl = (): Promise<LoadReply> => liveBrawl.load();
export const startFight = (rival: string, gentle: boolean, champion = false): Promise<StartReply> => liveBrawl.start(rival, gentle, champion);
export const answerSuper = (seed: string, slot: number, value: number, ms: number): Promise<AnswerReply> => liveBrawl.answer(seed, slot, value, ms);
export const finishFight = (seed: string, inputs: string): Promise<FinishReply | null> => liveBrawl.finish(seed, inputs);
export const shopAsk = (item: string): Promise<ShopReply> => liveBrawl.shopAsk(item);
export const shopAnswer = (value: number, ms: number): Promise<ShopReply> => liveBrawl.shopAnswer(value, ms);
export const shopSell = (item: string): Promise<PublicProgress> => liveBrawl.shopSell(item);
export const shopFit = (look: Look): Promise<PublicProgress> => liveBrawl.shopFit(look);
export const guideDone = (): Promise<PublicProgress> => liveBrawl.guideDone();
