/**
 * What the `snack` (Snack Hole) server function does with a request from a signed-in pupil (docs/SNACK-PLAN.md "Server").
 * The Deno function (supabase/functions/snack/handler.ts) checks the sign-in and the rate first, then calls `handleSnack`
 * with services backed by the database; the preview calls it with services kept in the browser (memoryServices.ts), so
 * both run exactly the same rules. Built like Neon Jump (shared/neonjump/server.ts), way A.
 *
 * Actions (`body.type`):
 *   load    -> LoadReply     the class switch, the hole's own save and its version, the pupil's tallies, and the open
 *                            visit (its questions as the pupil sees them, and how many are answered)
 *   start   -> VisitReply    the open visit if it still has questions; else a new visit: VISIT_QUESTIONS questions from the
 *                            pupil's own focus, kept on the server (the browser gets only what to show)
 *   answer  {seed, slot, value, ms, activity} -> AnswerReply   marks the next unanswered question of the open visit, once,
 *                            and records it. A right answer adds one to the tally for that moment (overtime, bonus,
 *                            shop). The last answer finishes the visit: points (VISIT_POINTS + one per right answer).
 *   save    {version, hole} -> SaveReply   keeps the game's own save ({ text }: cash, upgrades, maps). It decides nothing
 *                            that counts: points, achievements and quests come only from the marked answers above.
 *
 * Exports (keep stable): handleSnack, SnackServices, Settings, MathsContext, KeptVisit, Tallies, Claimed, Reply, LoadReply,
 * VisitReply, AnswerReply, SaveReply, RoundReply, makeVisitQuestions, emptyTallies, holeNumber.
 *   round   -> RoundReply     counts one round (ROUNDS_A_DAY a day; 409 code 'turns' when they're used up).
 */
import type { FactAnswer, FactStats } from '../maths/leitner';
import type { MathsFocus } from '../maths/focus';
import { markQuestion, publicQuestion, sameAnswer, type PublicQuestion } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { TimesTables } from '../maths/skillPacks/timesTables';
import { makeSpacePack, pickSpaceQuestion, type MathsQuestionSettings } from '../space/mathsQuestion';
import { nzToday, turnsToday } from '../unlimited';
import { MAX_ANSWER_MS, MAX_HOLE_BYTES, ROUNDS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS, isActivity, type Activity } from './config';

export interface Settings {
  enabled: boolean;
  /** Unlimited turns today (no round limit), or a Double Turns Day (twice the rounds). */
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
  overtime: number;
  bonus: number;
  shop: number;
  /** Visits (snack stacks) finished, and the NZ days with one. */
  visits: number;
  days: number;
  /** From the game's own save (stats.prestiges and tier, 0..1000), copied by the database on each save. */
  singularities: number;
  tier: number;
}
export const emptyTallies = (): Tallies => ({ overtime: 0, bonus: 0, shop: 0, visits: 0, days: 0, singularities: 0, tier: 0 });

/** A whole number at `path` in the save's own JSON text, 0 if missing or unreadable, at most 1000 (as snack_hole_number). */
export function holeNumber(hole: Record<string, unknown>, path: string[]): number {
  try {
    let v: unknown = JSON.parse(String(hole.text));
    for (const k of path) v = v && typeof v === 'object' ? (v as Record<string, unknown>)[k] : undefined;
    return typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(1000, Math.floor(v))) : 0;
  } catch {
    return 0;
  }
}

export interface Saved {
  hole: Record<string, unknown>;
  /** Goes up by one on every hole save; a save lands only if it still matches (0: no save yet). */
  version: number;
  tallies: Tallies;
  /** Rounds started on `day` (NZ date). */
  rounds?: { day: string | null; count: number };
}

/** A visit as it's kept: everything needed to mark it. */
export interface KeptVisit {
  seed: string;
  questions: Question[];
  /** Each answer marked so far, by slot. */
  marks: Record<string, boolean>;
  open: boolean;
}

/** What the database says after marking one answer. */
export interface Claimed {
  /** This answer finished the visit. */
  finished: boolean;
  /** Right answers in the visit so far. */
  right: number;
}

