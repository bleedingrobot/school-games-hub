/**
 * What the `catduck` (CatDuck Pinball) server function does with a request from a signed-in pupil (docs/CATDUCK-PLAN.md "Server").
 * The Deno function (supabase/functions/catduck/handler.ts) checks the sign-in and the rate first, then calls `handleCatDuck`
 * with services backed by the database; the preview calls it with services kept in the browser (memoryServices.ts), so
 * both run exactly the same rules. Copied from KleptoKitty (shared/klepto/server.ts), way A.
 *
 * Actions (`body.type`):
 *   load    -> LoadReply     the class switch, the stash's own save and its version, the pupil's tallies, and the open
 *                            visit (its questions as the pupil sees them, and how many are answered)
 *   start   -> VisitReply    the open visit if it still has questions; else a new visit: VISIT_QUESTIONS questions from the
 *                            pupil's own focus, kept on the server (the browser gets only what to show)
 *   answer  {seed, slot, value, ms, activity} -> AnswerReply   marks the next unanswered question of the open visit, once,
 *                            and records it. A right answer adds one to the tally for that moment (rescue, bonus, lucky,
 *                            wear). The last answer finishes the visit: points (VISIT_POINTS + one per right answer).
 *   level   {table, level, score} -> LevelReply   a level was cleared on one table: the server keeps it if it is that
 *                            table's next level, the score reaches its target and the pupil has cleared fewer than
 *                            LEVELS_PER_DAY on that table today (NZ). Achievements and trophies count the levels.
 *   save    {version, stash} -> SaveReply   keeps the game's own save ({ text }: stars, wardrobe, rescue seeds). It decides nothing
 *                            that counts: points, achievements and quests come only from the marked answers above.
 *
 * Exports (keep stable): handleCatDuck, CatDuckServices, Settings, MathsContext, KeptVisit, Tallies, Claimed, Reply, LoadReply,
 * VisitReply, AnswerReply, SaveReply, LevelReply, Levels, TableLevels, makeVisitQuestions, emptyTallies, emptyLevels, readLevels.
 */
import type { FactAnswer, FactStats } from '../maths/leitner';
import type { MathsFocus } from '../maths/focus';
import { markQuestion, publicQuestion, sameAnswer, type PublicQuestion } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { TimesTables } from '../maths/skillPacks/timesTables';
import { makeSpacePack, pickSpaceQuestion, type MathsQuestionSettings } from '../space/mathsQuestion';
import { LEVEL_TARGETS, LEVELS, LEVELS_PER_DAY, MAX_ANSWER_MS, MAX_STASH_BYTES, TABLE_IDS, VISIT_POINTS, VISIT_QUESTIONS, isActivity, isTableId, type Activity, type TableId } from './config';

export interface Settings {
  enabled: boolean;
}

export interface MathsContext {
  facts: FactStats[];
  focus: MathsFocus | null;
  settings: MathsQuestionSettings;
}

/** The pupil's tallies, kept by the database as answers are marked (never sent by the browser). */
export interface Tallies {
  rescue: number;
  bonus: number;
  lucky: number;
  wear: number;
  /** Endless mode's maths checks answered right (each kept the game going). */
  endless: number;
  /** Visits (maths sets) finished, and the NZ days with one. */
  visits: number;
  days: number;
}
export const emptyTallies = (): Tallies => ({ rescue: 0, bonus: 0, lucky: 0, wear: 0, endless: 0, visits: 0, days: 0 });

/** One table's levels: how many are cleared (0-LEVELS) and how many of them today (NZ). */
export interface TableLevels {
  cleared: number;
  today: number;
}
export type Levels = Record<TableId, TableLevels>;
export const emptyLevels = (): Levels => Object.fromEntries(TABLE_IDS.map((t) => [t, { cleared: 0, today: 0 }])) as Levels;
/** Whatever the database sent, as six tables' levels (anything missing or odd counts as none). */
export function readLevels(v: unknown): Levels {
  const out = emptyLevels();
  if (!v || typeof v !== 'object') return out;
  for (const t of TABLE_IDS) {
    const row = (v as Record<string, unknown>)[t] as { cleared?: unknown; today?: unknown } | undefined;
    if (!row || typeof row !== 'object') continue;
    const cleared = Number(row.cleared);
    const today = Number(row.today);
    out[t] = {
      cleared: Number.isInteger(cleared) ? Math.max(0, Math.min(LEVELS, cleared)) : 0,
      today: Number.isInteger(today) ? Math.max(0, Math.min(LEVELS_PER_DAY, today)) : 0,
    };
  }
  return out;
}

