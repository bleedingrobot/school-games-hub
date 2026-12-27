/**
 * What Diamond Drop's screens ask of the server (docs/DIAMOND-PLAN.md, section 5). The school's `diamond` function
 * (src/data/diamond.ts) and the preview's trial backend (./trialBackend.ts) both answer through the same shared rules
 * (shared/diamond/server.ts), so `fromServer` turns either one's replies into what the screens use.
 */
import type { LiteracyEnd } from '../../../shared/literacy/show';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import type { BoostId, RareId, Slot } from '../../../shared/diamond/config';
import type { LevelResult } from '../../../shared/diamond/engine';
import type { BossWin, Player } from '../../../shared/diamond/progress';
import type { PetKind } from '../../../shared/diamond/pets';

export interface Loaded {
  player: Player;
  /** The server's clock, so "today" and the special of the week match it (milliseconds). */
  now: number;
  /** The teacher's switch: new levels aren't limited to one a day today. */
  unlimited?: boolean;
  /** A Century Chest Double Turns Day: two new levels today. */
  double?: boolean;
  /** A quest's Game Coins pouch opened by this load (already in `player.coins`). */
  pouch?: { amount: number };
}

export interface Started {
  seed: number;
  /** The seed of what's buried (the same as last time if the pupil left this level unfinished). Missing: the seed. */
  field?: number;
  level: number;
  boosts: BoostId[];
  /** The guided first go (level 1, never played before). */
  starter: boolean;
  /** This level's Hold on! questions, in slot order, without their answers. */
  questions: PublicQuestion[];
  /** The player after paying for boosts. */
  player: Player;
  /** The riding Dig Pet's level for this go (missing: no pet). Its powers come from this, as in the server's replay. */
  pet?: number;
  /** A worn 3-sparkle jewel for this go (missing: none): gems pay its perk, as in the server's replay. */
  jewel?: boolean;
}

export interface Marked {
  /** After a wrong literacy answer: the answer and why. */
  end?: LiteracyEnd;
  correct: boolean;
  /** The right answer, so a wrong one can be shown kindly. */
  answer: number;
  /** Treat Time only: the pet XP this answer gave, and the saved player. */
  xp?: number;
  player?: Player;
}

/** Today's Treat Time: its questions (without answers) and which are answered already (a pupil who came back). */
export interface TreatStarted {
  seed: number;
  questions: PublicQuestion[];
  marks: (boolean | null)[];
  player: Player;
}

export interface Ended {
  /** What the server's replay of the level came to (never the browser's own total). */
  result: LevelResult;
  /** Coins kept: all of them for a new level passed, a share otherwise. */
  coins: number;
  points: number;
  newLevel: boolean;
  /** Workshop upgrades just earned. */
  earned: string[];
  /** Rare gems caught for the very first time this level (new Gem Book pages). */
  newRare?: RareId[];
  /** Monster Book pages filled for the first time (a shiny page as "<id>-shiny"). */
  newMonsters?: string[];
  /** Fossil bones found for the very first time (they wait in the Museum to be fitted on). Missing: none. */
  newBones?: string[];
  /** Space finds brought up for the very first time (new Star Chart pages). Missing: none. */
  newSpace?: string[];
  /** Rare Bone Book finds found for the very first time (new pages). Missing: none. */
  newFinds?: string[];
  /** Boss fights only: the win, today's counted chest, the first win and a new fastest time. */
  boss?: BossWin;
  /** Pet XP the go gave the riding pet. Missing or 0: no pet, or today's go XP all used. */
  petXp?: number;
  player: Player;
}

/** A Polish! round at the Jeweller's Bench: its questions (without answers) and the marks so far. */
export interface PolishAsked {
  questions: PublicQuestion[];
  marks: (boolean | null)[];
  /** Coins this round cost (missing: a round carried on, already paid for). */
  cost?: number;
  player: Player;
}

export interface PolishMarked {
  /** After a wrong literacy answer: the answer and why. */
  end?: LiteracyEnd;
  correct: boolean;
  answer: number;
  /** The piece's sparkles now (its best round). */
  sparkles: number;
  player: Player;
}

/** A Fit the bone question (Fossil Museum), without its answer. */
export interface FitAsked {
  text: string;
  /** Two choices (answer 1 or 2), or null for a typed whole number. */
  choices: [string, string] | null;
  /** The fraction bar to draw: `have` parts shaded of `of`. */
  bar: { have: number; of: number };
}

export interface FitMarked {
  correct: boolean;
  answer: number;
  player: Player;
}

/** One pupil in the Hall of Diamond Finders (own school only; no maths, never a ranking). */
export interface HallRow {
  name: string;
  /** New Zealand date ('YYYY-MM-DD') the Heart Diamond was caught. */
  found: string;
  /** The claw they wear now, drawn beside their name. */
  worn: Partial<Record<Slot, string>>;
  me: boolean;
}

/** `code` is the server's reason, e.g. 'game-off' or 'ended'. */
export type Reply<T> = { ok: true; value: T } | { ok: false; message: string; code?: string };

