/**
 * What the `hearthlight` (Hearthlight solo) server function does with a request from a signed-in pupil
 * (docs/HEARTHLIGHT-PLAN.md "Server"). The Deno function (supabase/functions/hearthlight/handler.ts) checks the sign-in and the
 * rate first, then calls `handleHearthlight` with services backed by the database; the tests call it with services kept in
 * memory (memoryServices.ts), so both run exactly the same rules. Copied from Citty (shared/citty/server.ts), way A.
 *
 * Actions (`body.type`):
 *   load    -> LoadReply     the class switch, the game's own save text (or null), the pupil's tallies, and the open lantern
 *                            (its questions as the pupil sees them, and how many are answered)
 *   start   -> LanternReply  the open lantern if it still has questions; else a new lantern: LANTERN_QUESTIONS questions from
 *                            the pupil's own focus, kept on the server (the browser gets only what to show)
 *   answer  {seed, slot, value, ms, activity} -> AnswerReply   marks the next unanswered question of the open lantern, once,
 *                            and records it. A right answer adds one to the tally for that moment (shop, chest, project,
 *                            morning). The last answer lights the lantern: points (LANTERN_POINTS + one per right answer).
 *   save    {save} -> SaveReply   keeps the game's own save text (a JSON string, at most MAX_SAVE_BYTES). It decides nothing
 *                            that counts: points, achievements and quests come only from the marked answers above.
 *
 * Exports (keep stable): handleHearthlight, HearthlightServices, Settings, MathsContext, KeptLantern, Tallies, Claimed, Reply,
 * LoadReply, LanternReply, AnswerReply, SaveReply, makeLanternQuestions, emptyTallies, saveTooBig.
 */
import type { LiteracyEnd } from '../literacy/show';
import type { FactAnswer, FactStats } from '../maths/leitner';
import type { MathsFocus } from '../maths/focus';
import { endIfWrong, markQuestion, publicQuestion, sameAnswer, type PublicQuestion } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { TimesTables } from '../maths/skillPacks/timesTables';
import { makeSpacePack, pickSpaceQuestion, type MathsQuestionSettings } from '../space/mathsQuestion';
import { nzToday, turnsToday } from '../unlimited';
import { NEW_DAYS_A_DAY, LANTERN_POINTS, LANTERN_QUESTIONS, MAX_ANSWER_MS, MAX_SAVE_BYTES, isActivity, type Activity } from './config';

export interface Settings {
  enabled: boolean;
  /** Today's turn switches (settings_of via turnDay): Unlimited today, a Double Turns Day. */
  unlimited?: boolean;
  double?: boolean;
}

export interface MathsContext {
  facts: FactStats[];
  focus: MathsFocus | null;
  settings: MathsQuestionSettings;
}

/** The pupil's tallies, kept by the database as answers are marked (never sent by the browser). */
export interface Tallies {
  /** Right answers at each kind of moment (see ACTIVITIES in config.ts). */
  shop: number;
  chest: number;
  project: number;
  morning: number;
  /** Lanterns lit, and the NZ days with one. */
  lanterns: number;
  days: number;
}
export const emptyTallies = (): Tallies => ({ shop: 0, chest: 0, project: 0, morning: 0, lanterns: 0, days: 0 });

/** A lantern as it's kept: everything needed to mark it. */
export interface KeptLantern {
  seed: string;
  questions: Question[];
  /** Each answer marked so far, by slot. */
  marks: Record<string, boolean>;
  open: boolean;
}

/** What the database says after marking one answer. */
export interface Claimed {
  /** This answer lit the lantern. */
  finished: boolean;
  /** Right answers in the lantern so far. */
  right: number;
}

