/**
 * What Reel Bay's screens ask of the server: the calls of the `reel` function, exactly as shared/reel/server.ts reads them
 * (`body.type`). The real school server is `liveReel` below (the named functions at the foot use it); the preview's trial
 * backend runs the very same rules in the browser and implements the same `ReelBackend`. Nothing that counts is decided here:
 * the server marks every bite's answer and replays every fight's inputs.
 */
import { askGameFunction } from '../../lib/gameFunction';
import type { Progress } from '../../../shared/reel/collection';
import type { FishId } from '../../../shared/reel/fish';
import type { AnswerReply, CrabReply, FinishReply, GuideReply, LoadReply, Reply, ShopReply, StartReply } from '../../../shared/reel/server';

export type { AnswerReply, CrabReply, FinishReply, GuideReply, LoadReply, ShopReply, StartReply };

/** The progress as the browser sees it (the kept tackle shed question never leaves the server). */
export type PublicProgress = Omit<Progress, 'ask'>;

export interface ReelBackend {
  load(): Promise<LoadReply>;
  /** A fresh trip at a spot ('wharf' …) and time ('morning' …) with a bait you own ('plain' default): its seed, the bites to
   * play and one question per cast. */
  start(spot: string, time: string, bait?: string): Promise<StartReply>;
  /** Marks a bite's answer once (slot = the cast's number); asking again gives the first mark. */
  answer(seed: string, slot: number, value: number, ms: number): Promise<AnswerReply>;
  /** `fights` is encodeInputs() of each cast's fight ('' for a cast with no fight). Null: the server couldn't check the trip (it isn't saved). */
  finish(seed: string, fights: string[]): Promise<FinishReply | null>;
  /** A tackle shed buy: a question for that item (maths on), or bought straight away (maths off: `bought`). */
  shopAsk(item: string): Promise<ShopReply>;
  /** The answer to the shed question: right buys the asked item, wrong clears it. */
  shopAnswer(value: number, ms: number): Promise<ShopReply>;
  /** The guided first go is done (or skipped): it isn't offered again on any device. */
  guideDone(): Promise<PublicProgress>;
  /** Training, a hat or a race for the crab team (team.ts parseItem): a question first (answer it with shopAnswer), or done straight away with maths off. */
  crabAsk(item: string): Promise<ShopReply>;
  /** A crab's name, hat or snack. No question. */
  crabDo(what: { do: 'hat'; crab: string; hat: string } | { do: 'name'; crab: string; name: number } | { do: 'feed'; crab: string }): Promise<PublicProgress>;
  /** The taps of the race just run: the server plays it again and pays out. */
  crabRace(taps: string): Promise<CrabReply>;
  /** Pull up the crab pot (set on an earlier day): its crabs go in the catch book. */
  pullPot(): Promise<PotReply>;
  /** The home aquarium: up to 6 kinds from the catch book and the decorations owned. */
  setTank(fish: string[], deco: string[]): Promise<PublicProgress>;
  /** The boat look in use ('' plain). */
  setLook(look: string): Promise<PublicProgress>;
}

export interface PotReply {
  progress: PublicProgress;
  catches: { fish: FishId; grams: number }[];
  newSpecies: FishId[];
  coins: number;
}

/** A refusal or failure, with words a child (or their teacher) can be shown. */
export class ReelError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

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
        if (e instanceof ReelError && (e.code === 'not-done' || e.code === 'too-fast')) return null;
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

/** The real school server. */
export const liveReel: ReelBackend = fromServer((body) =>
  askGameFunction('reel', body, 'Reel Bay couldn’t be reached. Check the internet and try again.', 20_000),
);

export const loadReel = (): Promise<LoadReply> => liveReel.load();
export const startTrip = (spot: string, time: string, bait?: string): Promise<StartReply> => liveReel.start(spot, time, bait);
export const answerBite = (seed: string, slot: number, value: number, ms: number): Promise<AnswerReply> => liveReel.answer(seed, slot, value, ms);
export const finishTrip = (seed: string, fights: string[]): Promise<FinishReply | null> => liveReel.finish(seed, fights);
export const shopAsk = (item: string): Promise<ShopReply> => liveReel.shopAsk(item);
export const shopAnswer = (value: number, ms: number): Promise<ShopReply> => liveReel.shopAnswer(value, ms);
export const guideDone = (): Promise<PublicProgress> => liveReel.guideDone();
