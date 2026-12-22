/**
 * What the `orbit` (Spellbound Orbit) server function does with a request from a signed-in pupil (docs/ORBIT-PLAN.md).
 * The Deno function (supabase/functions/orbit/handler.ts) checks the sign-in and the rate first, then calls `handleOrbit`
 * with services backed by the database; the preview calls it with services kept in the browser (memoryServices.ts), so
 * both run exactly the same rules. Maths is way A.
 *
 * Actions (`body.type`):
 *   load    -> LoadReply     the class switch, the game's own save and its version, the pupil's tallies, the highest level
 *                            finished, the new levels left today, and the open visit (its questions as the pupil sees them,
 *                            and how many are answered)
 *   start   -> VisitReply    the open visit if it still has questions; else a new visit: VISIT_QUESTIONS questions from the
 *                            pupil's own focus, kept on the server (the browser gets only what to show)
 *   answer  {seed, slot, value, ms, activity} -> AnswerReply   marks the next unanswered question of the open visit, once,
 *                            and records it. A right answer adds one to the tally for that moment (power, heal,
 *                            revive, hero, relic, bonus). The last answer finishes the visit: points (VISIT_POINTS + one per right answer).
 *   finish  {level} -> FinishReply   a level (a night) was won. Levels open strictly in order (409 'order'),
 *                            and only so many new ones a NZ day (`allowedToday`, 409 'today'); replays are free. Counted only if
 *                            the last counted finish was at least MIN_FINISH_MS ago (else counted false, nothing changes).
 *                            The database checks order and the day's cap itself, in one step.
 *   save    {version, stash} -> SaveReply   keeps the game's own save ({ text }: stars, crystals, wizards, Spellbook, best Long Night).
 *                            It decides nothing that counts.
 *
 * Exports (keep stable): handleOrbit, OrbitServices, Settings, MathsContext, KeptVisit, Tallies, Claimed, Finished, Reply,
 * LoadReply, VisitReply, AnswerReply, SaveReply, FinishReply, makeVisitQuestions, emptyTallies.
 */
import type { FactAnswer, FactStats } from '../maths/leitner';
import type { MathsFocus } from '../maths/focus';
import { markQuestion, publicQuestion, sameAnswer, type PublicQuestion } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { TimesTables } from '../maths/skillPacks/timesTables';
import { makeSpacePack, pickSpaceQuestion, type MathsQuestionSettings } from '../space/mathsQuestion';
import { nzToday, turnsToday } from '../unlimited';
import { FIRST_NIGHTS, LEVELS, MAX_ANSWER_MS, MAX_STASH_BYTES, MIN_FINISH_MS, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS, isActivity, type Activity } from './config';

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

/** The pupil's tallies, kept by the database (never sent by the browser). */
export interface Tallies {
  /** Starlights won (everyone twice as strong). */
  power: number;
  /** Times the planet was mended. */
  heal: number;
  /** Second Dawns won. */
  revive: number;
  /** Wizards invited. */
  hero: number;
  /** Times two relics were won. */
  relic: number;
  /** Crystals doubled (asked at the end of every go). */
  bonus: number;
  /** Visits (maths sets) finished, and the NZ days with one. */
  visits: number;
  days: number;
  /** Levels finished and counted (replays count), and the NZ days with one. */
  finishes: number;
  finishDays: number;
}
export const emptyTallies = (): Tallies => ({ power: 0, heal: 0, revive: 0, hero: 0, relic: 0, bonus: 0, visits: 0, days: 0, finishes: 0, finishDays: 0 });

export interface Saved {
  stash: Record<string, unknown>;
  /** Goes up by one on every stash save; a save lands only if it still matches (0: no save yet). */
  version: number;
  tallies: Tallies;
  /** The highest level finished (0 to LEVELS): levels open strictly in order. */
  level: number;
  /** The NZ day `levelToday` counts, and the new levels finished that day. */
  levelDay: string | null;
  levelToday: number;
}