export interface Saved {
  stash: Record<string, unknown>;
  /** Goes up by one on every stash save; a save lands only if it still matches (0: no save yet). */
  version: number;
  tallies: Tallies;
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

export interface CatDuckServices {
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
  /** Every table's levels (cleared, and cleared today). */
  levels(player: string): Promise<Levels | 'busy'>;
  /** Keeps `level` cleared on `table` if it is the next one and fewer than LEVELS_PER_DAY were cleared there today.
   *  Null: refused (not the next level, or the day's levels are used). */
  clearLevel(player: string, table: TableId, level: number): Promise<TableLevels | null | 'busy'>;
  /** Saves the stash's own save if the version still matches (0: first save). False if it moved on. */
  saveStash(player: string, version: number, stash: Record<string, unknown>): Promise<boolean | 'busy'>;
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
  stash: Record<string, unknown> | null;
  version: number;
  tallies: Tallies;
  levels: Levels;
  visit: VisitReply | null;
}

export interface LevelReply {
  levels: Levels;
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

const busy = (): Reply => ({ status: 503, body: { error: 'CatDuck Pinball is busy. Try again in a moment.', code: 'busy' } });
const bad = (why = 'That couldn’t be read.'): Reply => ({ status: 400, body: { error: why, code: 'bad' } });
const ok = (body: unknown): Reply => ({ status: 200, body: body as Record<string, unknown> });
const off = (): Reply => ({ status: 403, body: { error: 'Your teacher has turned CatDuck Pinball off for now.', code: 'off' } });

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

function stashOk(v: unknown): v is Record<string, unknown> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  if (typeof (v as { text?: unknown }).text !== 'string') return false;
  try {
    return JSON.stringify(v).length <= MAX_STASH_BYTES;
  } catch {
    return false;
  }
}

export async function handleCatDuck(services: CatDuckServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const action = body.type ?? body.action;
  const settings = await services.settings(player);
  if (!settings) return busy();
  if (!settings.enabled) return action === 'load' ? ok({ enabled: false, stash: null, version: 0, tallies: emptyTallies(), levels: emptyLevels(), visit: null }) : off();

  if (action === 'load') {
    const [saved, visit, levels] = await Promise.all([services.load(player), services.openVisit(player), services.levels(player)]);
    if (saved === 'busy' || visit === 'busy' || levels === 'busy') return busy();
    const reply: LoadReply = {
      enabled: true,
      stash: saved?.stash ?? null,
      version: saved?.version ?? 0,
      tallies: { ...emptyTallies(), ...(saved?.tallies ?? {}) },
      levels,
      visit: hasRoom(visit) ? visitReply(visit) : null,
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
      return { status: 409, body: { error: 'That set has finished. Here comes a new one!', code: 'ended' } };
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
      await services.awardPoints(player, points, `catduck:${seed}`);
    }
    if (right || claimed.finished) await services.progressChanged(player);
    const reply: AnswerReply = { correct: right, answer: marked.answer, finished: claimed.finished, points };
    return ok(reply);
  }

  if (action === 'level') {
    const { table, level, score } = body;
    if (!isTableId(table) || !Number.isInteger(level) || (level as number) < 1 || (level as number) > LEVELS || typeof score !== 'number' || !Number.isFinite(score)) return bad();
    if (score < LEVEL_TARGETS[table][(level as number) - 1]) return bad('That score doesn’t clear the level.');
    const kept = await services.clearLevel(player, table, level as number);
    if (kept === 'busy') return busy();
    const levels = await services.levels(player);
    if (levels === 'busy') return busy();
    if (!kept) {
      const why = levels[table].today >= LEVELS_PER_DAY ? 'That’s today’s levels done on this table. Come back tomorrow!' : 'That level isn’t the next one.';
      return { status: 409, body: { error: why, code: levels[table].today >= LEVELS_PER_DAY ? 'limit' : 'level', levels } };
    }
    await services.progressChanged(player);
    const reply: LevelReply = { levels };
    return ok(reply);
  }

  if (action === 'save') {
    const { version, stash } = body;
    if (!Number.isInteger(version) || (version as number) < 0 || !stashOk(stash)) return bad();
    const saved = await services.saveStash(player, version as number, stash);
    if (saved === 'busy') return busy();
    if (!saved) {
      const now = await services.load(player);
      if (now === 'busy') return busy();
      return { status: 409, body: { error: 'Your game was saved on another device.', code: 'moved', version: now?.version ?? 0, stash: now?.stash ?? null } };
    }
    const reply: SaveReply = { version: (version as number) + 1 };
    return ok(reply);
  }

  return bad('Unknown request.');
}