export interface SnackServices {
  now(): number;
  random(): number;
  /** Null: couldn't read them (busy). */
  settings(player: string): Promise<Settings | null>;
  /** Null: never played. */
  load(player: string): Promise<Saved | null | 'busy'>;
  maths(player: string): Promise<MathsContext | 'busy'>;
  /** The pupil's open visit, or null. */
  openVisit(player: string): Promise<KeptVisit | null | 'busy'>;
  /** Keeps a new visit (closing any other open one). False if the seed was used before. */
  startVisit(player: string, seed: string, questions: Question[]): Promise<boolean | 'busy'>;
  /** Marks one answer of an open visit once, adding to the tally for `activity` when right, and closes the visit after its
   *  last answer. Null: already marked or the visit isn't open (or isn't theirs). */
  claim(player: string, seed: string, slot: number, right: boolean, activity: Activity): Promise<Claimed | null | 'busy'>;
  /** Saves the hole's own save if the version still matches (0: first save). False if it moved on. */
  saveHole(player: string, version: number, hole: Record<string, unknown>): Promise<boolean | 'busy'>;
  /** Adds answers to the pupil's maths records (sent twice, counted once, by `once`). A failure is only logged. */
  recordAnswers(player: string, once: string, answers: FactAnswer[]): Promise<void>;
  /** Points inside the hub's daily cap (once per `once`). A failure is only logged. */
  awardPoints(player: string, points: number, once: string): Promise<void>;
  /** Achievements are checked again. A failure is only logged. */
  progressChanged(player: string): Promise<void>;
  /** Counts one round on NZ `day` if fewer than `allowance` were started (null: no limit). Returns rounds started today,
   *  0 for a player with no save yet (not counted), or null when the day's rounds are used up. */
  startRound(player: string, day: string, allowance: number | null): Promise<number | null | 'busy'>;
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
  hole: Record<string, unknown> | null;
  version: number;
  tallies: Tallies;
  visit: VisitReply | null;
  /** Rounds left today (null: no limit today). */
  roundsLeft: number | null;
}

export interface RoundReply {
  /** Rounds left today after this one (null: no limit today). */
  roundsLeft: number | null;
}

export interface AnswerReply {
  correct: boolean;
  answer: number;
  /** This answer finished the visit (with the points given). */
  finished: boolean;
  points: number;
  /** Already marked before (sent twice): the first mark. */
  again?: true;
}

export interface SaveReply {
  version: number;
}

const busy = (): Reply => ({ status: 503, body: { error: 'Snack Hole is busy. Try again in a moment.', code: 'busy' } });
const bad = (why = 'That couldn’t be read.'): Reply => ({ status: 400, body: { error: why, code: 'bad' } });
const ok = (body: unknown): Reply => ({ status: 200, body: body as Record<string, unknown> });
const off = (): Reply => ({ status: 403, body: { error: 'Your teacher has turned Snack Hole off for now.', code: 'off' } });

const isSeed = (v: unknown): v is string => typeof v === 'string' && /^[0-9]{6,18}$/.test(v);
const seedText = (random: () => number) => `${Math.floor(random() * 1e9)}${Math.floor(random() * 1e9)}`.padStart(12, '0').slice(0, 18);

/** The visit's questions from the pupil's own focus (way A), each one the server can mark, no fact twice where it can help it. */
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

function holeOk(v: unknown): v is Record<string, unknown> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  if (typeof (v as { text?: unknown }).text !== 'string') return false;
  try {
    return JSON.stringify(v).length <= MAX_HOLE_BYTES;
  } catch {
    return false;
  }
}

export async function handleSnack(services: SnackServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const action = body.type ?? body.action;
  const settings = await services.settings(player);
  if (!settings) return busy();
  if (!settings.enabled) return action === 'load' ? ok({ enabled: false, hole: null, version: 0, tallies: emptyTallies(), visit: null, roundsLeft: 0 }) : off();
  const day = nzToday(new Date(services.now()));
  const allowance = settings.unlimited ? null : turnsToday(ROUNDS_A_DAY, settings.double === true);

  if (action === 'load') {
    const [saved, visit] = await Promise.all([services.load(player), services.openVisit(player)]);
    if (saved === 'busy' || visit === 'busy') return busy();
    const reply: LoadReply = {
      enabled: true,
      hole: saved?.hole ?? null,
      version: saved?.version ?? 0,
      tallies: saved?.tallies ?? emptyTallies(),
      visit: hasRoom(visit) ? visitReply(visit) : null,
      roundsLeft: allowance === null ? null : Math.max(0, allowance - (saved?.rounds?.day === day ? saved.rounds.count : 0)),
    };
    return ok(reply);
  }

  if (action === 'round') {
    const used = await services.startRound(player, day, allowance);
    if (used === 'busy') return busy();
    if (used === null) {
      return { status: 409, body: { error: `That’s all ${allowance} rounds for today. Come back tomorrow for more!`, code: 'turns' } };
    }
    const reply: RoundReply = { roundsLeft: allowance === null ? null : Math.max(0, allowance - used) };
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
      return { status: 409, body: { error: 'That snack stack has finished. Here comes a new one!', code: 'ended' } };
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
      await services.awardPoints(player, points, `snack:${seed}`);
    }
    if (right || claimed.finished) await services.progressChanged(player);
    const reply: AnswerReply = { correct: right, answer: marked.answer, finished: claimed.finished, points };
    return ok(reply);
  }

  if (action === 'save') {
    const { version, hole } = body;
    if (!Number.isInteger(version) || (version as number) < 0 || !holeOk(hole)) return bad();
    const saved = await services.saveHole(player, version as number, hole);
    if (saved === 'busy') return busy();
    if (!saved) {
      const now = await services.load(player);
      if (now === 'busy') return busy();
      return { status: 409, body: { error: 'Your game was saved on another device.', code: 'moved', version: now?.version ?? 0, hole: now?.hole ?? null } };
    }
    const reply: SaveReply = { version: (version as number) + 1 };
    return ok(reply);
  }

  return bad('Unknown request.');
}
