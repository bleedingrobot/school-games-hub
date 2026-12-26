/**
 * What the `falcon` server function does with a request from a signed-in pupil (docs/plans/falcon/CONTRACT.md "Server"). The Deno
 * function (supabase/functions/falcon/handler.ts) checks the sign-in and the rate first, then calls `handleFalcon` with services
 * backed by the database; the preview calls it with services kept in the browser (memoryServices.ts), so both run exactly the
 * same rules. Built like Neon Jump (shared/neonjump/server.ts).
 *
 * Actions (`body.type`; `body.action` works too):
 *   load    -> LoadReply     progress (without the kept Hangar question), the class's switches, the NZ day, what opens tomorrow
 *   start   {wave, gentle} -> StartReply   (wave "1".."40", or a mode: 'rush' Boss Rush, 'endless' Endless Skies, open once the
 *           Swarm Queen is beaten; a mode's questions are its supply crates or checkpoints, none with maths off)
 *           StartReply   a fresh seed, the loadout from the saved gear (kept with the flight), and one
 *           question per crate in the wave from the pupil's own focus (way A). The questions are kept with the flight; the
 *           browser gets only what to show. `gentle` is also forced by a class "gentle for all".
 *   answer  {seed, slot, value, ms} -> AnswerReply   marks a crate slot once and records it (slot = the crate's opening order)
 *   finish  {seed, inputs} -> FinishReply   (a mode: outcome 'finished' or 'limped', no medal, and `mode` with the run's bosses,
 *           time and best; stars as a replay, a first Boss Rush finish in full; points when Boss Rush is finished or Endless lasts a minute)
 *           replays the inputs with the kept crate marks (an unanswered slot counts wrong; maths
 *           off: every crate right), no faster than real time allows, saves the flight with the new progress, gives points for
 *           the day's first point flights (cleared only; a limp home is saved as a go with no points)
 *   shop    {ask: itemId} -> { ask: PublicQuestion, item }   a question for that purchase (kept in progress.ask). With maths
 *                            off it buys straight away: { bought: true, item, progress }.
 *           {answer: value, ms} -> { correct, answer, bought, item, progress }   right buys the asked item (price checked
 *                            again), wrong clears the ask. Records the answer (once = `${ask.at}:${item}`).
 *           {sell: itemId} | {fit: special | null} | {paint: id | null} -> { progress }   no question (a paint job is won by
 *                            beating its Far Islands boss; the Far Islands gear opens once the Scrap King is beaten)
 *   guide   -> { progress }   the guided first go is done (progress.guideDone = true)
 *
 * Nothing that counts comes from the browser: not the stars, medal, crates or shield; only the inputs, which the server replays.
 *
 * Exports (keep stable): handleFalcon, FalconServices, Settings, MathsContext, Saved, unplayed, KeptRun, FinishedRun, RunsToday,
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
  addFlight, addModeFlight, buyItem, modesOpen, emptyProgress, fitItem, fitPaint, gearOpen, nextStep, opensTomorrow, publicProgress, readProgress, sellItem, starsLeftToday, waveOpen, type Progress, type Unlocks,
} from './collection';
import { MODE_MAX_STEPS, POINT_RUNS_A_DAY, POINTS, RUNS_A_DAY, STEPS_PER_SECOND } from './config';
import { decodeInputs, medalFor, replayFlight, type Medal, type Outcome } from './engine';
import { gearById, loadoutFrom, priceOf, type Loadout } from './gear';
import { crateRightFrom, slotPlan } from './maths';
import { courseFor, isMode, modeCourse, type ModeId } from './modes';
import { buildCourse, waveById, waveByN, type WaveDef } from './waves';

export interface Saved {
  progress: Progress;
  /** Goes up by one on every save; a save is kept only if it still matches (0: no save yet). */
  version: number;
}
export const unplayed = (): Saved => ({ progress: emptyProgress(), version: 0 });

