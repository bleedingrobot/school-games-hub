/**
 * What the `cinderwatch` server function does with a request from a signed-in pupil (docs/CINDERWATCH-PLAN.md "Server"). The
 * Deno function (supabase/functions/cinderwatch/handler.ts) checks the sign-in and the rate first, then calls
 * `handleCinderwatch` with services backed by the database. Built like Falcon Flight (shared/falcon/server.ts).
 *
 * Actions (`body.type`):
 *   load    -> LoadReply      progress, the class switch, the next step, point battles left today
 *   start   {land} -> StartReply   a fresh seed and QUESTIONS_PER_BATTLE questions from the pupil's own focus (way A), kept
 *                              with the battle; the browser gets only what to show. The land must be open.
 *   answer  {seed, slot, value, ms} -> AnswerReply   marks one question once and records it. A right answer is what lets the
 *                              browser build or upgrade a tower.
 *   finish  {seed, won, waves, flames, slain} -> FinishReply   saves the battle once. The 3D battle runs only in the browser, so
 *                              the server checks what it can: a win needs MIN_RIGHT_TO_WIN right answers (no towers, no win),
 *                              the battle can't be shorter than MIN_SECONDS_PER_WAVE a wave, and every number is capped.
 *                              Points for the day's first POINT_BATTLES_A_DAY battles.
 *   guide   -> { progress }   the guided first battle is done (or skipped)
 *
 * Nothing that counts is decided by the browser alone: answers are marked here, and points come from the checked battle.
 */
import type { LiteracyEnd } from '../literacy/show';
import type { FactAnswer, FactStats } from '../maths/leitner';
import type { MathsFocus } from '../maths/focus';
import { endIfWrong, markQuestion, publicQuestion, sameAnswer, type PublicQuestion } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { TimesTables } from '../maths/skillPacks/timesTables';
import { nzDate } from '../kit/dayArc';
import { makeSpacePack, pickSpaceQuestion, type MathsQuestionSettings } from '../space/mathsQuestion';
import {
  MAX_FLAMES, MAX_SLAIN, MIN_RIGHT_TO_WIN, MIN_SECONDS_PER_WAVE, POINT_BATTLES_A_DAY, POINTS, QUESTIONS_PER_BATTLE, WAVES_PER_BATTLE, landByN,
} from './config';
import { addBattle, emptyProgress, landOpen, nextStep, readProgress, type Progress } from './progress';

export interface Saved {
  progress: Progress;
  /** Goes up by one on every save; a save is kept only if it still matches (0: no save yet). */
  version: number;
}
export const unplayed = (): Saved => ({ progress: emptyProgress(), version: 0 });

export interface Settings {
  enabled: boolean;
  /** "Unlimited today" for Cinderwatch (isUnlimitedFor(unlimited_days, 'cinderwatch')): the next land opens straight away. */
  unlimited?: boolean;
  /** A Century Chest Double Turns Day: two new lands may open today (never set on an unlimited day). */
  double?: boolean;
}

const turns = (s: Settings) => {
  const unlimited = s.unlimited === true;
  return { unlimited, double: !unlimited && s.double === true };
};

export interface MathsContext {
  facts: FactStats[];
  focus: MathsFocus | null;
  settings: MathsQuestionSettings;
}

/** A battle as it's kept: everything needed to mark its questions and check its finish. */
export interface KeptBattle {
  land: number;
  questions: Question[];
  /** Each answer marked so far, by slot. */
  marks: Record<string, boolean>;
  open: boolean;
  /** When it started, ms since 1970 (by the server's clock). */
  startedAt: number;
}

/** A finished battle as it's saved (the database's cinderwatch_finish arguments). */
export interface FinishedBattle {
  won: boolean;
  waves: number;
  flames: number;
  slain: number;
  right: number;
  wrong: number;
  points: number;
}

