/**
 * What the `boostball` server function does with a request from a signed-in pupil (docs/BOOSTBALL-PLAN.md section 3). The Deno
 * function (supabase/functions/boostball/handler.ts) checks the sign-in and the rate first, then calls `handleBoostball` with
 * services backed by the database; the preview calls it with services kept in the browser (memoryServices.ts), so both run
 * exactly the same rules. Built like Falcon Flight (shared/falcon/server.ts), with no replay: a whole match costs too much
 * server time to replay, so the server checks what it can see as it happens (the questions it marked, the time since the start).
 *
 * Actions (`body.type`; `body.action` works too):
 *   load    -> LoadReply     progress (without the kept Garage question), the class's switch, the NZ day, matches left today
 *   start   {kind:'league'} -> StartReply   the pupil's current cup round (refused with code 'done' once all four cups are won)
 *           {kind:'quick', size:1|2|3, level:'easy'|'medium'|'hard'|'pro'} -> StartReply   a level opens when its cup is reached
 *           StartReply: a fresh seed, the team size, the computer players' skill, and SLOTS (24) questions from the pupil's own
 *           focus (way A): slots 0..15 for kickoffs, 16..23 for maths pads. The questions are kept with the match; the browser
 *           gets only what to show. Refused past MATCHES_A_DAY started today (code 'turns') unless Unlimited today.
 *   answer  {seed, slot, value, ms} -> AnswerReply   marks a slot once and records it
 *   finish  {seed, goalsFor, goalsAgainst} -> FinishReply   checks the score is possible (whole numbers, no more than MAX_GOALS, not
 *           sooner than FINISH_TIME_SHARE of the match length after the start, and a kickoff question answered for every goal),
 *           saves the match with the new progress, gives coins and the day's first POINT_MATCHES_A_DAY matches their points
 *   quit    {seed} -> { progress }   closes an open match without a result (it stays counted as a go used)
 *   shop    {ask: itemId} -> { ask: PublicQuestion, item }   a question for that purchase (kept in progress.ask)
 *           {answer: value, ms} -> { correct, answer, bought, item, progress }   right buys (price checked again), wrong clears the ask
 *           {fit: itemId} -> { progress }   no question
 *   guide   -> { progress }   the guided first go is done
 *
 * There is no maths switch: maths is always on. The score and the cup are the browser's play, checked only as far as the server
 * can see; nothing that pays more than a few coins and points comes from it alone (docs/BOOSTBALL-PLAN.md section 3).
 *
 * Exports (keep stable): handleBoostball, BoostballServices, Settings, Saved, unplayed, KeptMatch, FinishedMatch, MatchesToday, Reply,
 * LoadReply, StartReply, AnswerReply, FinishReply, ShopReply, QuitReply, GuideReply, makeMatchQuestions, makeAskQuestion.
 */
import type { LiteracyEnd } from '../literacy/show';
import type { FactAnswer } from '../maths/leitner';
import { endIfWrong, makeRunQuestions, markQuestion, publicQuestion, sameAnswer, type MathsContext, type PublicQuestion } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { TimesTables } from '../maths/skillPacks/timesTables';
import { nzDate } from '../kit/dayArc';
import { turnsToday } from '../unlimited';
import {
  botSkillFor, CUPS, FINISH_TIME_SHARE, KICKOFF_SLOTS, MATCH_SECONDS, MATCHES_A_DAY, MAX_GOALS, POINT_MATCHES_A_DAY, POINTS, QUICK_LEVELS, SLOTS,
} from './config';
import {
  addMatch, buyItem, currentCupRound, emptyProgress, fitItem, nextStep, priceOf, publicProgress, readProgress, resultOf, type MatchResult,
  type Progress, type PublicProgress, type Unlocks,
} from './progress';

export interface Saved {
  progress: Progress;
  /** Goes up by one on every save; a save is kept only if it still matches (0: no save yet). */
  version: number;
}
export const unplayed = (): Saved => ({ progress: emptyProgress(), version: 0 });

async function loadSaved(services: BoostballServices, player: string): Promise<Saved | 'busy'> {
  const saved = await services.load(player);
  return saved === 'busy' ? saved : { ...saved, progress: readProgress(saved.progress) };
}

