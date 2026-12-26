/**
 * What the `brawl` server function does with a request from a signed-in pupil (docs/plans/brawl/CONTRACT.md "Server"). The Deno
 * function (supabase/functions/brawl/handler.ts) checks the sign-in and the rate first, then calls `handleBrawl` with services
 * backed by the database; the preview calls it with services kept in the browser (memoryServices.ts), so both run exactly the
 * same rules. Built like Falcon Flight (shared/falcon/server.ts).
 *
 * Actions (`body.type`; `body.action` works too):
 *   load    -> LoadReply     progress (without the kept Garage question), the class's switches, the NZ day, what opens tomorrow
 *   start   {rival, gentle, champion?} -> StartReply   (rival "1".."12" or 1..12) a fresh seed, the loadout from the saved gear (kept with the
 *           fight), and SUPER_SLOTS questions from the pupil's own focus (way A), one per Super ask in order. The questions are
 *           kept with the fight; the browser gets only what to show. `gentle` is also forced by a class "gentle for all".
 *           `champion: true` is a Champion rematch (docs/plans/brawl-champion/PLAN.md): only once Mega Bolt is beaten, one new
 *           one a day (champOpen). It is kept in the run's loadout JSON (`loadout.champion`), so the database needs no change.
 *   answer  {seed, slot, value, ms} -> AnswerReply   marks a Super slot once and records it (slot = the Super ask's index)
 *   finish  {seed, inputs} -> FinishReply   replays the inputs with the kept Super marks (an unanswered slot counts wrong; maths
 *           off: every Super right), no faster than real time allows, saves the fight with the new progress (bolts capped for
 *           rematches), gives points for the day's first point fights (wins only; a lost fight is saved as a go with no points)
 *   shop    {ask: partId} -> { ask: PublicQuestion, item }   a question for that purchase (kept in progress.ask). With maths
 *                            off it buys straight away: { bought: true, item, progress }.
 *           {answer: value, ms} -> { correct, answer, bought, item, progress }   right buys the asked part (price checked
 *                            again), wrong clears the ask. Records the answer (once = `${ask.at}:${item}`).
 *           {sell: partId} | {fit: { paint?, top? }} -> { progress }   no question
 *   guide   -> { progress }   the guided first fight is done (progress.guideDone = true)
 *
 * Nothing that counts comes from the browser: not the bolts, medal, rounds or Supers; only the inputs, which the server replays.
 *
 * Exports (keep stable): handleBrawl, BrawlServices, Settings, MathsContext, Saved, unplayed, KeptRun, FinishedRun, RunsToday,
 * Reply, LoadReply, StartReply, AnswerReply, FinishReply, ShopReply, GuideReply, makeRunQuestions, makeAskQuestion.
 */
import type { LiteracyEnd } from '../literacy/show';
import type { FactAnswer, FactStats } from '../maths/leitner';
import type { MathsFocus } from '../maths/focus';
import { endIfWrong, markQuestion, publicQuestion, sameAnswer, type PublicQuestion } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { TimesTables } from '../maths/skillPacks/timesTables';
import { nzDate } from '../kit/dayArc';
import { makeSpacePack, pickSpaceQuestion, type MathsQuestionSettings } from '../space/mathsQuestion';
import { turnsToday } from '../unlimited';
import {
  addFight, boltsLeftToday, buyItem, champOpen, champOpensTomorrow, championOpen, emptyProgress, fitItem, nextStep, opensTomorrow, publicProgress, readProgress,
  rivalOpen, RIVAL_IDS, sellItem, type Progress, type Unlocks,
} from './collection';
import { POINT_RUNS_A_DAY, POINTS, RUNS_A_DAY, STEPS_PER_SECOND } from './config';
import { decodeInputs, fightSeed, medalFor, replayFight, type Medal } from './engine';
import { fixGear, loadoutFrom, partById, priceOf, type Loadout } from './garage';
import { SUPER_SLOTS, superRightFrom } from './maths';
import { rivalById, rivalByN, type RivalDef } from './rivals';