export interface DiamondBackend {
  load(): Promise<Reply<Loaded>>;
  levelStart(level: number, boosts: BoostId[]): Promise<Reply<Started>>;
  answer(seed: number, slot: number, value: number, ms: number): Promise<Reply<Marked>>;
  /** `drops`: the tick of each Drop press that counted; `finish`: the tick Finish was pressed, if it was. */
  levelEnd(seed: number, drops: number[], finish: number | null): Promise<Reply<Ended>>;
  buy(id: string): Promise<Reply<Player>>;
  wear(slot: Slot, id: string | null): Promise<Reply<Player>>;
  /** The Gem Book's one-time note has been shown: clear it. */
  noteSeen(): Promise<Reply<Player>>;
  /** The Fit the bone question for a bone waiting in the Museum. */
  fitQuestion(bone: string): Promise<Reply<FitAsked>>;
  /** Answer it: the bone goes on whether or not it's right. */
  fitAnswer(bone: string, value: number): Promise<Reply<FitMarked>>;
  /** The Bone Box: swap 2 spare copies of a bone for a missing one of a skeleton already started. */
  swapBone(bone: string): Promise<Reply<{ got: string; player: Player }>>;
  /** The Jeweller's Bench: make a piece from Gem Pouch gems and coins. */
  craft(piece: string): Promise<Reply<Player>>;
  /** Start (or carry on) a Polish! round for a made piece. */
  polishStart(piece: string): Promise<Reply<PolishAsked>>;
  /** Answer one Polish! question; the server marks it. */
  polishAnswer(piece: string, slot: number, value: number, ms: number): Promise<Reply<PolishMarked>>;
  /** Put a made piece on Nugget, or take it off (null). */
  wearJewel(piece: string | null): Promise<Reply<Player>>;
  /** Hatch a Dig Pet from a waiting egg. */
  hatch(kind: PetKind): Promise<Reply<Player>>;
  /** Choose which hatched pet rides on the claw. */
  pickPet(kind: PetKind): Promise<Reply<Player>>;
  /** Start (or come back to) today's Treat Time. Its answers go through `answer`. */
  treat(): Promise<Reply<TreatStarted>>;
  /** Most recent finders first. */
  hall(): Promise<Reply<HallRow[]>>;
}

/** A server's reply: its status and JSON body (shared/diamond/server.ts). */
export type Send = (body: Record<string, unknown>) => Promise<{ status: number; body: Record<string, unknown> }>;

/** The game requests sent through `send`; the Hall is read separately. */
export function fromServer(send: Send, hall: DiamondBackend['hall']): DiamondBackend {
  async function ask<T>(body: Record<string, unknown>, pick: (b: Record<string, unknown>) => T): Promise<Reply<T>> {
    try {
      const r = await send(body);
      if (r.status === 200) return { ok: true, value: pick(r.body) };
      const message = typeof r.body.error === 'string' ? r.body.error : 'Something went wrong. Try again in a moment.';
      return { ok: false, message, ...(typeof r.body.code === 'string' ? { code: r.body.code } : {}) };
    } catch (e) {
      return { ok: false, message: e instanceof Error && e.message ? e.message : 'The mine couldn’t be reached. Check the internet and try again.' };
    }
  }
  return {
    load: () => ask({ action: 'load' }, (b) => b as unknown as Loaded),
    levelStart: (level, boosts) => ask({ action: 'levelStart', level, boosts }, (b) => b as unknown as Started),
    answer: (seed, slot, value, ms) => ask({ action: 'answer', seed, slot, value, ms }, (b) => b as unknown as Marked),
    levelEnd: (seed, drops, finish) => ask({ action: 'levelEnd', seed, drops, finish }, (b) => b as unknown as Ended),
    buy: (id) => ask({ action: 'buy', id }, (b) => b.player as Player),
    wear: (slot, id) => ask({ action: 'wear', slot, id }, (b) => b.player as Player),
    fitQuestion: (bone) => ask({ action: 'fit', bone }, (b) => b.question as FitAsked),
    fitAnswer: (bone, value) => ask({ action: 'fit', bone, value }, (b) => b as unknown as FitMarked),
    swapBone: (bone) => ask({ action: 'swap', bone }, (b) => b as unknown as { got: string; player: Player }),
    craft: (piece) => ask({ action: 'craft', piece }, (b) => b.player as Player),
    polishStart: (piece) => ask({ action: 'polish', piece }, (b) => b as unknown as PolishAsked),
    polishAnswer: (piece, slot, value, ms) => ask({ action: 'polish', piece, slot, value, ms }, (b) => b as unknown as PolishMarked),
    wearJewel: (piece) => ask({ action: 'wearJewel', piece }, (b) => b.player as Player),
    noteSeen: () => ask({ action: 'noteSeen' }, (b) => b.player as Player),
    hatch: (kind) => ask({ action: 'hatch', kind }, (b) => b.player as Player),
    pickPet: (kind) => ask({ action: 'pickPet', kind }, (b) => b.player as Player),
    treat: () => ask({ action: 'treat' }, (b) => b as unknown as TreatStarted),
    hall,
  };
}