export interface HearthlightServices {
  now(): number;
  random(): number;
  /** Null: couldn't read them (busy). */
  settings(player: string): Promise<Settings | null>;
  /** The save text (null: none yet). */
  loadSave(player: string): Promise<string | null | 'busy'>;
  /** The tallies (null: never played). */
  tallies(player: string): Promise<Tallies | null | 'busy'>;
  maths(player: string): Promise<MathsContext | 'busy'>;
  /** The pupil's open lantern, or null. */
  openLantern(player: string): Promise<KeptLantern | null | 'busy'>;
  /** Keeps a new lantern (closing any other open one). False if the seed was used before. */
  startLantern(player: string, seed: string, questions: Question[]): Promise<boolean | 'busy'>;
  /** Marks one answer of an open lantern once, adding to the tally for `activity` when right, and closes the lantern after its
   *  last answer. Null: already marked or the lantern isn't open (or isn't theirs). */
  claim(player: string, seed: string, slot: number, right: boolean, activity: Activity): Promise<Claimed | null | 'busy'>;
  /** Keeps the game's own save text (the latest one wins). */
  saveText(player: string, save: string): Promise<boolean | 'busy'>;
  /** Adds answers to the pupil's maths records (sent twice, counted once, by `once`). A failure is only logged. */
  recordAnswers(player: string, once: string, answers: FactAnswer[]): Promise<void>;
  /** Points inside the hub's daily cap (once per `once`). A failure is only logged. */
  awardPoints(player: string, points: number, once: string): Promise<void>;
  /** Achievements are checked again. A failure is only logged. */
  progressChanged(player: string): Promise<void>;
}

export interface Reply {
  status: number;
  body: Record<string, unknown>;
}

export interface LanternReply {
  seed: string;
  questions: PublicQuestion[];
  /** Questions answered so far (the next one to ask is this slot). */
  answered: number;
}

export interface LoadReply {
  enabled: boolean;
  /** The game's own save text, or null if none is kept. */
  save: string | null;
  tallies: Tallies;
  lantern: LanternReply | null;
  /** New game days the pupil may start today (NEW_DAYS_A_DAY, doubled on a Double Turns Day), null when unlimited. */
  newDays?: number | null;
  /** Today's NZ date, which the game's own count of new days is kept against. */
  today?: string;
}

export interface AnswerReply {
  correct: boolean;
  answer: number;
  /** This answer lit the lantern (with the points given). */
  finished: boolean;
  points: number;
  /** Already marked before (sent twice): the first mark. */
  again?: true;
  /** A wrong literacy answer: the answer and why. */
  end?: LiteracyEnd;
}

export interface SaveReply {
  saved: true;
}

const busy = (): Reply => ({ status: 503, body: { error: 'Hearthlight is busy. Try again in a moment.', code: 'busy' } });
const bad = (why = 'That couldn’t be read.'): Reply => ({ status: 400, body: { error: why, code: 'bad' } });
const ok = (body: unknown): Reply => ({ status: 200, body: body as Record<string, unknown> });
const off = (): Reply => ({ status: 403, body: { error: 'Your teacher has turned Hearthlight off for now.', code: 'off' } });

const isSeed = (v: unknown): v is string => typeof v === 'string' && /^[0-9]{6,18}$/.test(v);
const seedText = (random: () => number) => `${Math.floor(random() * 1e9)}${Math.floor(random() * 1e9)}`.padStart(12, '0').slice(0, 18);

/** The lantern's questions from the pupil's own focus (way A), each one the server can mark, no fact twice where it can help it. */
export function makeLanternQuestions(context: MathsContext, random: () => number, count = LANTERN_QUESTIONS): Question[] {
  const pack = makeSpacePack(context.facts, context.focus, context.settings, random);
  const seen = new Set<string>();
  const out: Question[] = [];
  for (let tries = 0; out.length < count && tries < count * 10; tries++) {
    const q = pickSpaceQuestion(pack, context.settings);
    if (!q || !markQuestion(q)) continue;
    if (seen.has(q.factKey) && tries < count * 6) continue;
    seen.add(q.factKey);
    out.push({ ...q, id: out.length });
  }
  while (out.length < count) out.push({ ...(new TimesTables().nextQuestion({ level: 1 }) as Question), id: out.length });
  return out;
}

const answeredCount = (v: KeptLantern) => Object.keys(v.marks).length;
const lanternReply = (v: KeptLantern): LanternReply => ({
  seed: v.seed,
  questions: v.questions.map((q, slot) => publicQuestion(q, slot)),
  answered: answeredCount(v),
});
const hasRoom = (v: KeptLantern | null): v is KeptLantern => !!v && v.open && answeredCount(v) < v.questions.length;

/** Is this save text too big (UTF-8 bytes) to keep? */
export const saveTooBig = (text: string): boolean => new TextEncoder().encode(text).length > MAX_SAVE_BYTES;

