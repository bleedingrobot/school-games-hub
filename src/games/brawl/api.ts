/**
 * What Bolt Brawlers' screens ask of the server: the calls of the `brawl` function, exactly as shared/brawl/server.ts reads them
 * (`body.type`). The screens only ever see this interface. The school's server is reached through ./serverBackend.ts
 * (`fromServer`, over the shared askGameFunction); the preview's trial backend (./trial.ts) runs the very same rules in this
 * browser. Nothing that counts is decided here: the server marks every answer and replays the fight.
 */
import type { Progress } from '../../../shared/brawl/collection';
import type { AnswerReply, FinishReply, GuideReply, LoadReply, ShopReply, StartReply } from '../../../shared/brawl/server';

export type { AnswerReply, FinishReply, GuideReply, LoadReply, ShopReply, StartReply };
/** The progress as the browser sees it (the kept Garage question never leaves the server). */
export type PublicProgress = Omit<Progress, 'ask'>;

export interface BrawlBackend {
  load(): Promise<LoadReply>;
  /** A fresh fight against a rival ("1" to "12"): its seed, loadout and the Super questions. `gentle` is the pupil's choice. */
  start(rival: string, gentle: boolean, champion?: boolean): Promise<StartReply>;
  /** Marks a Super answer once (slot = the Super's order); asking again gives the first mark. */
  answer(seed: string, slot: number, value: number, ms: number): Promise<AnswerReply>;
  /** `inputs` is encodeInputs() of every step's mask. Null: the server couldn't check the fight (it isn't saved). */
  finish(seed: string, inputs: string): Promise<FinishReply | null>;
  /** Garage: asks to buy a part. With maths on and the part affordable the reply has a question; with maths off it buys. */
  shopAsk(part: string): Promise<ShopReply>;
  /** Garage: answers the question asked by `shopAsk` (right buys it, wrong clears the ask). */
  shopAnswer(value: number, ms: number): Promise<ShopReply>;
  shopSell(part: string): Promise<PublicProgress>;
  /** Fits an owned paint and/or head top. Free, no question. */
  shopFit(look: { paint?: string; top?: string | null }): Promise<PublicProgress>;
  /** The guided first fight is done (or skipped): it isn't offered again on any device. */
  guideDone(): Promise<PublicProgress>;
}

/** A refusal or failure, with words a child (or their teacher) can be shown. The screens read only `message` and `code`. */
export class BrawlError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}
