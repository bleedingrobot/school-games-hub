/**
 * What Falcon Flight's screens ask of the server: the calls of the `falcon` function, exactly as shared/falcon/server.ts
 * reads them (`body.type`). The screens only ever see this interface. The school's server is reached through
 * ./serverBackend.ts (`fromServer`, over the shared askGameFunction); the preview's trial backend (./trial.ts) runs the very
 * same rules in this browser. Nothing that counts is decided here: the server marks every answer and replays the flight.
 */
import type { Progress } from '../../../shared/falcon/collection';
import type { SpecialKind } from '../../../shared/falcon/gear';
import type { AnswerReply, FinishReply, GuideReply, LoadReply, ShopReply, StartReply } from '../../../shared/falcon/server';

export type { AnswerReply, FinishReply, GuideReply, LoadReply, ShopReply, StartReply };
/** The progress as the browser sees it (the kept Hangar question never leaves the server). */
export type PublicProgress = Omit<Progress, 'ask'>;

export interface FalconBackend {
  load(): Promise<LoadReply>;
  /** A fresh flight on a wave ("1" to "12"): its seed, loadout and one question per crate. `gentle` is the pupil's choice. */
  start(wave: string, gentle: boolean): Promise<StartReply>;
  /** Marks a crate's answer once (slot = the crate's opening order); asking again gives the first mark. */
  answer(seed: string, slot: number, value: number, ms: number): Promise<AnswerReply>;
  /** `inputs` is encodeInputs() of every step's mask. Null: the server couldn't check the flight (it isn't saved). */
  finish(seed: string, inputs: string): Promise<FinishReply | null>;
  /** Hangar: asks to buy an item. With maths on and the item affordable the reply has a question; with maths off it buys. */
  shopAsk(item: string): Promise<ShopReply>;
  /** Hangar: answers the question asked by `shopAsk` (right buys it, wrong clears the ask). */
  shopAnswer(value: number, ms: number): Promise<ShopReply>;
  shopSell(item: string): Promise<PublicProgress>;
  /** Fits an owned special weapon (or none). Free. */
  shopFit(special: SpecialKind | null): Promise<PublicProgress>;
  /** Picks a paint job won by beating a Far Islands boss (or null for the plain plane). Free, no question. */
  shopPaint(paint: string | null): Promise<PublicProgress>;
  /** The guided first go is done (or skipped): it isn't offered again on any device. */
  guideDone(): Promise<PublicProgress>;
}

/** A refusal or failure, with words a child (or their teacher) can be shown. `busy`: the server is busy, try again. The school's
 * backend (./backend.ts) has its own error class of the same shape: the screens read only `message` and `code`. */
export class FalconError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}
