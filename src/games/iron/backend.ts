/**
 * What the Iron Thunder screens need from a server: the `iron` function (docs/IRON-PLAN.md, section 6). The live one posts
 * to the school's server (`liveIron` in liveBackend.ts); the preview runs the very same handler in the page on a pretend
 * database (`pretendIron` in pretend.ts), so it never calls the live site.
 */
import type { GarageSlot, GarageState } from '../../../shared/iron/garage';
import type { ArenaMode } from '../../../shared/iron/arena';
import type { ArmReport, IronSave, QueuedAnswer } from '../../../shared/iron/game';
import type { ArmKind } from '../../../shared/iron/items';
import type { RaceMode, RaceSetup } from '../../../shared/iron/race';
import type { LiteracyEnd } from '../../../shared/literacy/show';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import type { Ghost } from '../../../supabase/functions/iron/handler';
import type { LiveReport } from './liveSession';

export type { Ghost };

export interface StartReply {
  seed: number;
  setup: RaceSetup;
  /** One per crate, in order (fewer, or none, if the maths records couldn't be read: those crates are plain rolls). */
  questions: PublicQuestion[];
  /** Races left today, this one included; null on an Unlimited day. */
  left: number | null;
  /** Time Trial: the ghost of your best lap on this track (null if none yet). */
  ghost?: Ghost | null;
}

/** A Grand Prix race's result, from the server's places only. */
export interface CupReply {
  cup: string;
  tier: number;
  /** Which race this was (0 to 3). */
  race: number;
  /** Points per grid slot after this race, and the standings (grid slots, first to last). */
  points: number[];
  table: number[];
  done: boolean;
  /** Once done: your place in the cup and whether you won it (bonus = the cup-win coins). */
  place: number;
  won: boolean;
  bonus: number;
}

/** A crate's answer, marked by the server. */
export interface AnswerReply {
  right: boolean;
  quick: boolean;
  answer: number;
  kind: ArmKind;
  /** A wrong literacy answer: the answer and why. */
  end?: LiteracyEnd;
}

export interface FinishReply {
  result: 'best' | 'saved' | 'duplicate' | 'guide';
  place: number;
  steps: number;
  bestLap: number;
  coins: number;
  totalCoins: number;
  left: number | null;
  /** Every car's place and finish step (grid order), as the server's replay had them. */
  order?: { carId: string; place: number; finished: number }[];
  cup?: CupReply | null;
}

/** What to race: a mode, and for the Grand Prix which cup and tier. */
export interface StartOptions {
  mode?: RaceMode;
  cup?: string;
  tier?: number;
  /** Quick Race, Time Trial and Eliminator: which track (race.ts RACE_TRACKS). */
  track?: string;
}

/** A refusal the screens show: 'done-today' (all 8 used), 'off' (the teacher's switch), 'busy' (the server couldn't be reached
 * just now: try again later), or anything else. */
export class IronError extends Error {
  constructor(message: string, readonly code: string | null = null) {
    super(message);
  }
}

/** A live race opened or joined (live.ts): the Lobby code, my slot, my pit crew and my ticket for the room. */
export interface LiveJoinReply {
  id: number;
  code: string;
  seed: number;
  track: string;
  racer: number;
  name: string;
  started: boolean;
  /** My 5 pit crew questions, and each one's load if already answered (a reconnect), else null. */
  questions: PublicQuestion[];
  loads: (0 | 1 | 2 | null)[];
  room: { url: string; ticket: string };
}

export interface LiveFinishReply {
  result: 'saved' | 'extra' | 'duplicate';
  /** Place among the racers (people), and how many raced. */
  place: number;
  racers: number;
  coins: number;
  totalCoins: number;
  steps: number;
  bestLap: number;
}

export interface IronBackend {
  load(): Promise<IronSave>;
  start(car: string, opts?: StartOptions): Promise<StartReply>;
  /** Chief's guided go: seen or skipped. */
  guide(): Promise<void>;
  answer(a: { seed: number; slot: number; answer: number; ms: number }): Promise<AnswerReply>;
  finish(race: { seed: number; inputs: string; arms: ArmReport[]; queued: QueuedAnswer[] }): Promise<FinishReply>;
  liveOpen(car: string, track: string): Promise<LiveJoinReply>;
  liveJoin(code: string, car: string): Promise<LiveJoinReply>;
  /** `mode`: a race, or an arena game (Stage 7b). */
  liveStart(id: number, mode?: 'race' | ArenaMode): Promise<{ setup: RaceSetup }>;
  liveFinish(race: { id: number } & LiveReport): Promise<LiveFinishReply>;
  /** The Garage (garage.ts): buy a look, or wear one on a car (item null takes it off). */
  buy(item: string): Promise<GarageReply>;
  wear(car: string, slot: GarageSlot, item: string | null): Promise<GarageReply>;
}

export interface GarageReply {
  coins: number;
  garage: GarageState;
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
    start: (car, opts = {}) => ask({ action: 'start', car, ...opts }),
    guide: async () => {
      await ask({ action: 'guide' });
    },
    answer: (a) => ask({ action: 'answer', ...a }),
    finish: (race) => ask({ action: 'finish', ...race }),
    liveOpen: (car, track) => ask({ action: 'live-open', car, track }),
    liveJoin: (code, car) => ask({ action: 'live-join', code, car }),
    liveStart: (id, mode = 'race') => ask({ action: 'live-start', id, mode }),
    liveFinish: (race) => ask({ action: 'live-finish', ...race }),
    buy: (item) => ask({ action: 'buy', item }),
    wear: (car, slot, item) => ask({ action: 'wear', car, slot, item }),
  };
}
