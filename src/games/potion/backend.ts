/**
 * What Potion Shop's screens ask of the server: the calls of the `potion` function (shared/potion/handle.ts). The school's
 * server is reached through src/data/potion.ts; the trial backend (./trial.ts) runs the same rules in the browser for the
 * preview.
 */
import type { ShopAction } from '../../../shared/potion/engine';
import type { CauldronView, ShopView } from '../../../shared/potion/handle';
import type { GameBubble } from '../../../shared/potion/config';

export type { ShopView };

/** A reply to `act`: the new view, how many actions were done, and the answer's mark if one was sent. */
export interface ActReply extends ShopView {
  done: number;
  /** `wizard`: the wizard's prize in coins (0 for a miss) when the answer was his challenge. */
  marked?: { correct: boolean; answer: number; quick: boolean; wizard?: number; rare?: number; rares?: number; lucky?: number; fast?: number; fastBubbles?: number; shower?: number };
  /** A rare bubble popped this turn went in the Bubble Book (`first`: the first of its kind; `shiny`: a shiny one). */
  found?: { tier: number; first: boolean; shiny?: boolean };
  /** A crazy bubble was popped: bubbles now come this many times as often. */
  crazyPop?: number;
  /** A lucky bubble was popped: right answers now waiting to pay double. */
  luckyPop?: number;
  /** A rush bubble was popped: seconds of rush now. */
  rushPop?: number;
  /** A fast fingers bubble was popped: seconds of popping. */
  fastPop?: number;
  /** A game bubble was popped: its game opens (the egg lands in the nest). */
  gamePop?: GameBubble['id'];
  /** A game bubble's game paid: kind, score and coins. */
  gamePaid?: { kind: GameBubble['id']; score: number; coins: number };
  /** A Dragon egg hatched: the PETS index. */
  hatched?: number;
  /** The streak bubble was popped: its coins. */
  streakPop?: number;
  /** A bubble burst: how many bubbles it popped, and the rare ones it caught. */
  burstPop?: { popped: number; rares: { tier: number; first: boolean; shiny?: boolean }[] };
  /** A customer's order was finished: which and its tip. */
  orderReady?: number;
  /** The daily gift: school days in a row and its coins. */
  giftPaid?: { run: number; coins: number };
  /** A pet went up a level (PETS index, new level). */
  petGrew?: { pet: number; level: number };
  /** The class cauldron's prize was taken: its coins. */
  cauldronPaid?: number;
  /** Golden hour started: seconds of ×3. */
  goldenPop?: number;
  /** The rare bubble popped came as a pair (Twin bubbles). */
  twin?: boolean;
  /** The class cauldron, when the server looked at it (load and taking its prize). */
  cauldron?: CauldronView | null;
}

/** A reply to `load`: the view and what the shop sold since the last visit. */
export interface LoadReply extends ShopView {
  awayCoins: number;
  cauldron?: CauldronView | null;
}

/** A bubble popped with no question (crazy, lucky, rush or the streak bubble): which, and when it floated up (ms). */
export type BubblePop = { crazyAt: number } | { luckyAt: number } | { rushAt: number } | { streakAt: number } | { fastAt: number } | { catchAt: number } | { fastBubbles: number } | { gameAt: { kind: GameBubble['id']; at: number } } | { gameEnd: { kind: GameBubble['id']; score: number } } | { close: true } | { burst: true } | { call: true } | { cauldron: true } | { golden: true };

export interface PotionBackend {
  load(): Promise<LoadReply>;
  /** `open`: no answer, but a question was just put on screen (its clock starts now); a number when it was a rare bubble (its `at`). */
  act(version: number, actions: ShopAction[], answer?: { slot: number; value: number; wizard?: boolean }, open?: boolean | number, pop?: BubblePop): Promise<ActReply>;
  guideSeen(): Promise<ShopView>;
}

export class PotionError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}

export interface Reply {
  status: number;
  body: Record<string, unknown>;
}
export type Send = (body: Record<string, unknown>) => Promise<Reply>;

export function fromServer(send: Send): PotionBackend {
  async function ask(body: Record<string, unknown>): Promise<Record<string, unknown>> {
    const r = await send(body);
    if (r.status === 200) return r.body;
    throw new PotionError(
      typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Please try again soon.',
      typeof r.body.code === 'string' ? r.body.code : undefined,
    );
  }
  return {
    load: async () => (await ask({ type: 'load' })) as unknown as LoadReply,
    act: async (version, actions, answer, open, pop) =>
      (await ask({ type: 'act', version, actions, ...(pop ?? {}), ...(answer ? { answer: { slot: answer.slot, value: answer.value }, ...(answer.wizard ? { wizard: true } : {}) } : open !== undefined && open !== false ? { open: true, ...(typeof open === 'number' ? { rareAt: open } : {}) } : {}) })) as unknown as ActReply,
    guideSeen: async () => (await ask({ type: 'guide-seen' })) as unknown as ShopView,
  };
}
