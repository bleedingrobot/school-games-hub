/**
 * What the `menagerie` (Menagerie) server function does with a request from a signed-in pupil (docs/MENAGERIE-PLAN.md
 * "Server"). The Deno function (supabase/functions/menagerie/handler.ts) checks the sign-in and the rate first, then calls
 * `handleMenagerie` with services backed by the database; the preview calls it with services kept in the browser
 * (memoryServices.ts), so both run exactly the same rules. Built like Snack Hole (shared/snack/server.ts), way A, without
 * a game save: a tower lasts one run.
 *
 * Actions (`body.type`):
 *   load    -> LoadReply     the class switch, the pupil's tallies, and the open crate (its questions as the pupil sees
 *                            them, and how many are answered)
 *   start   -> VisitReply    the open crate if it still has questions; else a new one: VISIT_QUESTIONS questions from the
 *                            pupil's own focus, kept on the server (the browser gets only what to show)
 *   answer  {seed, slot, value, ms, activity} -> AnswerReply   marks the next unanswered question of the open crate, once,
 *                            and records it. A right answer adds one to the tally for that moment (rescue, glue, swap).
 *                            The last answer finishes the crate: points (VISIT_POINTS + one per right answer).
 *   run     {height} -> RunReply   a run ended with a tower `height` animals tall (0..MAX_TOWER): runs and the best tower
 *                            are kept for the tower achievements. Nothing ranked and no points come from it.
 *
 * Exports (keep stable): handleMenagerie, MenagerieServices, Settings, MathsContext, KeptVisit, Tallies, Claimed, Reply,
 * LoadReply, VisitReply, AnswerReply, RunReply, makeVisitQuestions, emptyTallies.
 */
import type { FactAnswer, FactStats } from '../maths/leitner';
import type { MathsFocus } from '../maths/focus';
import { markQuestion, publicQuestion, sameAnswer, type PublicQuestion } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { TimesTables } from '../maths/skillPacks/timesTables';
import { makeSpacePack, pickSpaceQuestion, type MathsQuestionSettings } from '../space/mathsQuestion';
import { nzToday, turnsToday } from '../unlimited';
import { MAX_ANSWER_MS, MAX_TOWER, VISIT_POINTS, VISIT_QUESTIONS, isActivity, type Activity, RUNS_A_DAY } from './config';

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

/** The pupil's tallies, kept by the database as answers are marked and runs end (never sent whole by the browser). */
export interface Tallies {
  rescue: number;
  glue: number;
  swap: number;
  /** Zoo crates finished, and the NZ days with one. */
  visits: number;
  days: number;
  /** Runs ended, and the tallest tower (animals) in any of them. */
  runs: number;
  best: number;
}
export const emptyTallies = (): Tallies => ({ rescue: 0, glue: 0, swap: 0, visits: 0, days: 0, runs: 0, best: 0 });

/** A crate as it's kept: everything needed to mark it. */
export interface KeptVisit {
  seed: string;
  questions: Question[];
  /** Each answer marked so far, by slot. */
  marks: Record<string, boolean>;
  open: boolean;
}

/** What the database says after marking one answer. */
export interface Claimed {
  /** This answer finished the crate. */
  finished: boolean;
  /** Right answers in the crate so far. */
  right: number;
}