/** The pupil's save with every field the game now has (an old save has no Far Islands gear fields). */
async function loadSaved(services: FalconServices, player: string): Promise<Saved | 'busy'> {
  const saved = await services.load(player);
  return saved === 'busy' ? saved : { ...saved, progress: readProgress(saved.progress) };
}

export interface Settings {
  enabled: boolean;
  /** The teacher's maths switch (`falcon_maths` through parseMathsSwitch): anything but 'off' is true. */
  maths: boolean;
  /** The teacher's "gentle for all" for this class (`falcon_gentle`): every flight is Gentle. */
  gentle?: boolean;
  /** "Unlimited today" for Falcon Flight (isUnlimitedFor(unlimited_days, 'falcon')): the next wave opens straight away. */
  unlimited?: boolean;
  /** A Century Chest Double Turns Day: two new waves and twice the goes today (never set on an unlimited day). */
  double?: boolean;
}

export interface MathsContext {
  facts: FactStats[];
  focus: MathsFocus | null;
  settings: MathsQuestionSettings;
}

/** A flight as it's kept: everything needed to mark and replay it. */
export interface KeptRun {
  /** Wave id, "1" to "40", or a mode: 'rush' or 'endless'. */
  wave: string;
  gentle: boolean;
  maths: boolean;
  firstFlight: boolean;
  /** The loadout from the saved gear when the flight started (fixed for the flight). */
  loadout: Loadout;
  /** One question per crate slot (the wave's crate count; empty with maths off). */
  questions: Question[];
  /** Each crate answer marked so far, by slot. */
  marks: Record<string, boolean>;
  open: boolean;
  /** When it started, ms since 1970 (by the server's clock). */
  startedAt: number;
}

/** A finished flight as it's saved (the database's falcon_finish arguments). */
export interface FinishedRun {
  inputs: string;
  /** 'finished': a mode run that got to the end (Boss Rush: all ten bosses; Endless Skies: the whole ten minutes). */
  outcome: 'cleared' | 'limped' | 'finished';
  medal: Medal | null;
  /** Stars collected, and how many were banked (replays and limps are capped a day). */
  stars: number;
  starsBanked: number;
  popped: number;
  poppable: number;
  cratesRight: number;
  shieldLeft: number;
  bombsUsed: number;
}

export interface RunsToday {
  started: number;
  finished: number;
  wins: number;
}

export interface FalconServices {
  now(): number;
  random(): number;
  /** Null: couldn't read them (busy). */
  settings(player: string): Promise<Settings | null>;
  load(player: string): Promise<Saved | 'busy'>;
  maths(player: string): Promise<MathsContext | 'busy'>;
  /** Flights this pupil started and finished on this NZ day. */
  runsToday(player: string, day: string): Promise<RunsToday | 'busy'>;
  /** Keeps a new flight (and closes any other open one). False if the pupil has used this seed before. */
  start(player: string, seed: string, run: Omit<KeptRun, 'marks' | 'open' | 'startedAt'>): Promise<boolean | 'busy'>;
  /** One of this pupil's flights by its seed; null if it isn't theirs. */
  run(player: string, seed: string): Promise<KeptRun | null | 'busy'>;
  /** Marks a crate answer once. False if that slot was already marked or the flight is closed. */
  claim(player: string, seed: string, slot: number, right: boolean): Promise<boolean | 'busy'>;
  /** Closes an open flight with its result and saves the progress, together. False if it was closed or the version moved on. */
  finish(player: string, seed: string, version: number, progress: Progress, result: FinishedRun): Promise<boolean | 'busy'>;
  /** Saves progress after a Hangar change, a Hangar question or the guide. False if the version moved on. */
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
  /** The class's "gentle for all" is on: every flight is Gentle. */
  gentle: boolean;
  unlimited: boolean;
  /** A Double Turns Day: two new waves and twice the goes today. */
  double?: boolean;
  progress: Omit<Progress, 'ask'>;
  /** The NZ day (YYYY-MM-DD). */
  today: string;
  opensTomorrow: boolean;
  nextStep: string;
  /** Flights left today that still earn hub points, goes left today (null: Unlimited today) and stars replays can still bank today. */
  pointRunsLeft: number;
  goesLeft: number | null;
  starsLeftToday: number;
}