/** What the database says about one finished level. */
export interface Finished {
  /** ok: counted. soon: too soon after the last counted one. order: a level not open yet. today: no new levels left. */
  result: 'ok' | 'soon' | 'order' | 'today';
  level: number;
  /** New levels finished today. */
  used: number;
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

export interface OrbitServices {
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
  /** Saves the stash's own save if the version still matches (0: first save). False if it moved on. */
  saveStash(player: string, version: number, stash: Record<string, unknown>): Promise<boolean | 'busy'>;
  /** Counts a finished level, checking order, the day's new levels (`allowed`, null: unlimited) and the gap in one step. */
  finishLevel(player: string, level: number, gapMs: number, allowed: number | null): Promise<Finished | 'busy'>;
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
  visit: VisitReply | null;
  /** The highest level finished. */
  level: number;
  /** New levels still allowed today, null when unlimited. */
  leftToday: number | null;
  /** Today's NZ date. */
  today: string;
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

export interface FinishReply {
  /** False: too soon after the last counted finish (nothing changed). */
  counted: boolean;
  level: number;
  leftToday: number | null;
}

const busy = (): Reply => ({ status: 503, body: { error: 'Spellbound Orbit is busy. Try again in a moment.', code: 'busy' } });
const bad = (why = 'That couldn’t be read.'): Reply => ({ status: 400, body: { error: why, code: 'bad' } });
const ok = (body: unknown): Reply => ({ status: 200, body: body as Record<string, unknown> });
const off = (): Reply => ({ status: 403, body: { error: 'Your teacher has turned Spellbound Orbit off for now.', code: 'off' } });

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

type Nights = Pick<Saved, 'level' | 'levelDay' | 'levelToday'>;
const usedToday = (saved: Nights | null, today: string) => (saved && saved.levelDay === today ? saved.levelToday : 0);

/** New levels allowed today, null when unlimited: enough to have won the first FIRST_NIGHTS, then NEW_LEVELS_A_DAY (doubled on a Double Turns Day). */
export function allowedToday(saved: Nights | null, settings: Settings, today: string): number | null {
  if (settings.unlimited) return null;
  const before = (saved?.level ?? 0) - usedToday(saved, today);
  return Math.max(turnsToday(NEW_LEVELS_A_DAY, settings.double === true), FIRST_NIGHTS - before);
}

/** New levels still allowed today. */
function leftToday(saved: Nights | null, settings: Settings, today: string): number | null {
  const allowed = allowedToday(saved, settings, today);
  return allowed === null ? null : Math.max(0, allowed - usedToday(saved, today));
}

export async function handleOrbit(services: OrbitServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const action = body.type ?? body.action;
  const settings = await services.settings(player);
  if (!settings) return busy();
  const today = nzToday(new Date(services.now()));
  if (!settings.enabled) {
    return action === 'load' ? ok({ enabled: false, stash: null, version: 0, tallies: emptyTallies(), visit: null, level: 0, leftToday: 0, today }) : off();
  }

  if (action === 'load') {
    const [saved, visit] = await Promise.all([services.load(player), services.openVisit(player)]);
    if (saved === 'busy' || visit === 'busy') return busy();
    const reply: LoadReply = {
      enabled: true,
      stash: saved?.stash ?? null,
      version: saved?.version ?? 0,
      tallies: saved?.tallies ?? emptyTallies(),
      visit: hasRoom(visit) ? visitReply(visit) : null,
      level: saved?.level ?? 0,
      leftToday: leftToday(saved, settings, today),
      today,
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
      return { status: 409, body: { error: 'That maths set has finished. Here comes a new one!', code: 'ended' } };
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
      await services.awardPoints(player, points, `orbit:${seed}`);
    }
    if (right || claimed.finished) await services.progressChanged(player);
    const reply: AnswerReply = { correct: right, answer: marked.answer, finished: claimed.finished, points };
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

  if (action === 'finish') {
    const { level } = body;
    if (!Number.isInteger(level) || (level as number) < 1 || (level as number) > LEVELS) return bad();
    const saved = await services.load(player);
    if (saved === 'busy') return busy();
    const allowed = allowedToday(saved, settings, today);
    const done = await services.finishLevel(player, level as number, MIN_FINISH_MS, allowed);
    if (done === 'busy') return busy();
    const left = leftToday({ level: done.level, levelDay: today, levelToday: done.used }, settings, today);
    if (done.result === 'order') {
      return { status: 409, body: { error: 'Finish the night before this one first.', code: 'order', level: done.level, leftToday: left } };
    }
    if (done.result === 'today') {
      return { status: 409, body: { error: 'That’s the new nights for today. A new one opens tomorrow.', code: 'today', level: done.level, leftToday: left } };
    }
    const counted = done.result === 'ok';
    if (counted) await services.progressChanged(player);
    const reply: FinishReply = { counted, level: done.level, leftToday: left };
    return ok(reply);
  }

  return bad('Unknown request.');
}