export interface Saved {
  progress: Progress;
  /** Goes up by one on every save; a save is kept only if it still matches (0: no save yet). */
  version: number;
}
export const unplayed = (): Saved => ({ progress: emptyProgress(), version: 0 });

/** The pupil's save with every field the game now has. */
async function loadSaved(services: BrawlServices, player: string): Promise<Saved | 'busy'> {
  const saved = await services.load(player);
  return saved === 'busy' ? saved : { ...saved, progress: readProgress(saved.progress) };
}

export interface Settings {
  enabled: boolean;
  /** The teacher's maths switch (`brawl_maths` through parseMathsSwitch): anything but 'off' is true. */
  maths: boolean;
  /** The teacher's "gentle for all" for this class (`brawl_gentle`): every fight is Gentle. */
  gentle?: boolean;
  /** "Unlimited today" for Bolt Brawlers (isUnlimitedFor(unlimited_days, 'brawl')): the next rival opens straight away. */
  unlimited?: boolean;
  /** A Century Chest Double Turns Day (turnDay(row, 'brawl')): two new rivals and twice the goes today (never on an unlimited day). */
  double?: boolean;
}

export interface MathsContext {
  facts: FactStats[];
  focus: MathsFocus | null;
  settings: MathsQuestionSettings;
}

/** A fight as it's kept: everything needed to mark and replay it. */
export interface KeptRun {
  /** Rival id, "1" to "12". */
  rival: string;
  gentle: boolean;
  maths: boolean;
  firstFight: boolean;
  /** The loadout from the saved gear when the fight started (fixed for the fight); `champion` marks a Champion rematch. */
  loadout: Loadout & { champion?: boolean };
  /** SUPER_SLOTS questions, one per Super ask in order (empty with maths off). */
  questions: Question[];
  /** Each Super answer marked so far, by slot. */
  marks: Record<string, boolean>;
  open: boolean;
  /** When it started, ms since 1970 (by the server's clock). */
  startedAt: number;
}

/** A finished fight as it's saved (the database's brawl_finish arguments). */
export interface FinishedRun {
  inputs: string;
  outcome: 'won' | 'lost';
  medal: Medal | null;
  roundsWon: number;
  roundsLost: number;
  hits: number;
  /** Bolts earned, and how many were banked (rematches are capped a day). */
  bolts: number;
  boltsBanked: number;
  supersRight: number;
  /** Power left at the end (% of max). */
  hpLeft: number;
}

export interface RunsToday {
  started: number;
  finished: number;
  wins: number;
}

export interface BrawlServices {
  now(): number;
  random(): number;
  /** Null: couldn't read them (busy). */
  settings(player: string): Promise<Settings | null>;
  load(player: string): Promise<Saved | 'busy'>;
  maths(player: string): Promise<MathsContext | 'busy'>;
  /** Fights this pupil started and finished on this NZ day. */
  runsToday(player: string, day: string): Promise<RunsToday | 'busy'>;
  /** Keeps a new fight (and closes any other open one). False if the pupil has used this seed before. */
  start(player: string, seed: string, run: Omit<KeptRun, 'marks' | 'open' | 'startedAt'>): Promise<boolean | 'busy'>;
  /** One of this pupil's fights by its seed; null if it isn't theirs. */
  run(player: string, seed: string): Promise<KeptRun | null | 'busy'>;
  /** Marks a Super answer once. False if that slot was already marked or the fight is closed. */
  claim(player: string, seed: string, slot: number, right: boolean): Promise<boolean | 'busy'>;
  /** Closes an open fight with its result and saves the progress, together. False if it was closed or the version moved on. */
  finish(player: string, seed: string, version: number, progress: Progress, result: FinishedRun): Promise<boolean | 'busy'>;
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
  maths: boolean;
  /** The class's "gentle for all" is on: every fight is Gentle. */
  gentle: boolean;
  unlimited: boolean;
  /** A Double Turns Day: two new rivals and twice the goes today. */
  double?: boolean;
  progress: Omit<Progress, 'ask'>;
  /** The NZ day (YYYY-MM-DD). */
  today: string;
  opensTomorrow: boolean;
  nextStep: string;
  /** Champion mode: open (Mega Bolt beaten), which Champion rematches are open now (rival ids), and whether one opens tomorrow. */
  champion: { open: boolean; rivals: string[]; opensTomorrow: boolean };
  /** Fights left today that still earn hub points, goes left today (null: Unlimited today) and bolts rematches can still bank today. */
  pointRunsLeft: number;
  goesLeft: number | null;
  boltsLeftToday: number;
}