export interface StartReply {
  seed: string;
  wave: string;
  gentle: boolean;
  maths: boolean;
  loadout: Loadout;
  /** One question per crate slot, in the order the crates open (slot = opening order). */
  crates: PublicQuestion[];
  /** The pupil's very first flight: the shield never drops below 30. */
  firstFlight: boolean;
}

export interface AnswerReply {
  correct: boolean;
  answer: number;
  /** Sent again: the first mark stands. */
  again?: boolean;
  /** A wrong literacy answer: the answer and why. */
  end?: LiteracyEnd;
}

/** A mode run's result (FinishReply.mode). */
export interface ModeReply {
  id: ModeId;
  /** Bosses beaten (Boss Rush), steps and whole seconds flown, checkpoints reached and answered right (Endless Skies). */
  bosses: number;
  steps: number;
  seconds: number;
  checkpoints: number;
  checkpointsRight: number;
  /** Boss Rush: the fewest steps of a finished run (0: none yet). Endless Skies: the most seconds flown. */
  best: number;
  newBest: boolean;
  firstFinish: boolean;
}

export interface FinishReply {
  valid: true;
  outcome: Exclude<Outcome, 'flying'> | 'finished';
  medal: Medal | null;
  stars: number;
  starsBanked: number;
  popped: number;
  poppable: number;
  /** Each crate opened: was its answer right. */
  crates: boolean[];
  shieldLeft: number;
  bombsUsed: number;
  unlocks: Unlocks;
  progress: Omit<Progress, 'ask'>;
  /** A Boss Rush or Endless Skies run. */
  mode?: ModeReply;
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
  unknown: 'That isn’t in the Hangar.',
  maxed: 'You have the best of that already.',
  stars: 'Not enough stars yet.',
  nothing: 'There is nothing of that to sell.',
  'not-owned': 'Buy that first.',
  locked: 'That opens when you reach the Far Islands (beat the Scrap King), or win it by beating its boss.',
};

/** A question for a crate or a Hangar purchase: from the focus pack, never one the server can't mark. */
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

/** A flight's questions by crate slot (60% focus, 30% review, 10% stretch, as the focus pack comes). Every one can be marked. */
export function makeRunQuestions(context: MathsContext, course: Parameters<typeof slotPlan>[0], random: () => number): Question[] {
  return packQuestions(context, slotPlan(course).total, random);
}

/** The question asked before a Hangar purchase. */
export function makeAskQuestion(context: MathsContext, random: () => number): Question {
  return packQuestions(context, 1, random)[0];
}

const seedText = (random: () => number) => `${Math.floor(random() * 1e9)}${Math.floor(random() * 1e9)}`.padStart(12, '0').slice(0, 18);
const isSeed = (v: unknown): v is string => typeof v === 'string' && /^[0-9]{6,18}$/.test(v);

function waveFrom(v: unknown): WaveDef | undefined {
  if (typeof v === 'string') return waveById(v);
  if (typeof v === 'number' && Number.isInteger(v)) return waveByN(v);
  return undefined;
}