export interface Settings {
  enabled: boolean;
  /** "Unlimited today" for Boost Ball (turnDay(row, 'boostball')). */
  unlimited?: boolean;
  /** A Century Chest Double Turns Day: twice the matches today (never set on an unlimited day). */
  double?: boolean;
}

/** A match as it's kept: everything needed to mark and check it. */
export interface KeptMatch {
  kind: 'league' | 'quick';
  /** The cup and round (0..2) of a league match; 0 and 0 for a quick one. */
  cup: number;
  round: number;
  /** Cars a side. */
  size: number;
  /** The computer players' skill, 0..1. */
  skill: number;
  /** SLOTS questions: 0..15 kickoffs, 16..23 maths pads. */
  questions: Question[];
  /** Each answer marked so far, by slot. */
  marks: Record<string, boolean>;
  open: boolean;
  /** When it started, ms since 1970 (by the server's clock). */
  startedAt: number;
}

/** A finished match as it's saved (the database's boostball_finish arguments). */
export interface FinishedMatch {
  goalsFor: number;
  goalsAgainst: number;
  result: MatchResult;
  rightCount: number;
  coins: number;
}

export interface MatchesToday {
  started: number;
  finished: number;
}

export interface BoostballServices {
  now(): number;
  random(): number;
  /** Null: couldn't read them (busy). */
  settings(player: string): Promise<Settings | null>;
  load(player: string): Promise<Saved | 'busy'>;
  maths(player: string): Promise<MathsContext | 'busy'>;
  /** Matches this pupil started and finished on this NZ day. */
  matchesToday(player: string, day: string): Promise<MatchesToday | 'busy'>;
  /** Keeps a new match (and closes any other open one). False if the pupil has used this seed before. */
  start(player: string, seed: string, match: Omit<KeptMatch, 'marks' | 'open' | 'startedAt'>, day: string): Promise<boolean | 'busy'>;
  /** One of this pupil's matches by its seed; null if it isn't theirs. */
  match(player: string, seed: string): Promise<KeptMatch | null | 'busy'>;
  /** Marks an answer once. False if that slot was already marked or the match is closed. */
  claim(player: string, seed: string, slot: number, right: boolean): Promise<boolean | 'busy'>;
  /** Closes an open match with its result and saves the progress, together. False if it was closed or the version moved on. */
  finish(player: string, seed: string, version: number, progress: Progress, result: FinishedMatch): Promise<boolean | 'busy'>;
  /** Closes an open match without a result. False if it wasn't open. */
  quit(player: string, seed: string): Promise<boolean | 'busy'>;
  /** Saves progress after a Garage change, a Garage question or the guide. False if the version moved on. */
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
  unlimited: boolean;
  /** A Double Turns Day: twice the matches today. */
  double?: boolean;
  progress: PublicProgress;
  /** The NZ day (YYYY-MM-DD). */
  today: string;
  /** Matches left today (null: Unlimited today). */
  goesLeft: number | null;
  /** Finished matches left today that still earn hub points. */
  pointMatchesLeft: number;
  nextStep: string;
}

export interface StartReply {
  seed: string;
  kind: 'league' | 'quick';
  /** 0 for a quick match. */
  cup: number;
  round: number;
  /** Cars a side. */
  size: number;
  /** The computer players' skill, 0..1. */
  skill: number;
  /** SLOTS questions: 0..15 kickoffs, 16..23 maths pads. */
  questions: PublicQuestion[];
  /** The pupil's very first match: the guided "Try the controls" goes first. */
  firstMatch: boolean;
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
  result: MatchResult;
  goalsFor: number;
  goalsAgainst: number;
  coins: number;
  /** Right answers in the match. */
  right: number;
  unlocks: Unlocks;
  progress: PublicProgress;
}

/** Every `shop` reply has the new progress; an ask has the question, an answer says whether it bought. */
export interface ShopReply {
  progress: PublicProgress;
  item?: string;
  ask?: PublicQuestion;
  correct?: boolean;
  answer?: number;
  bought?: boolean;
  /** A wrong literacy answer: the answer and why. */
  end?: LiteracyEnd;
}

export interface QuitReply {
  progress: PublicProgress;
}
export interface GuideReply {
  progress: PublicProgress;
}

