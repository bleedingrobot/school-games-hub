/**
 * What the Iron Thunder screens need from a server: the `iron` function (docs/IRON-PLAN.md, section 6). The live one posts
 * to the school's server (`liveIron` in liveBackend.ts); the preview runs the very same handler in the page on a pretend
 * database (`pretendIron` in pretend.ts), so it never calls the live site.
 */
import type { ArmReport, IronSave, QueuedAnswer } from '../../../shared/iron/game';
import type { ArmKind } from '../../../shared/iron/items';
import type { RaceSetup } from '../../../shared/iron/race';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';

export interface StartReply {
  seed: number;
  setup: RaceSetup;
  /** One per crate, in order (fewer, or none, if the maths records couldn't be read: those crates are plain rolls). */
  questions: PublicQuestion[];
  /** Races left today, this one included; null on an Unlimited day. */
  left: number | null;
}

/** A crate's answer, marked by the server. */
export interface AnswerReply {
  right: boolean;
  quick: boolean;
  answer: number;
  kind: ArmKind;
}

export interface FinishReply {
  result: 'best' | 'saved' | 'duplicate';
  place: number;
  steps: number;
  bestLap: number;
  coins: number;
  totalCoins: number;
  left: number | null;
}

/** A refusal the screens show: 'done-today' (all 8 used), 'off' (the teacher's switch), 'busy' (the server couldn't be reached
 * just now: try again later), or anything else. */
export class IronError extends Error {
  constructor(message: string, readonly code: string | null = null) {
    super(message);
  }
}

export interface IronBackend {
  load(): Promise<IronSave>;
  start(car: string): Promise<StartReply>;
  answer(a: { seed: number; slot: number; answer: number; ms: number }): Promise<AnswerReply>;
  finish(race: { seed: number; inputs: string; arms: ArmReport[]; queued: QueuedAnswer[] }): Promise<FinishReply>;
}

type Post = (body: object) => Promise<{ status: number; body: Record<string, unknown> }>;

/** A backend from something that posts to the function and gives back its status and reply. */
export function fromPost(post: Post): IronBackend {
  const ask = async <T,>(body: object): Promise<T> => {
    const r = await post(body);
    if (r.status !== 200) throw new IronError(typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Try again.', typeof r.body.code === 'string' ? r.body.code : r.status >= 500 || r.status === 429 ? 'busy' : null);
    return r.body as T;
  };
  return {
    load: () => ask({ action: 'load' }),
    start: (car) => ask({ action: 'start', car }),
    answer: (a) => ask({ action: 'answer', ...a }),
    finish: (race) => ask({ action: 'finish', ...race }),
  };
}