export async function handleFalcon(services: FalconServices, player: string, body: Record<string, unknown>): Promise<Reply> {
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
      pointRunsLeft: Math.max(0, POINT_RUNS_A_DAY - runs.finished), starsLeftToday: starsLeftToday(saved.progress, day),
      goesLeft: unlimited ? null : Math.max(0, turnsToday(RUNS_A_DAY, double) - runs.started),
    };
    return ok(reply);
  }

  const settings = await services.settings(player);
  if (!settings) return busy();
  if (!settings.enabled) return { status: 403, body: { error: 'Falcon Flight isn’t switched on for your class yet.', code: 'off' } };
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

  if (action === 'start' && isMode(body.wave)) return startMode(services, player, body.wave, body.gentle === true || settings.gentle === true, settings, today(), unlimited, double);

  if (action === 'start') {
    const def = waveFrom(body.wave);
    if (!def) return bad();
    const gentle = body.gentle === true || settings.gentle === true;
    const saved = await loadSaved(services, player);
    if (saved === 'busy') return busy();
    if (!waveOpen(saved.progress, def.n, today(), unlimited, double)) {
      return { status: 409, body: { error: 'That wave isn’t open yet. One new wave opens each day.', code: 'locked' } };
    }
    if (!unlimited) {
      const runs = await services.runsToday(player, today());
      if (runs === 'busy') return busy();
      if (runs.started >= turnsToday(RUNS_A_DAY, double)) {
        return { status: 409, body: { error: `That’s your ${turnsToday(RUNS_A_DAY, double)} goes for today. Come back tomorrow!`, code: 'turns' } };
      }
    }
    const course = buildCourse(def, gentle);
    const seed = seedText(services.random);
    let questions: Question[] = [];
    if (settings.maths) {
      const context = await services.maths(player);
      if (context === 'busy') return busy();
      questions = makeRunQuestions(context, course, services.random);
    }
    const loadout = loadoutFrom(saved.progress.gear);
    const firstFlight = saved.progress.flights === 0 && !saved.progress.guideDone;
    const kept = await services.start(player, seed, { wave: def.id, gentle, maths: settings.maths, firstFlight, loadout, questions });
    if (kept === 'busy') return busy();
    if (!kept) return again();
    const reply: StartReply = { seed, wave: def.id, gentle, maths: settings.maths, loadout, crates: questions.map((q, slot) => publicQuestion(q, slot)), firstFlight };
    return ok(reply);
  }

  if (action === 'answer') {
    const { seed, slot, value, ms } = body;
    if (!isSeed(seed) || !Number.isInteger(slot) || typeof value !== 'number' || !Number.isFinite(value)) return bad();
    const run = await services.run(player, seed);
    if (run === 'busy') return busy();
    if (!run) return { status: 404, body: { error: 'That flight isn’t yours.', code: 'not-yours' } };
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
    const masks = decodeInputs(body.inputs, MODE_MAX_STEPS);
    if (!masks) return bad();
    const [run, saved] = await Promise.all([services.run(player, seed), loadSaved(services, player)]);
    if (run === 'busy' || saved === 'busy') return busy();
    if (!run) return { status: 404, body: { error: 'That flight isn’t yours.', code: 'not-yours' } };
    if (!run.open) return { status: 409, body: { error: 'That flight is already saved.', code: 'ended' } };
    const course = courseFor(run.wave, run.gentle, run.maths, seed);
    if (!course) return bad();
    const def = course.def;
    const plan = slotPlan(course);
    const replay = replayFlight(course, run.loadout, masks, crateRightFrom(run.marks, plan.crates, run.maths), { firstFlight: run.firstFlight, maths: run.maths });
    if (!replay.valid) return { status: 422, body: { error: 'That flight couldn’t be checked.', code: 'not-done' } };
    const s = replay.state;
    // Questions pause the flight, so real time can't be shorter than the steps: a made-up flight can't be quicker than playing.
    if (services.now() - run.startedAt < (s.step / STEPS_PER_SECOND) * 1000 * 0.95) {
      return { status: 422, body: { error: 'That flight couldn’t be checked.', code: 'too-fast' } };
    }
    const day = today();
    const runs = await services.runsToday(player, day);
    if (course.mode) return finishMode(services, player, seed, body.inputs, saved, s, course.mode, runs === 'busy' ? POINT_RUNS_A_DAY : runs.finished, day);
    const outcome = s.outcome as 'cleared' | 'limped';
    const medal = medalFor(s, course);
    const summary = {
      wave: def.id, maths: run.maths, gentle: run.gentle, outcome, medal, popped: s.popped, poppable: s.poppable, stars: s.starsGot,
      cratesOpened: s.cratesOpened, bombsUsed: s.bombsUsed, stockBombsUsed: s.stockUsed, flawless: s.hits === 0,
    };
    // Finishing any flight ends the guided first go. If the save moved on meanwhile (the Hangar or the guide in another tab
    // saved first), load it again and redo the sum, so a finished flight is never lost to a version clash.
    let current = saved;
    let added = addFlight({ ...current.progress, guideDone: true }, summary, day, unlimited, double);
    for (let tries = 0; ; tries++) {
      const done = await services.finish(player, seed, current.version, added.progress, {
        inputs: body.inputs, outcome, medal, stars: s.starsGot, starsBanked: added.unlocks.starsBanked, popped: s.popped, poppable: s.poppable,
        cratesRight: s.crates.filter(Boolean).length, shieldLeft: s.shield, bombsUsed: s.bombsUsed,
      });
      if (done === 'busy') return busy();
      if (done) break;
      const [fresh, other] = await Promise.all([loadSaved(services, player), services.run(player, seed)]);
      if (fresh === 'busy' || other === 'busy') return busy();
      if (!other || !other.open || tries >= 2) return { status: 409, body: { error: 'That flight is already saved.', code: 'ended' } };
      current = fresh;
      added = addFlight({ ...current.progress, guideDone: true }, summary, day, unlimited, double);
    }
    const finishedToday = runs === 'busy' ? POINT_RUNS_A_DAY : runs.finished;
    if (outcome === 'cleared' && finishedToday < POINT_RUNS_A_DAY) {
      const points = POINTS.finish + (added.unlocks.firstClear ? POINTS.firstClear : 0) + (added.unlocks.newGold ? POINTS.newGold : 0);
      await services.awardPoints(player, points, `falcon:${seed}`);
    }
    await services.progressChanged(player);
    const reply: FinishReply = {
      valid: true, outcome, medal, stars: s.starsGot, starsBanked: added.unlocks.starsBanked, popped: s.popped, poppable: s.poppable,
      crates: [...s.crates], shieldLeft: s.shield, bombsUsed: s.bombsUsed, unlocks: added.unlocks, progress: publicProgress(added.progress),
    };
    return ok(reply);
  }

  return bad();
}