export async function handleHearthlight(services: HearthlightServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const action = body.type ?? body.action;
  const settings = await services.settings(player);
  if (!settings) return busy();
  if (!settings.enabled) return action === 'load' ? ok({ enabled: false, save: null, tallies: emptyTallies(), lantern: null }) : off();

  if (action === 'load') {
    const [save, tallies, lantern] = await Promise.all([services.loadSave(player), services.tallies(player), services.openLantern(player)]);
    if (save === 'busy' || tallies === 'busy' || lantern === 'busy') return busy();
    const reply: LoadReply = { enabled: true, save, tallies: tallies ?? emptyTallies(), lantern: hasRoom(lantern) ? lanternReply(lantern) : null,
      newDays: settings.unlimited ? null : turnsToday(NEW_DAYS_A_DAY, settings.double === true), today: nzToday(new Date(services.now())) };
    return ok(reply);
  }

  if (action === 'start') {
    const open = await services.openLantern(player);
    if (open === 'busy') return busy();
    if (hasRoom(open)) return ok(lanternReply(open));
    const context = await services.maths(player);
    if (context === 'busy') return busy();
    for (let tries = 0; tries < 3; tries++) {
      const seed = seedText(services.random);
      const questions = makeLanternQuestions(context, services.random);
      const kept = await services.startLantern(player, seed, questions);
      if (kept === 'busy') return busy();
      if (kept) return ok(lanternReply({ seed, questions, marks: {}, open: true }));
    }
    return busy();
  }

  if (action === 'answer') {
    const { seed, slot, value, ms, activity } = body;
    if (!isSeed(seed) || !Number.isInteger(slot) || typeof value !== 'number' || !Number.isFinite(value) || !isActivity(activity)) return bad();
    const lantern = await services.openLantern(player);
    if (lantern === 'busy') return busy();
    if (!lantern || lantern.seed !== seed) {
      return { status: 409, body: { error: 'That lantern is already lit. Here comes a new one!', code: 'ended' } };
    }
    const n = slot as number;
    if (n < 0 || n >= lantern.questions.length) return bad();
    const marked = markQuestion(lantern.questions[n]);
    if (!marked) return bad();
    if (String(n) in lantern.marks) {
      const again: AnswerReply = { correct: lantern.marks[String(n)], answer: marked.answer, finished: false, points: 0, again: true, ...endIfWrong(lantern.questions[n], lantern.marks[String(n)]) };
      return ok(again);
    }
    // Questions come in order: a pupil can't skip to an easier one.
    if (n !== answeredCount(lantern)) return { status: 409, body: { error: 'Answer the questions in order.', code: 'order' } };
    const right = sameAnswer(value, marked.answer);
    const claimed = await services.claim(player, seed, n, right, activity);
    if (claimed === 'busy') return busy();
    if (!claimed) {
      const again: AnswerReply = { correct: right, answer: marked.answer, finished: false, points: 0, again: true, ...endIfWrong(lantern.questions[n], right) };
      return ok(again);
    }
    const time = typeof ms === 'number' && Number.isFinite(ms) ? Math.max(0, Math.min(MAX_ANSWER_MS, Math.round(ms))) : MAX_ANSWER_MS;
    await services.recordAnswers(player, `${seed}:${n}`, [{ key: marked.key, correct: right, ms: time, at: services.now(), ...(right ? {} : { given: value }) }]);
    let points = 0;
    if (claimed.finished) {
      points = LANTERN_POINTS + claimed.right;
      await services.awardPoints(player, points, `hearthlight:${seed}`);
    }
    if (right || claimed.finished) await services.progressChanged(player);
    const reply: AnswerReply = { correct: right, answer: marked.answer, finished: claimed.finished, points, ...endIfWrong(lantern.questions[n], right) };
    return ok(reply);
  }

  if (action === 'save') {
    const { save } = body;
    if (typeof save !== 'string' || save.length === 0) return bad();
    if (saveTooBig(save)) return { status: 413, body: { error: 'Your Hearthlight save is too big to keep. Your game still works on this device.', code: 'big' } };
    const saved = await services.saveText(player, save);
    if (saved === 'busy') return busy();
    const reply: SaveReply = { saved: true };
    return ok(reply);
  }

  return bad('Unknown request.');
}