export interface StartReply {
  seed: string;
  rival: string;
  /** A Champion rematch. */
  champion: boolean;
  gentle: boolean;
  maths: boolean;
  loadout: Loadout;
  /** SUPER_SLOTS questions, in the order the Supers are asked (slot = the `super-ask` event's index). Empty with maths off. */
  supers: PublicQuestion[];
  /** The pupil's very first fight: their power never drops below 20. */
  firstFight: boolean;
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
  valid: true;
  outcome: 'won' | 'lost';
  medal: Medal | null;
  bolts: number;
  boltsBanked: number;
  roundsWon: number;
  roundsLost: number;
  hitsLanded: number;
  bestCombo: number;
  supersLanded: number;
  /** Each Super asked: was its answer right. */
  supers: boolean[];
  unlocks: Unlocks;
  progress: Omit<Progress, 'ask'>;
}

/** Every `shop` reply has the new progress; an ask has the question, an answer says whether it bought. */
export interface ShopReply {
  progress: Omit<Progress, 'ask'>;
  item?: string;
  ask?: PublicQuestion;
  correct?: boolean;
  answer?: number;
  bought?: boolean;
  /** A wrong literacy answer: the answer and why. */
  end?: LiteracyEnd;
}

export interface GuideReply {
  progress: Omit<Progress, 'ask'>;
}

const MAX_ANSWER_MS = 120_000;
const busy = (): Reply => ({ status: 503, body: { error: 'The server is busy. Try again in a moment.', code: 'busy' } });
const bad = (why = 'That couldn’t be read.'): Reply => ({ status: 400, body: { error: why, code: 'bad' } });
const ok = (body: unknown): Reply => ({ status: 200, body: body as Record<string, unknown> });
const again = (): Reply => ({ status: 409, body: { error: 'Try again.', code: 'again' } });

const REFUSALS: Record<string, string> = {
  unknown: 'That isn’t in the Garage.',
  maxed: 'You have the best of that already.',
  bolts: 'Not enough bolts yet.',
  nothing: 'There is nothing of that to sell.',
  'not-owned': 'Buy that first.',
};