/** A Boss Rush or Endless Skies run: open once the Swarm Queen is beaten, a go from the day's allowance like a wave. */
async function startMode(
  services: FalconServices, player: string, id: ModeId, gentle: boolean, settings: Settings, day: string, unlimited: boolean, double: boolean,
): Promise<Reply> {
  const saved = await loadSaved(services, player);
  if (saved === 'busy') return busy();
  if (!modesOpen(saved.progress)) {
    return { status: 409, body: { error: 'Boss Rush and Endless Skies open when you beat the Swarm Queen.', code: 'locked' } };
  }
  if (!unlimited) {
    const runs = await services.runsToday(player, day);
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
    questions = makeRunQuestions(context, modeCourse(id, gentle, true, seed), services.random);
  }
  const loadout = loadoutFrom(saved.progress.gear);
  const kept = await services.start(player, seed, { wave: id, gentle, maths: settings.maths, firstFlight: false, loadout, questions });
  if (kept === 'busy') return busy();
  if (!kept) return again();
  const reply: StartReply = { seed, wave: id, gentle, maths: settings.maths, loadout, crates: questions.map((q, slot) => publicQuestion(q, slot)), firstFlight: false };
  return ok(reply);
}

/** Saves a replayed Boss Rush or Endless Skies run (the flight is already checked: valid and not too fast). */
async function finishMode(
  services: FalconServices, player: string, seed: string, inputs: string, saved: Saved, s: ReturnType<typeof replayFlight>['state'], id: ModeId,
  finishedToday: number, day: string,
): Promise<Reply> {
  const outcome = s.outcome === 'cleared' ? 'finished' : 'limped';
  const checkpointsRight = id === 'endless' ? s.crates.filter(Boolean).length : 0;
  const summary = {
    mode: id, outcome, steps: s.step, bosses: s.rushDown, checkpointsRight, popped: s.popped, stars: s.starsGot, bonus: s.bonusStars,
    cratesOpened: id === 'rush' ? s.cratesOpened : 0, bombsUsed: s.bombsUsed, stockBombsUsed: s.stockUsed,
  } as const;
  let current = saved;
  let added = addModeFlight(current.progress, summary, day);
  for (let tries = 0; ; tries++) {
    const done = await services.finish(player, seed, current.version, added.progress, {
      inputs, outcome, medal: null, stars: s.starsGot, starsBanked: added.unlocks.starsBanked, popped: s.popped, poppable: s.poppable,
      cratesRight: s.crates.filter(Boolean).length, shieldLeft: s.shield, bombsUsed: s.bombsUsed,
    });
    if (done === 'busy') return busy();
    if (done) break;
    const [fresh, other] = await Promise.all([loadSaved(services, player), services.run(player, seed)]);
    if (fresh === 'busy' || other === 'busy') return busy();
    if (!other || !other.open || tries >= 2) return { status: 409, body: { error: 'That flight is already saved.', code: 'ended' } };
    current = fresh;
    added = addModeFlight(current.progress, summary, day);
  }
  // Points: a finished Boss Rush (more the first time), or an Endless flight that lasted a minute.
  const seconds = Math.floor(s.step / STEPS_PER_SECOND);
  const earns = id === 'rush' ? outcome === 'finished' : seconds >= 60;
  if (earns && finishedToday < POINT_RUNS_A_DAY) {
    await services.awardPoints(player, POINTS.finish + (added.result.firstFinish ? POINTS.firstClear : 0), `falcon:${seed}`);
  }
  await services.progressChanged(player);
  const reply: FinishReply = {
    valid: true, outcome, medal: null, stars: s.starsGot, starsBanked: added.unlocks.starsBanked, popped: s.popped, poppable: s.poppable,
    crates: [...s.crates], shieldLeft: s.shield, bombsUsed: s.bombsUsed, unlocks: added.unlocks, progress: publicProgress(added.progress),
    mode: {
      id, bosses: s.rushDown, steps: s.step, seconds, checkpoints: id === 'endless' ? s.gates : 0, checkpointsRight, best: added.result.best,
      newBest: added.result.newBest, firstFinish: added.result.firstFinish,
    },
  };
  return ok(reply);
}

