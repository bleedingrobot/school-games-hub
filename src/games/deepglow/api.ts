/**
 * What Deepglow's screens ask of the server: the calls of the `deepglow` function, exactly as shared/deepglow/server.ts
 * reads them (`body.type`). The screens only ever see this interface. The school's server is reached through
 * ./serverBackend.ts (`fromServer`, over the shared askGameFunction); the preview's trial backend (./trial.ts) runs the very
 * same rules in this browser. Nothing that counts is decided here: the server marks every answer and replays the floor.
 */
import type { Progress } from '../../../shared/deepglow/collection';
import type { HeroId } from '../../../shared/deepglow/heroes';
import type { Slot } from '../../../shared/deepglow/loot';
import type { AnswerReply, FinishReply, GuideReply, LoadReply, ShopReply, StartReply } from '../../../shared/deepglow/server';

export type { AnswerReply, FinishReply, GuideReply, LoadReply, ShopReply, StartReply };
/** The progress as the browser sees it (the kept Smith question never leaves the server). */
export type PublicProgress = Omit<Progress, 'ask'>;

export interface DeepglowBackend {
  load(): Promise<LoadReply>;
  /** A fresh run on a floor ("1" to "12"): its seed, loadout and one question per chest, door try and boss stun. `gentle` is the pupil's choice. */
  start(floor: string, gentle: boolean): Promise<StartReply>;
  /** Marks a question's answer once (slot = the question's place in the floor's plan); asking again gives the first mark. */
  answer(seed: string, slot: number, value: number, ms: number): Promise<AnswerReply>;
  /** `inputs` is encodeInputs() of every command. Null: the server couldn't check the run (it isn't saved). */
  finish(seed: string, inputs: string): Promise<FinishReply | null>;
  /** Smith: asks to buy an upgrade. With maths on and the upgrade affordable the reply has a question; with maths off it buys. */
  shopAsk(upgrade: string): Promise<ShopReply>;
  /** Smith: answers the question asked by `shopAsk` (right buys it, wrong clears the ask). */
  shopAnswer(value: number, ms: number): Promise<ShopReply>;
  /** Equips a bag item (free, no question). */
  shopEquip(itemId: string): Promise<PublicProgress>;
  /** Takes off what is equipped in a slot (free). */
  shopUnequip(slot: Slot): Promise<PublicProgress>;
  /** Salvages a bag item (never an equipped one) for gems (free). */
  shopSalvage(itemId: string): Promise<PublicProgress>;
  /** Salvages every bag item that isn't worn (free). */
  shopSalvageAll(): Promise<PublicProgress>;
  /** Swaps to another hero (free). */
  shopHero(hero: HeroId): Promise<PublicProgress>;
  /** The guided first go is done (or skipped): it isn't offered again on any device. */
  guideDone(): Promise<PublicProgress>;
}

/** A refusal or failure, with words a child (or their teacher) can be shown. `busy`: the server is busy, try again. The school's
 * backend (./backend.ts) has its own error class of the same shape: the screens read only `message` and `code`. */
export class DeepglowError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
  }
}