const MAX_ANSWER_MS = 120_000;
const busy = (): Reply => ({ status: 503, body: { error: 'The server is busy. Try again in a moment.', code: 'busy' } });
const bad = (why = 'That couldn’t be read.'): Reply => ({ status: 400, body: { error: why, code: 'bad' } });
const ok = (body: unknown): Reply => ({ status: 200, body: body as Record<string, unknown> });
const again = (): Reply => ({ status: 409, body: { error: 'Try again.', code: 'again' } });

const REFUSALS: Record<string, string> = {
  unknown: 'That isn’t in the Garage.',
  have: 'You have that already.',
  coins: 'Not enough coins yet.',
  'not-owned': 'Buy that first.',
};

/** Questions for a match or a Garage purchase: from the focus pack, never one the server can't mark. */
function packQuestions(context: MathsContext, count: number, random: () => number): Question[] {
  const out = makeRunQuestions(context, count, random);
  while (out.length < count) out.push({ ...(new TimesTables().nextQuestion({ level: 1 }) as Question), id: out.length });
  return out;
}

/** A match's SLOTS questions (focus, review and stretch as the focus pack comes). Every one can be marked. */
export function makeMatchQuestions(context: MathsContext, random: () => number): Question[] {
  return packQuestions(context, SLOTS, random);
}

/** The question asked before a Garage purchase. */
export function makeAskQuestion(context: MathsContext, random: () => number): Question {
  return packQuestions(context, 1, random)[0];
}

const seedText = (random: () => number) => `${Math.floor(random() * 1e9)}${Math.floor(random() * 1e9)}`.padStart(12, '0').slice(0, 18);
const isSeed = (v: unknown): v is string => typeof v === 'string' && /^[0-9]{6,18}$/.test(v);
const isGoals = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= MAX_GOALS;
const answerMs = (ms: unknown) => (typeof ms === 'number' && Number.isFinite(ms) ? Math.max(0, Math.min(MAX_ANSWER_MS, Math.round(ms))) : MAX_ANSWER_MS);