/** The Hangar: ask / answer / sell / fit. */
async function shop(services: FalconServices, player: string, body: Record<string, unknown>, settings: Settings): Promise<Reply> {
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
    const item = gearById(body.ask);
    if (!item) return refuse('unknown');
    const price = priceOf(p.gear, item.id);
    if (!gearOpen(p, item.id)) return refuse('locked');
    if (price === null) return refuse('maxed');
    if (p.stars < price) return refuse('stars');
    if (!settings.maths) {
      const next = buyItem(p, item.id);
      if ('refused' in next) return refuse(next.refused);
      const { ask: _ask, ...clean } = next;
      return save(clean, { item: item.id, bought: true });
    }
    const context = await services.maths(player);
    if (context === 'busy') return busy();
    const question = makeAskQuestion(context, services.random);
    return save({ ...p, ask: { item: item.id, question, at: services.now() } }, { item: item.id, ask: publicQuestion(question, 0) });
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
        // The stars were spent in the meantime: the question is used up, nothing is bought.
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
    if (body.fit !== null && typeof body.fit !== 'string') return bad();
    const next = fitItem(p, body.fit as string | null);
    if ('refused' in next) return refuse(next.refused);
    return save(next);
  }

  if (body.paint !== undefined) {
    if (body.paint !== null && typeof body.paint !== 'string') return bad();
    const next = fitPaint(p, body.paint as string | null);
    if ('refused' in next) return refuse(next.refused);
    return save(next);
  }

  return bad();
}