/** A question for a Super or a Garage purchase: from the focus pack, never one the server can't mark. */
function packQuestions(context: MathsContext, count: number, random: () => number): Question[] {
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

/** A fight's questions by Super slot (60% focus, 30% review, 10% stretch, as the focus pack comes). Every one can be marked. */
export function makeRunQuestions(context: MathsContext, random: () => number): Question[] {
  return packQuestions(context, SUPER_SLOTS, random);
}

/** The question asked before a Garage purchase. */
export function makeAskQuestion(context: MathsContext, random: () => number): Question {
  return packQuestions(context, 1, random)[0];
}

const seedText = (random: () => number) => `${Math.floor(random() * 1e9)}${Math.floor(random() * 1e9)}`.padStart(12, '0').slice(0, 18);
const isSeed = (v: unknown): v is string => typeof v === 'string' && /^[0-9]{6,18}$/.test(v);

function rivalFrom(v: unknown): RivalDef | undefined {
  if (typeof v === 'string') return rivalById(v);
  if (typeof v === 'number' && Number.isInteger(v)) return rivalByN(v);
  return undefined;
}

export async function handleBrawl(services: BrawlServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const action = body.type ?? body.action;
  const today = () => nzDate(new Date(services.now()));

  if (action === 'load') {
    const day = today();
    const [settings, saved, runs] = await Promise.all([services.settings(player), loadSaved(services, player), services.runsToday(player, day)]);
    if (!settings || saved === 'busy' || runs === 'busy') return busy();
    const unlimited = settings.unlimited === true;
    const double = !unlimited && settings.double === true;
    const reply: LoadReply = {
      enabled: settings.enabled, maths: settings.maths, gentle: settings.gentle === true, unlimited, double, progress: publicProgress(saved.progress), today: day,
      opensTomorrow: opensTomorrow(saved.progress, day, unlimited, double), nextStep: nextStep(saved.progress, day, unlimited, double),
      pointRunsLeft: Math.max(0, POINT_RUNS_A_DAY - runs.finished), boltsLeftToday: boltsLeftToday(saved.progress, day),
      goesLeft: unlimited ? null : Math.max(0, turnsToday(RUNS_A_DAY, double) - runs.started),
      champion: {
        open: championOpen(saved.progress), rivals: RIVAL_IDS.filter((_id, i) => champOpen(saved.progress, i + 1, day, unlimited, double)),
        opensTomorrow: champOpensTomorrow(saved.progress, day, unlimited, double),
      },
    };
    return ok(reply);
  }

  const settings = await services.settings(player);
  if (!settings) return busy();
  if (!settings.enabled) return { status: 403, body: { error: 'Bolt Brawlers isn’t switched on for your class yet.', code: 'off' } };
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

  if (action === 'shop') return shop(services, player, body, settings);

  if (action === 'start') {
    const def = rivalFrom(body.rival);
    if (!def) return bad();
    const gentle = body.gentle === true || settings.gentle === true;
    const champion = body.champion === true;
    const saved = await loadSaved(services, player);
    if (saved === 'busy') return busy();
    if (champion && !champOpen(saved.progress, def.n, today(), unlimited, double)) {
      const why = championOpen(saved.progress) ? 'That Champion rematch isn’t open yet. One opens each day.' : 'Beat Mega Bolt to open Champion mode.';
      return { status: 409, body: { error: why, code: 'locked' } };
    }
    if (!champion && !rivalOpen(saved.progress, def.n, today(), unlimited, double)) {
      return { status: 409, body: { error: 'That rival isn’t open yet. One new rival opens each day.', code: 'locked' } };
    }
    if (!unlimited) {
      const runs = await services.runsToday(player, today());
      if (runs === 'busy') return busy();
      if (runs.started >= turnsToday(RUNS_A_DAY, double)) {
        return { status: 409, body: { error: `That’s your ${turnsToday(RUNS_A_DAY, double)} goes for today. Come back tomorrow!`, code: 'turns' } };
      }
    }
    const seed = seedText(services.random);
    let questions: Question[] = [];
    if (settings.maths) {
      const context = await services.maths(player);
      if (context === 'busy') return busy();
      questions = makeRunQuestions(context, services.random);
    }
    const loadout = loadoutFrom(saved.progress.gear);
    const firstFight = saved.progress.fights === 0 && !saved.progress.guideDone;
    const kept = await services.start(player, seed, {
      rival: def.id, gentle, maths: settings.maths, firstFight, loadout: champion ? { ...loadout, champion: true } : loadout, questions,
    });
    if (kept === 'busy') return busy();
    if (!kept) return again();
    const reply: StartReply = { seed, rival: def.id, champion, gentle, maths: settings.maths, loadout, supers: questions.map((q, slot) => publicQuestion(q, slot)), firstFight };
    return ok(reply);
  }

  if (action === 'answer') {
    const { seed, slot, value, ms } = body;
    if (!isSeed(seed) || !Number.isInteger(slot) || typeof value !== 'number' || !Number.isFinite(value)) return bad();
    const run = await services.run(player, seed);
    if (run === 'busy') return busy();
    if (!run) return { status: 404, body: { error: 'That fight isn’t yours.', code: 'not-yours' } };
    if (!run.maths) return bad();
    const n = slot as number;
    if (n < 0 || n >= run.questions.length) return bad();
    const marked = markQuestion(run.questions[n]);
    if (!marked) return bad();
    const right = sameAnswer(value, marked.answer);
    const claimed = await services.claim(player, seed, n, right);
    if (claimed === 'busy') return busy();
    if (!claimed) {
      const second: AnswerReply = { correct: run.marks[String(n)] ?? false, answer: marked.answer, again: true, ...endIfWrong(run.questions[n], run.marks[String(n)] ?? false) };
      return ok(second);
    }
    const time = typeof ms === 'number' && Number.isFinite(ms) ? Math.max(0, Math.min(MAX_ANSWER_MS, Math.round(ms))) : MAX_ANSWER_MS;
    await services.recordAnswers(player, `${seed}:${n}`, [{ key: marked.key, correct: right, ms: time, at: services.now(), ...(right ? {} : { given: value }) }]);
    const reply: AnswerReply = { correct: right, answer: marked.answer, ...endIfWrong(run.questions[n], right) };
    return ok(reply);
  }

  if (action === 'finish') {
    const { seed } = body;
    if (!isSeed(seed) || typeof body.inputs !== 'string') return bad();
    const masks = decodeInputs(body.inputs);
    if (!masks) return bad();
    const [run, saved] = await Promise.all([services.run(player, seed), loadSaved(services, player)]);
    if (run === 'busy' || saved === 'busy') return busy();
    if (!run) return { status: 404, body: { error: 'That fight isn’t yours.', code: 'not-yours' } };
    if (!run.open) return { status: 409, body: { error: 'That fight is already saved.', code: 'ended' } };
    const def = rivalById(run.rival);
    if (!def) return bad();
    const { champion: champValue, ...loadout } = run.loadout ?? ({} as KeptRun['loadout']);
    const champion = champValue === true;
    const replay = replayFight(def.n, loadout, masks, superRightFrom(run.marks, run.maths), {
      gentle: run.gentle, champion, maths: run.maths, firstFight: run.firstFight, seed: fightSeed(seed),
    });
    if (!replay.valid) return { status: 422, body: { error: 'That fight couldn’t be checked.', code: 'not-done' } };
    const s = replay.state;
    // Questions pause the fight, so real time can't be shorter than the steps: a made-up fight can't be quicker than playing.
    if (services.now() - run.startedAt < (s.step / STEPS_PER_SECOND) * 1000 * 0.95) {
      return { status: 422, body: { error: 'That fight couldn’t be checked.', code: 'too-fast' } };
    }
    const day = today();
    const runs = await services.runsToday(player, day);
    const outcome = s.outcome === 'won' ? 'won' : 'lost';
    const medal = medalFor(s);
    const summary = {
      rival: def.id, gentle: run.gentle, maths: run.maths, outcome, medal, hpLeftPct: s.hpLeftPct, bolts: s.boltsGot, hits: s.hitsLanded,
      bestCombo: s.bestCombo, supersLanded: s.supersLanded, flawlessRounds: s.flawlessRounds, champion,
    } as const;
    // Finishing any fight ends the guided first fight. If the save moved on meanwhile (the Garage or the guide in another tab
    // saved first), load it again and redo the sum, so a finished fight is never lost to a version clash.
    let current = saved;
    let added = addFight({ ...current.progress, guideDone: true }, summary, day, unlimited, double);
    for (let tries = 0; ; tries++) {
      const done = await services.finish(player, seed, current.version, added.progress, {
        inputs: body.inputs, outcome, medal, roundsWon: s.roundsWon, roundsLost: s.roundsLost, hits: s.hitsLanded, bolts: s.boltsGot,
        boltsBanked: added.unlocks.boltsBanked, supersRight: s.supers.filter(Boolean).length, hpLeft: s.hpLeftPct,
      });
      if (done === 'busy') return busy();
      if (done) break;
      const [fresh, other] = await Promise.all([loadSaved(services, player), services.run(player, seed)]);
      if (fresh === 'busy' || other === 'busy') return busy();
      if (!other || !other.open || tries >= 2) return { status: 409, body: { error: 'That fight is already saved.', code: 'ended' } };
      current = fresh;
      added = addFight({ ...current.progress, guideDone: true }, summary, day, unlimited, double);
    }
    const finishedToday = runs === 'busy' ? POINT_RUNS_A_DAY : runs.finished;
    if (outcome === 'won' && finishedToday < POINT_RUNS_A_DAY) {
      const points = POINTS.finish + (added.unlocks.firstWin || added.unlocks.champFirstWin ? POINTS.firstWin : 0) + (added.unlocks.newGold ? POINTS.newGold : 0);
      await services.awardPoints(player, points, `brawl:${seed}`);
    }
    await services.progressChanged(player);
    const reply: FinishReply = {
      valid: true, outcome, medal, bolts: s.boltsGot, boltsBanked: added.unlocks.boltsBanked, roundsWon: s.roundsWon, roundsLost: s.roundsLost,
      hitsLanded: s.hitsLanded, bestCombo: s.bestCombo, supersLanded: s.supersLanded, supers: [...s.supers], unlocks: added.unlocks,
      progress: publicProgress(added.progress),
    };
    return ok(reply);
  }

  return bad();
}

/** The Garage: ask / answer / sell / fit. */
async function shop(services: BrawlServices, player: string, body: Record<string, unknown>, settings: Settings): Promise<Reply> {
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
    const part = partById(body.ask);
    if (!part) return refuse('unknown');
    const price = priceOf(fixGear(p.gear), part.id);
    if (price === null) return refuse('maxed');
    if (p.bolts < price) return refuse('bolts');
    if (!settings.maths) {
      const next = buyItem(p, part.id);
      if ('refused' in next) return refuse(next.refused);
      const { ask: _ask, ...clean } = next;
      return save(clean, { item: part.id, bought: true });
    }
    const context = await services.maths(player);
    if (context === 'busy') return busy();
    const question = makeAskQuestion(context, services.random);
    return save({ ...p, ask: { item: part.id, question, at: services.now() } }, { item: part.id, ask: publicQuestion(question, 0) });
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
        // The bolts were spent in the meantime: the question is used up, nothing is bought.
        const cleared = await services.saveProgress(player, saved.version, rest);
        if (cleared === 'busy') return busy();
        return refuse(bought.refused);
      }
      next = bought;
    }
    // Save first (this clears the ask), so the same question can't be answered twice; then record the answer.
    const reply = await save(next, { correct: right, answer: marked.answer, bought: right, item: ask.item, ...endIfWrong(ask.question, right) });
    if (reply.status !== 200) return reply;
    const time = typeof ms === 'number' && Number.isFinite(ms) ? Math.max(0, Math.min(MAX_ANSWER_MS, Math.round(ms))) : MAX_ANSWER_MS;
    await services.recordAnswers(player, `${ask.at}:${ask.item}`, [{ key: marked.key, correct: right, ms: time, at: services.now(), ...(right ? {} : { given: value as number }) }]);
    return reply;
  }

  if (typeof body.sell === 'string') {
    const next = sellItem(p, body.sell);
    if ('refused' in next) return refuse(next.refused);
    return save(next);
  }

  if (body.fit !== undefined) {
    const fit = body.fit as Record<string, unknown> | null;
    if (!fit || typeof fit !== 'object') return bad();
    const look: { paint?: string; top?: string | null } = {};
    if ('paint' in fit) {
      if (typeof fit.paint !== 'string') return bad();
      look.paint = fit.paint;
    }
    if ('top' in fit) {
      if (fit.top !== null && typeof fit.top !== 'string') return bad();
      look.top = fit.top as string | null;
    }
    if (look.paint === undefined && look.top === undefined) return bad();
    const next = fitItem(p, look);
    if ('refused' in next) return refuse(next.refused);
    return save(next);
  }

  return bad();
}