export async function handleBoostball(services: BoostballServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const action = body.type ?? body.action;
  const today = () => nzDate(new Date(services.now()));

  if (action === 'load') {
    const day = today();
    const [settings, saved, matches] = await Promise.all([services.settings(player), loadSaved(services, player), services.matchesToday(player, day)]);
    if (!settings || saved === 'busy' || matches === 'busy') return busy();
    const unlimited = settings.unlimited === true;
    const double = !unlimited && settings.double === true;
    const goesLeft = unlimited ? null : Math.max(0, turnsToday(MATCHES_A_DAY, double) - matches.started);
    const reply: LoadReply = {
      enabled: settings.enabled, unlimited, double, progress: publicProgress(saved.progress), today: day, goesLeft,
      pointMatchesLeft: Math.max(0, POINT_MATCHES_A_DAY - matches.finished), nextStep: nextStep(saved.progress, goesLeft),
    };
    return ok(reply);
  }

  const settings = await services.settings(player);
  if (!settings) return busy();
  if (!settings.enabled) return { status: 403, body: { error: 'Boost Ball isn’t switched on for your class yet.', code: 'off' } };
  const unlimited = settings.unlimited === true;
  const double = !unlimited && settings.double === true;

  if (action === 'guide') {
    const saved = await loadSaved(services, player);
    if (saved === 'busy') return busy();
    const next: Progress = { ...saved.progress, guideDone: true };
    const done = await services.saveProgress(player, saved.version, next);
    if (done === 'busy') return busy();
    if (!done) return again();
    const reply: GuideReply = { progress: publicProgress(next) };
    return ok(reply);
  }

  if (action === 'shop') return shop(services, player, body);

  if (action === 'start') {
    const saved = await loadSaved(services, player);
    if (saved === 'busy') return busy();
    const p = saved.progress;
    let cup = 0;
    let round = 0;
    let size = 1;
    let skill = 0;
    if (body.kind === 'league') {
      const now = currentCupRound(p);
      if (!now) return { status: 409, body: { error: 'You won all four cups! Play a quick match instead.', code: 'done' } };
      cup = now.cup.n;
      round = now.round;
      size = now.cup.size;
      skill = botSkillFor(now.cup, now.round);
    } else if (body.kind === 'quick') {
      const level = QUICK_LEVELS.find((l) => l.id === body.level);
      if (!level || (body.size !== 1 && body.size !== 2 && body.size !== 3)) return bad();
      if (level.opensAtCup > p.cup) return { status: 409, body: { error: `${level.name} opens when you reach the ${CUPS[level.opensAtCup - 1].name}.`, code: 'locked' } };
      size = body.size;
      skill = level.skill;
    } else {
      return bad();
    }
    if (!unlimited) {
      const matches = await services.matchesToday(player, today());
      if (matches === 'busy') return busy();
      if (matches.started >= turnsToday(MATCHES_A_DAY, double)) {
        return { status: 409, body: { error: `That’s your ${turnsToday(MATCHES_A_DAY, double)} matches for today. Come back tomorrow!`, code: 'turns' } };
      }
    }
    const context = await services.maths(player);
    if (context === 'busy') return busy();
    const questions = makeMatchQuestions(context, services.random);
    const seed = seedText(services.random);
    const kind = body.kind;
    const kept = await services.start(player, seed, { kind, cup, round, size, skill, questions }, today());
    if (kept === 'busy') return busy();
    if (!kept) return again();
    const reply: StartReply = {
      seed, kind, cup, round, size, skill, questions: questions.map((q, slot) => publicQuestion(q, slot)), firstMatch: p.matches === 0 && !p.guideDone,
    };
    return ok(reply);
  }

  if (action === 'answer') {
    const { seed, slot, value, ms } = body;
    if (!isSeed(seed) || typeof slot !== 'number' || !Number.isInteger(slot) || typeof value !== 'number' || !Number.isFinite(value)) return bad();
    const match = await services.match(player, seed);
    if (match === 'busy') return busy();
    if (!match) return { status: 404, body: { error: 'That match isn’t yours.', code: 'not-yours' } };
    if (slot < 0 || slot >= match.questions.length) return bad();
    const marked = markQuestion(match.questions[slot]);
    if (!marked) return bad();
    const right = sameAnswer(value, marked.answer);
    const claimed = await services.claim(player, seed, slot, right);
    if (claimed === 'busy') return busy();
    if (!claimed) {
      const second: AnswerReply = { correct: match.marks[String(slot)] ?? false, answer: marked.answer, again: true, ...endIfWrong(match.questions[slot], match.marks[String(slot)] ?? false) };
      return ok(second);
    }
    await services.recordAnswers(player, `${seed}:${slot}`, [{ key: marked.key, correct: right, ms: answerMs(ms), at: services.now(), ...(right ? {} : { given: value }) }]);
    const reply: AnswerReply = { correct: right, answer: marked.answer, ...endIfWrong(match.questions[slot], right) };
    return ok(reply);
  }

  if (action === 'finish') {
    const { seed, goalsFor, goalsAgainst } = body;
    if (!isSeed(seed) || !isGoals(goalsFor) || !isGoals(goalsAgainst)) return bad();
    const [match, saved] = await Promise.all([services.match(player, seed), loadSaved(services, player)]);
    if (match === 'busy' || saved === 'busy') return busy();
    if (!match) return { status: 404, body: { error: 'That match isn’t yours.', code: 'not-yours' } };
    if (!match.open) return { status: 409, body: { error: 'That match is already saved.', code: 'ended' } };
    // The clock stops for questions and goals, so a real match can't be shorter than its length (a little under, for rounding).
    if (services.now() - match.startedAt < MATCH_SECONDS * 1000 * FINISH_TIME_SHARE) {
      return { status: 422, body: { error: 'That match couldn’t be checked.', code: 'too-fast' } };
    }
    // Every kickoff (the start and after each goal) asks a question, so each goal needs a kickoff slot answered.
    const kickoffs = Object.keys(match.marks).filter((k) => Number(k) < KICKOFF_SLOTS).length;
    if (kickoffs < Math.min(KICKOFF_SLOTS, goalsFor + goalsAgainst)) {
      return { status: 422, body: { error: 'That match couldn’t be checked.', code: 'not-done' } };
    }
    const day = today();
    const matches = await services.matchesToday(player, day);
    const right = Object.values(match.marks).filter(Boolean).length;
    const result = resultOf(goalsFor, goalsAgainst);
    const summary = { kind: match.kind, cup: match.cup, round: match.round, goalsFor, goalsAgainst, right } as const;
    // If the save moved on meanwhile (the Garage or the guide in another tab saved first), load it again and redo the sum, so a
    // finished match is never lost to a version clash.
    let current = saved;
    let added = addMatch(current.progress, summary);
    for (let tries = 0; ; tries++) {
      const done = await services.finish(player, seed, current.version, added.progress, { goalsFor, goalsAgainst, result, rightCount: right, coins: added.unlocks.coins });
      if (done === 'busy') return busy();
      if (done) break;
      const [fresh, other] = await Promise.all([loadSaved(services, player), services.match(player, seed)]);
      if (fresh === 'busy' || other === 'busy') return busy();
      if (!other || !other.open || tries >= 2) return { status: 409, body: { error: 'That match is already saved.', code: 'ended' } };
      current = fresh;
      added = addMatch(current.progress, summary);
    }
    const finishedToday = matches === 'busy' ? POINT_MATCHES_A_DAY : matches.finished;
    if (finishedToday < POINT_MATCHES_A_DAY) {
      const points = POINTS.finish + (result === 'win' ? POINTS.win : 0) + (added.unlocks.cupWon ? POINTS.cup : 0);
      await services.awardPoints(player, points, `boostball:${seed}`);
    }
    await services.progressChanged(player);
    const reply: FinishReply = {
      result, goalsFor, goalsAgainst, coins: added.unlocks.coins, right, unlocks: added.unlocks, progress: publicProgress(added.progress),
    };
    return ok(reply);
  }

  if (action === 'quit') {
    if (!isSeed(body.seed)) return bad();
    const closed = await services.quit(player, body.seed);
    if (closed === 'busy') return busy();
    const saved = await loadSaved(services, player);
    if (saved === 'busy') return busy();
    const reply: QuitReply = { progress: publicProgress(saved.progress) };
    return ok(reply);
  }

  return bad();
}