export interface CinderwatchServices {
  now(): number;
  random(): number;
  /** Null: couldn't read them (busy). */
  settings(player: string): Promise<Settings | null>;
  load(player: string): Promise<Saved | 'busy'>;
  maths(player: string): Promise<MathsContext | 'busy'>;
  /** Battles this pupil finished on this NZ day. */
  finishedToday(player: string, day: string): Promise<number | 'busy'>;
  /** Keeps a new battle (and closes any other open one). False if the pupil has used this seed before. */
  start(player: string, seed: string, battle: { land: number; questions: Question[] }): Promise<boolean | 'busy'>;
  /** One of this pupil's battles by its seed; null if it isn't theirs. */
  battle(player: string, seed: string): Promise<KeptBattle | null | 'busy'>;
  /** Marks an answer once. False if that slot was already marked or the battle is closed. */
  claim(player: string, seed: string, slot: number, right: boolean): Promise<boolean | 'busy'>;
  /** Closes an open battle with its result and saves the progress, together. False if it was closed or the version moved on. */
  finish(player: string, seed: string, version: number, progress: Progress, result: FinishedBattle): Promise<boolean | 'busy'>;
  /** Saves progress (the guide). False if the version moved on. */
  saveProgress(player: string, version: number, progress: Progress): Promise<boolean | 'busy'>;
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

export interface LoadReply {
  enabled: boolean;
  progress: Progress;
  today: string;
  /** The teacher's Unlimited today, and a Double Turns Day (two new lands today). */
  unlimited: boolean;
  double: boolean;
  nextStep: string;
  /** Battles finished today that still earn points. */
  pointBattlesLeft: number;
}

export interface StartReply {
  seed: string;
  land: number;
  /** One per build or upgrade, used in order (slot = the order asked). */
  questions: PublicQuestion[];
  /** The pupil's very first battle: the guide walks them through it. */
  firstBattle: boolean;
}

export interface AnswerReply {
  correct: boolean;
  answer: number;
  /** Sent again: the first mark stands. */
  again?: boolean;
  /** A wrong literacy answer: the answer and why. */
  end?: LiteracyEnd;
}

export interface FinishReply {
  won: boolean;
  waves: number;
  flames: number;
  slain: number;
  right: number;
  points: number;
  firstWin: boolean;
  /** The next land after a first win, if any. */
  opened: number | null;
  /** That next land is open now (Unlimited today or a Double Turns Day), not tomorrow. */
  nextOpen: boolean;
  progress: Progress;
  nextStep: string;
}

const MAX_ANSWER_MS = 120_000;
const busy = (): Reply => ({ status: 503, body: { error: 'The server is busy. Try again in a moment.', code: 'busy' } });
const bad = (why = 'That couldn’t be read.'): Reply => ({ status: 400, body: { error: why, code: 'bad' } });
const ok = (body: unknown): Reply => ({ status: 200, body: body as Record<string, unknown> });
const again = (): Reply => ({ status: 409, body: { error: 'Try again.', code: 'again' } });
const notYours = (): Reply => ({ status: 404, body: { error: 'That battle isn’t yours.', code: 'not-yours' } });

/** The battle's questions from the focus pack (60% focus, 30% review, 10% stretch), never one the server can't mark. */
export function makeBattleQuestions(context: MathsContext, count: number, random: () => number): Question[] {
  const pack = makeSpacePack(context.facts, context.focus, context.settings, random);
  const out: Question[] = [];
  let last = '';
  for (let tries = 0; out.length < count && tries < count * 10; tries++) {
    const q = pickSpaceQuestion(pack, context.settings);
    if (!q || !markQuestion(q)) continue;
    // Never the same fact twice in a row (a wrong answer's fact can come back later).
    if (q.factKey === last && tries < count * 6) continue;
    last = q.factKey;
    out.push({ ...q, id: out.length });
  }
  while (out.length < count) out.push({ ...(new TimesTables().nextQuestion({ level: 1 }) as Question), id: out.length });
  return out;
}

const seedText = (random: () => number) => `${Math.floor(random() * 1e9)}${Math.floor(random() * 1e9)}`.padStart(12, '0').slice(0, 18);
const isSeed = (v: unknown): v is string => typeof v === 'string' && /^[0-9]{6,18}$/.test(v);
const isWhole = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

async function loadSaved(services: CinderwatchServices, player: string): Promise<Saved | 'busy'> {
  const saved = await services.load(player);
  return saved === 'busy' ? saved : { ...saved, progress: readProgress(saved.progress) };
}

export async function handleCinderwatch(services: CinderwatchServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const action = body.type ?? body.action;
  const today = () => nzDate(new Date(services.now()));

  if (action === 'load') {
    const day = today();
    const [settings, saved, finished] = await Promise.all([services.settings(player), loadSaved(services, player), services.finishedToday(player, day)]);
    if (!settings || saved === 'busy' || finished === 'busy') return busy();
    const { unlimited, double } = turns(settings);
    const reply: LoadReply = {
      enabled: settings.enabled, progress: saved.progress, today: day, unlimited, double,
      nextStep: nextStep(saved.progress, day, unlimited, double),
      pointBattlesLeft: Math.max(0, POINT_BATTLES_A_DAY - finished),
    };
    return ok(reply);
  }

  const settings = await services.settings(player);
  if (!settings) return busy();
  if (!settings.enabled) return { status: 403, body: { error: 'Cinderwatch isn’t switched on for your class yet.', code: 'off' } };

  if (action === 'guide') {
    const saved = await loadSaved(services, player);
    if (saved === 'busy') return busy();
    const next: Progress = { ...saved.progress, guideDone: true };
    const done = await services.saveProgress(player, saved.version, next);
    if (done === 'busy') return busy();
    if (!done) return again();
    return ok({ progress: next });
  }

  if (action === 'start') {
    const land = landByN(body.land);
    if (!land) return bad();
    const saved = await loadSaved(services, player);
    if (saved === 'busy') return busy();
    if (!landOpen(saved.progress, land.n, today(), turns(settings).unlimited, turns(settings).double)) {
      return { status: 409, body: { error: 'That land opens the day after you win the land before it.', code: 'locked' } };
    }
    const context = await services.maths(player);
    if (context === 'busy') return busy();
    const questions = makeBattleQuestions(context, QUESTIONS_PER_BATTLE, services.random);
    const seed = seedText(services.random);
    const kept = await services.start(player, seed, { land: land.n, questions });
    if (kept === 'busy') return busy();
    if (!kept) return again();
    const reply: StartReply = {
      seed, land: land.n, questions: questions.map((q, slot) => publicQuestion(q, slot)), firstBattle: saved.progress.battles === 0 && !saved.progress.guideDone,
    };
    return ok(reply);
  }

  if (action === 'answer') {
    const { seed, slot, value, ms } = body;
    if (!isSeed(seed) || !isWhole(slot, 0, QUESTIONS_PER_BATTLE - 1) || typeof value !== 'number' || !Number.isFinite(value)) return bad();
    const battle = await services.battle(player, seed);
    if (battle === 'busy') return busy();
    if (!battle) return notYours();
    const q = battle.questions[slot];
    const marked = q ? markQuestion(q) : null;
    if (!marked) return bad();
    const right = sameAnswer(value, marked.answer);
    const claimed = await services.claim(player, seed, slot, right);
    if (claimed === 'busy') return busy();
    if (!claimed) {
      const second: AnswerReply = { correct: battle.marks[String(slot)] ?? false, answer: marked.answer, again: true, ...endIfWrong(battle.questions[slot], battle.marks[String(slot)] ?? false) };
      return ok(second);
    }
    const time = typeof ms === 'number' && Number.isFinite(ms) ? Math.max(0, Math.min(MAX_ANSWER_MS, Math.round(ms))) : MAX_ANSWER_MS;
    await services.recordAnswers(player, `${seed}:${slot}`, [{ key: marked.key, correct: right, ms: time, at: services.now(), ...(right ? {} : { given: value }) }]);
    const reply: AnswerReply = { correct: right, answer: marked.answer, ...endIfWrong(battle.questions[slot], right) };
    return ok(reply);
  }

  if (action === 'finish') {
    const { seed, won, waves, flames, slain } = body;
    if (!isSeed(seed) || typeof won !== 'boolean' || !isWhole(waves, 0, WAVES_PER_BATTLE) || !isWhole(flames, 0, MAX_FLAMES) || !isWhole(slain, 0, 100_000)) return bad();
    if (won !== (waves === WAVES_PER_BATTLE) || (won && flames < 1)) return bad();
    const [battle, saved] = await Promise.all([services.battle(player, seed), loadSaved(services, player)]);
    if (battle === 'busy' || saved === 'busy') return busy();
    if (!battle) return notYours();
    if (!battle.open) return { status: 409, body: { error: 'That battle is already saved.', code: 'ended' } };
    const marks = Object.values(battle.marks);
    const right = marks.filter(Boolean).length;
    const wrong = marks.length - right;
    if (won && right < MIN_RIGHT_TO_WIN) return { status: 422, body: { error: 'That battle couldn’t be checked.', code: 'not-done' } };
    if (services.now() - battle.startedAt < waves * MIN_SECONDS_PER_WAVE * 1000) {
      return { status: 422, body: { error: 'That battle couldn’t be checked.', code: 'too-fast' } };
    }
    const day = today();
    const finished = await services.finishedToday(player, day);
    const earns = finished !== 'busy' && finished < POINT_BATTLES_A_DAY;
    const summary = { land: battle.land, won, waves, flames: won ? flames : 0, slain: Math.min(MAX_SLAIN, slain), builds: right };
    let current = saved;
    let added = addBattle(current.progress, summary, day);
    const pointsFor = (firstWin: boolean) => (earns ? waves * POINTS.wave + (won ? POINTS.win : 0) + (firstWin ? POINTS.firstWin : 0) : 0);
    // If the save moved on meanwhile (the guide in another tab saved first), load it again and redo the sum.
    for (let tries = 0; ; tries++) {
      const done = await services.finish(player, seed, current.version, added.progress, { ...summary, right, wrong, points: pointsFor(added.firstWin) });
      if (done === 'busy') return busy();
      if (done) break;
      const [fresh, other] = await Promise.all([loadSaved(services, player), services.battle(player, seed)]);
      if (fresh === 'busy' || other === 'busy') return busy();
      if (!other || !other.open || tries >= 2) return { status: 409, body: { error: 'That battle is already saved.', code: 'ended' } };
      current = fresh;
      added = addBattle(current.progress, summary, day);
    }
    const points = pointsFor(added.firstWin);
    if (points > 0) await services.awardPoints(player, points, `cinderwatch:${seed}`);
    await services.progressChanged(player);
    const reply: FinishReply = {
      won, waves, flames: summary.flames, slain: summary.slain, right, points, firstWin: added.firstWin, opened: added.opened,
      progress: added.progress, nextStep: nextStep(added.progress, day, turns(settings).unlimited, turns(settings).double),
      nextOpen: added.opened !== null && landOpen(added.progress, added.opened, day, turns(settings).unlimited, turns(settings).double),
    };
    return ok(reply);
  }

  return bad();
}