export interface MenagerieServices {
  now(): number;
  random(): number;
  /** Null: couldn't read them (busy). */
  settings(player: string): Promise<Settings | null>;
  /** Null: never played. */
  tallies(player: string): Promise<Tallies | null | 'busy'>;
  maths(player: string): Promise<MathsContext | 'busy'>;
  /** The pupil's open crate, or null. */
  openVisit(player: string): Promise<KeptVisit | null | 'busy'>;
  /** Keeps a new crate (closing any other open one). False if the seed was used before. */
  startVisit(player: string, seed: string, questions: Question[]): Promise<boolean | 'busy'>;
  /** Marks one answer of an open crate once, adding to the tally for `activity` when right, and closes the crate after its
   *  last answer. Null: already marked or the crate isn't open (or isn't theirs). */
  claim(player: string, seed: string, slot: number, right: boolean, activity: Activity): Promise<Claimed | null | 'busy'>;
  /** Counts one finished run and keeps the best tower. Returns the best tower now. */
  endRun(player: string, height: number): Promise<number | 'busy'>;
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

export interface VisitReply {
  seed: string;
  questions: PublicQuestion[];
  /** Questions answered so far (the next one to ask is this slot). */
  answered: number;
}

export interface LoadReply {
  enabled: boolean;
  tallies: Tallies;
  visit: VisitReply | null;
  /** Runs the pupil may start today (RUNS_A_DAY, doubled on a Double Turns Day), null when unlimited. */
  turns?: number | null;
  /** Today's NZ date, which the game's own count of runs is kept against. */
  today?: string;
}

export interface AnswerReply {
  correct: boolean;
  answer: number;
  /** This answer finished the crate (with the points given). */
  finished: boolean;
  points: number;
  /** Already marked before (sent twice): the first mark. */
  again?: true;
}

export interface RunReply {
  best: number;
}

const busy = (): Reply => ({ status: 503, body: { error: 'Menagerie is busy. Try again in a moment.', code: 'busy' } });
const bad = (why = 'That couldn’t be read.'): Reply => ({ status: 400, body: { error: why, code: 'bad' } });
const ok = (body: unknown): Reply => ({ status: 200, body: body as Record<string, unknown> });
const off = (): Reply => ({ status: 403, body: { error: 'Your teacher has turned Menagerie off for now.', code: 'off' } });

const isSeed = (v: unknown): v is string => typeof v === 'string' && /^[0-9]{6,18}$/.test(v);
const seedText = (random: () => number) => `${Math.floor(random() * 1e9)}${Math.floor(random() * 1e9)}`.padStart(12, '0').slice(0, 18);

/** The crate's questions from the pupil's own focus (way A), each one the server can mark, no fact twice where it can help it. */
export function makeVisitQuestions(context: MathsContext, random: () => number, count = VISIT_QUESTIONS): Question[] {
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

const answeredCount = (v: KeptVisit) => Object.keys(v.marks).length;
const visitReply = (v: KeptVisit): VisitReply => ({
  seed: v.seed,
  questions: v.questions.map((q, slot) => publicQuestion(q, slot)),
  answered: answeredCount(v),
});
const hasRoom = (v: KeptVisit | null): v is KeptVisit => !!v && v.open && answeredCount(v) < v.questions.length;

export async function handleMenagerie(services: MenagerieServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const action = body.type ?? body.action;
  const settings = await services.settings(player);
  if (!settings) return busy();
  if (!settings.enabled) return action === 'load' ? ok({ enabled: false, tallies: emptyTallies(), visit: null }) : off();

  if (action === 'load') {
    const [tallies, visit] = await Promise.all([services.tallies(player), services.openVisit(player)]);
    if (tallies === 'busy' || visit === 'busy') return busy();
    const reply: LoadReply = { enabled: true, tallies: tallies ?? emptyTallies(), visit: hasRoom(visit) ? visitReply(visit) : null,
      turns: settings.unlimited ? null : turnsToday(RUNS_A_DAY, settings.double === true),
      today: nzToday(new Date(services.now())),
    };
    return ok(reply);
  }

  if (action === 'start') {
    const open = await services.openVisit(player);
    if (open === 'busy') return busy();
    if (hasRoom(open)) return ok(visitReply(open));
    const context = await services.maths(player);
    if (context === 'busy') return busy();
    for (let tries = 0; tries < 3; tries++) {
      const seed = seedText(services.random);
      const questions = makeVisitQuestions(context, services.random);
      const kept = await services.startVisit(player, seed, questions);
      if (kept === 'busy') return busy();
      if (kept) return ok(visitReply({ seed, questions, marks: {}, open: true }));
    }
    return busy();
  }

  if (action === 'answer') {
    const { seed, slot, value, ms, activity } = body;
    if (!isSeed(seed) || !Number.isInteger(slot) || typeof value !== 'number' || !Number.isFinite(value) || !isActivity(activity)) return bad();
    const visit = await services.openVisit(player);
    if (visit === 'busy') return busy();
    if (!visit || visit.seed !== seed) {
      return { status: 409, body: { error: 'That zoo crate has finished. Here comes a new one!', code: 'ended' } };
    }
    const n = slot as number;
    if (n < 0 || n >= visit.questions.length) return bad();
    const marked = markQuestion(visit.questions[n]);
    if (!marked) return bad();
    if (String(n) in visit.marks) {
      const again: AnswerReply = { correct: visit.marks[String(n)], answer: marked.answer, finished: false, points: 0, again: true };
      return ok(again);
    }
    // Questions come in order: a pupil can't skip to an easier one.
    if (n !== answeredCount(visit)) return { status: 409, body: { error: 'Answer the questions in order.', code: 'order' } };
    const right = sameAnswer(value, marked.answer);
    const claimed = await services.claim(player, seed, n, right, activity);
    if (claimed === 'busy') return busy();
    if (!claimed) {
      const again: AnswerReply = { correct: right, answer: marked.answer, finished: false, points: 0, again: true };
      return ok(again);
    }
    const time = typeof ms === 'number' && Number.isFinite(ms) ? Math.max(0, Math.min(MAX_ANSWER_MS, Math.round(ms))) : MAX_ANSWER_MS;
    await services.recordAnswers(player, `${seed}:${n}`, [{ key: marked.key, correct: right, ms: time, at: services.now(), ...(right ? {} : { given: value }) }]);
    let points = 0;
    if (claimed.finished) {
      points = VISIT_POINTS + claimed.right;
      await services.awardPoints(player, points, `menagerie:${seed}`);
    }
    if (right || claimed.finished) await services.progressChanged(player);
    const reply: AnswerReply = { correct: right, answer: marked.answer, finished: claimed.finished, points };
    return ok(reply);
  }

  if (action === 'run') {
    const { height } = body;
    if (!Number.isInteger(height) || (height as number) < 0 || (height as number) > MAX_TOWER) return bad();
    const before = await services.tallies(player);
    if (before === 'busy') return busy();
    const best = await services.endRun(player, height as number);
    if (best === 'busy') return busy();
    if (best > (before?.best ?? 0)) await services.progressChanged(player);
    const reply: RunReply = { best };
    return ok(reply);
  }

  return bad('Unknown request.');
}