/** The Garage: ask / answer / fit. */
async function shop(services: BoostballServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const saved = await loadSaved(services, player);
  if (saved === 'busy') return busy();
  const p = saved.progress;
  const save = async (next: Progress, extra: Partial<ShopReply> = {}): Promise<Reply> => {
    const done = await services.saveProgress(player, saved.version, next);
    if (done === 'busy') return busy();
    if (!done) return again();
    const reply: ShopReply = { progress: publicProgress(next), ...extra };
    return ok(reply);
  };
  const refuse = (code: string): Reply => ({ status: 409, body: { error: REFUSALS[code] ?? 'That didn’t work.', code } });

  if (typeof body.ask === 'string') {
    const price = priceOf(p, body.ask);
    if (price === null) return refuse(p.owned.includes(body.ask) ? 'have' : 'unknown');
    if (p.coins < price) return refuse('coins');
    const context = await services.maths(player);
    if (context === 'busy') return busy();
    const question = makeAskQuestion(context, services.random);
    return save({ ...p, ask: { item: body.ask, question, at: services.now() } }, { item: body.ask, ask: publicQuestion(question, 0) });
  }

  if (typeof body.answer === 'number') {
    const { answer: value, ms } = body;
    if (!Number.isFinite(value)) return bad();
    const ask = p.ask;
    if (!ask) return { status: 409, body: { error: 'There is no question waiting. Tap what you want to buy again.', code: 'no-ask' } };
    const marked = markQuestion(ask.question);
    if (!marked) return bad();
    const right = sameAnswer(value as number, marked.answer);
    const { ask: _ask, ...rest } = p;
    let next: Progress = rest;
    if (right) {
      const bought = buyItem(rest, ask.item);
      if ('refused' in bought) {
        // The coins were spent in the meantime: the question is used up, nothing is bought.
        const cleared = await services.saveProgress(player, saved.version, rest);
        if (cleared === 'busy') return busy();
        return refuse(bought.refused);
      }
      next = bought;
    }
    // Save first (this clears the ask), so the same question can't be answered twice; then record the answer.
    const reply = await save(next, { correct: right, answer: marked.answer, bought: right, item: ask.item, ...endIfWrong(ask.question, right) });
    if (reply.status !== 200) return reply;
    await services.recordAnswers(player, `${ask.at}:${ask.item}`, [{ key: marked.key, correct: right, ms: answerMs(ms), at: services.now(), ...(right ? {} : { given: value as number }) }]);
    return reply;
  }

  if (typeof body.fit === 'string') {
    const next = fitItem(p, body.fit);
    if ('refused' in next) return refuse(next.refused);
    return save(next);
  }

  return bad();
}
