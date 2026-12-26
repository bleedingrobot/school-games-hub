/**
 * What the `deepglow` server function does with a request from a signed-in pupil (docs/plans/deepglow/CONTRACT.md "server.ts",
 * copied from Falcon Flight's without the modes). The Deno function (supabase/functions/deepglow/handler.ts) checks the sign-in
 * and the rate first, then calls `handleDeepglow` with services backed by the database; the preview calls it with services kept
 * in the browser (memoryServices.ts), so both run exactly the same rules.
 *
 * Actions (`body.type`; `body.action` works too):
 *   load    -> LoadReply     progress (without the kept Smith question), the class's switches, the NZ day, what opens tomorrow
 *   start   {floor, gentle} -> StartReply   (floor: "1" to "24"; 13 to 24 are the deeper floors) a fresh seed, the loadout from the saved camp and bag (kept with the run), and one
 *           question per slot in the floor's slot plan (maths.ts) from the pupil's own focus (way A); none with maths off. The
 *           questions are kept with the run; the browser gets only what to show. `gentle` is also forced by "gentle for all".
 *   answer  {seed, slot, value, ms} -> AnswerReply   marks a slot once and records it (once = `${seed}:${slot}`)
 *   finish  {seed, inputs} -> FinishReply   replays the inputs with the kept marks (an unanswered slot counts wrong; maths off:
 *           every slot right), no faster than real time allows, saves the run with the new progress (loot into the bag), gives
 *           points for the day's first point runs (cleared only; a faint is saved as a go with no points)
 *   shop    {ask: upgrade} -> { ask: PublicQuestion, item }   a question for that purchase (kept in progress.ask). With maths off
 *                            it buys straight away: { bought: true, item, progress }.
 *           {answer: value, ms} -> { correct, answer, bought, item, progress }   right buys the asked upgrade (price checked again),
 *                            wrong clears the ask. Records the answer (once = `${ask.at}:${upgrade}`).
 *           {equip: itemId} | {unequip: slot} | {salvage: itemId} | {salvageAll: true} | {hero: id} -> { progress }   no question
 *   guide   -> { progress }   the guided first go is done (progress.guideDone = true)
 *
 * Nothing that counts comes from the browser: not the gems, medal, loot or health; only the inputs, which the server replays.
 *
 * Exports (keep stable): handleDeepglow, DeepglowServices, Settings, MathsContext, Saved, unplayed, KeptRun, FinishedRun,
 * RunsToday, Reply, LoadReply, StartReply, AnswerReply, FinishReply, ShopReply, GuideReply, makeRunQuestions, makeAskQuestion.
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
import { loadoutFrom, priceOf, upgradeById, type Loadout } from './camp';
import {
  addRun, buy, emptyProgress, equip, floorOpen, gemsLeftToday, nextStep, opensTomorrow, pickHero, publicProgress, readProgress, salvage, salvageAll, unequip,
  type Progress, type Unlocks,
} from './collection';
import { POINT_RUNS_A_DAY, POINTS, RUNS_A_DAY, STEPS_PER_SECOND } from './config';
import { decodeInputs, medalFor, replayRun, type Medal } from './engine';
import { buildCourse, floorById, floorByN, type Course, type FloorDef } from './floors';
import type { Item } from './loot';
import { rightFrom, slotPlan } from './maths';

export interface Saved {
  progress: Progress;
  /** Goes up by one on every save; a save is kept only if it still matches (0: no save yet). */
  version: number;
}
export const unplayed = (): Saved => ({ progress: emptyProgress(), version: 0 });

async function loadSaved(services: DeepglowServices, player: string): Promise<Saved | 'busy'> {
  const saved = await services.load(player);
  return saved === 'busy' ? saved : { ...saved, progress: readProgress(saved.progress) };
}

export interface Settings {
  enabled: boolean;
  /** The teacher's maths switch (`deepglow_maths` through parseMathsSwitch): anything but 'off' is true. */
  maths: boolean;
  /** The teacher's "gentle for all" (`deepglow_gentle`): every run is Gentle. */
  gentle?: boolean;
  /** "Unlimited today" for Deepglow: the next floor opens straight away. */
  unlimited?: boolean;
  /** A Double Turns Day: two new floors and twice the goes today (never set on an unlimited day). */
  double?: boolean;
}

export interface MathsContext {
  facts: FactStats[];
  focus: MathsFocus | null;
  settings: MathsQuestionSettings;
}

/** A run as it's kept: everything needed to mark and replay it. */
export interface KeptRun {
  /** Floor id, "1" to "12", or "13" to "24" for the deeper floors (floors.ts DEEPER). */
  floor: string;
  gentle: boolean;
  maths: boolean;
  firstRun: boolean;
  /** The loadout from the saved camp and bag when the run started (fixed for the run). */
  loadout: Loadout;
  /** One question per slot (slotPlan(course).total; empty with maths off). */
  questions: Question[];
  /** Each answer marked so far, by slot. */
  marks: Record<string, boolean>;
  open: boolean;
  /** When it started, ms since 1970 (by the server's clock). */
  startedAt: number;
}

/** A finished run as it's saved (the database's deepglow_finish arguments). */
export interface FinishedRun {
  inputs: string;
  outcome: 'cleared' | 'fainted';
  medal: Medal | null;
  /** Gems collected, and how many were banked (replays and faints are capped a day). */
  gems: number;
  gemsBanked: number;
  popped: number;
  poppable: number;
  loot: Item[];
  hpLeft: number;
}

export interface RunsToday {
  started: number;
  finished: number;
  wins: number;
}

export interface DeepglowServices {
  now(): number;
  random(): number;
  /** Null: couldn't read them (busy). */
  settings(player: string): Promise<Settings | null>;
  load(player: string): Promise<Saved | 'busy'>;
  maths(player: string): Promise<MathsContext | 'busy'>;
  /** Runs this pupil started and finished on this NZ day. */
  runsToday(player: string, day: string): Promise<RunsToday | 'busy'>;
  /** Keeps a new run (and closes any other open one). False if the pupil has used this seed before. */
  start(player: string, seed: string, run: Omit<KeptRun, 'marks' | 'open' | 'startedAt'>): Promise<boolean | 'busy'>;
  /** One of this pupil's runs by its seed; null if it isn't theirs. */
  run(player: string, seed: string): Promise<KeptRun | null | 'busy'>;
  /** Marks a slot's answer once. False if that slot was already marked or the run is closed. */
  claim(player: string, seed: string, slot: number, right: boolean): Promise<boolean | 'busy'>;
  /** Closes an open run with its result and saves the progress, together. False if it was closed or the version moved on. */
  finish(player: string, seed: string, version: number, progress: Progress, result: FinishedRun): Promise<boolean | 'busy'>;
  /** Saves progress after a camp change, a Smith question or the guide. False if the version moved on. */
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
  gentle: boolean;
  unlimited: boolean;
  double?: boolean;
  progress: Omit<Progress, 'ask'>;
  today: string;
  opensTomorrow: boolean;
  nextStep: string;
  /** Runs left today that still earn hub points, goes left today (null: Unlimited today), gems replays can still bank today. */
  pointRunsLeft: number;
  goesLeft: number | null;
  gemsLeftToday: number;
}

export interface StartReply {
  seed: string;
  floor: string;
  gentle: boolean;
  maths: boolean;
  loadout: Loadout;
  /** One question per slot (maths.ts: chests, then door tries, then boss weak spots). */
  questions: PublicQuestion[];
  /** The pupil's very first run: health never drops below 30. */
  firstRun: boolean;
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
  outcome: 'cleared' | 'fainted';
  medal: Medal | null;
  gems: number;
  gemsBanked: number;
  popped: number;
  poppable: number;
  loot: Item[];
  hpLeft: number;
  unlocks: Unlocks;
  progress: Omit<Progress, 'ask'>;
}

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
  unknown: 'The Smith doesn’t have that.',
  maxed: 'You have the best of that already.',
  gems: 'Not enough gems yet.',
  'not-owned': 'That isn’t in your bag.',
  equipped: 'Take it off before you salvage it.',
  nothing: 'Everything in your bag is being worn.',
};

/** Questions from the focus pack, never one the server can't mark. */
function packQuestions(context: MathsContext, count: number, random: () => number): Question[] {
  if (count <= 0) return [];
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

/** A run's questions by slot (chests, door tries, boss weak spots). Every one can be marked. */
export function makeRunQuestions(context: MathsContext, course: Pick<Course, 'slots'>, random: () => number): Question[] {
  return packQuestions(context, slotPlan(course).total, random);
}

/** The question asked before a Smith purchase. */
export function makeAskQuestion(context: MathsContext, random: () => number): Question {
  return packQuestions(context, 1, random)[0];
}

const seedText = (random: () => number) => `${Math.floor(random() * 1e9)}${Math.floor(random() * 1e9)}`.padStart(12, '0').slice(0, 18);
const isSeed = (v: unknown): v is string => typeof v === 'string' && /^[0-9]{6,18}$/.test(v);

function floorFrom(v: unknown): FloorDef | undefined {
  if (typeof v === 'string') return floorById(v);
  if (typeof v === 'number' && Number.isInteger(v)) return floorByN(v);
  return undefined;
}

export async function handleDeepglow(services: DeepglowServices, player: string, body: Record<string, unknown>): Promise<Reply> {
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
      pointRunsLeft: Math.max(0, POINT_RUNS_A_DAY - runs.finished), gemsLeftToday: gemsLeftToday(saved.progress, day),
      goesLeft: unlimited ? null : Math.max(0, turnsToday(RUNS_A_DAY, double) - runs.started),
    };
    return ok(reply);
  }

  const settings = await services.settings(player);
  if (!settings) return busy();
  if (!settings.enabled) return { status: 403, body: { error: 'Deepglow isn’t switched on for your class yet.', code: 'off' } };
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
    const def = floorFrom(body.floor);
    if (!def) return bad();
    const gentle = body.gentle === true || settings.gentle === true;
    const saved = await loadSaved(services, player);
    if (saved === 'busy') return busy();
    if (!floorOpen(saved.progress, def.n, today(), unlimited, double)) {
      return { status: 409, body: { error: 'That floor isn’t open yet. One new floor opens each day.', code: 'locked' } };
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
    const loadout = loadoutFrom(saved.progress.camp, saved.progress.bag);
    const firstRun = saved.progress.runs === 0 && !saved.progress.guideDone;
    const kept = await services.start(player, seed, { floor: def.id, gentle, maths: settings.maths, firstRun, loadout, questions });
    if (kept === 'busy') return busy();
    if (!kept) return again();
    const reply: StartReply = { seed, floor: def.id, gentle, maths: settings.maths, loadout, questions: questions.map((q, slot) => publicQuestion(q, slot)), firstRun };
    return ok(reply);
  }

  if (action === 'answer') {
    const { seed, slot, value, ms } = body;
    if (!isSeed(seed) || !Number.isInteger(slot) || typeof value !== 'number' || !Number.isFinite(value)) return bad();
    const run = await services.run(player, seed);
    if (run === 'busy') return busy();
    if (!run) return { status: 404, body: { error: 'That run isn’t yours.', code: 'not-yours' } };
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
    const cmds = decodeInputs(body.inputs);
    if (!cmds) return bad();
    const [run, saved] = await Promise.all([services.run(player, seed), loadSaved(services, player)]);
    if (run === 'busy' || saved === 'busy') return busy();
    if (!run) return { status: 404, body: { error: 'That run isn’t yours.', code: 'not-yours' } };
    if (!run.open) return { status: 409, body: { error: 'That run is already saved.', code: 'ended' } };
    const def = floorById(run.floor);
    if (!def) return bad();
    const course = buildCourse(def, run.gentle);
    const rights = rightFrom(run.marks, slotPlan(course).total, run.maths);
    const replay = replayRun(course, run.loadout, cmds, rights, { seed, firstRun: run.firstRun, maths: run.maths });
    if (!replay.valid) return { status: 422, body: { error: 'That run couldn’t be checked.', code: 'not-done' } };
    const s = replay.state;
    // Questions pause the run, so real time can't be shorter than the steps: a made-up run can't be quicker than playing.
    if (services.now() - run.startedAt < (s.step / STEPS_PER_SECOND) * 1000 * 0.95) {
      return { status: 422, body: { error: 'That run couldn’t be checked.', code: 'too-fast' } };
    }
    const day = today();
    const runs = await services.runsToday(player, day);
    const outcome = s.outcome as 'cleared' | 'fainted';
    const medal = medalFor(s, course);
    const summary = {
      floor: def.id, hero: s.hero, maths: run.maths, gentle: run.gentle, outcome, medal, popped: s.popped, poppable: s.poppable, gems: s.gems,
      chestsOpened: s.chestsOpen.filter(Boolean).length, loot: s.loot, potionsLeft: s.potions, flawless: s.flawless, steps: s.step,
    };
    // Finishing any run ends the guided first go. If the save moved on meanwhile (the camp or the guide in another tab saved
    // first), load it again and redo the sum, so a finished run is never lost to a version clash.
    let current = saved;
    let added = addRun({ ...current.progress, guideDone: true }, summary, day, unlimited, double);
    for (let tries = 0; ; tries++) {
      const done = await services.finish(player, seed, current.version, added.progress, {
        inputs: body.inputs, outcome, medal, gems: s.gems, gemsBanked: added.unlocks.gemsBanked, popped: s.popped, poppable: s.poppable, loot: s.loot, hpLeft: s.hp,
      });
      if (done === 'busy') return busy();
      if (done) break;
      const [fresh, other] = await Promise.all([loadSaved(services, player), services.run(player, seed)]);
      if (fresh === 'busy' || other === 'busy') return busy();
      if (!other || !other.open || tries >= 2) return { status: 409, body: { error: 'That run is already saved.', code: 'ended' } };
      current = fresh;
      added = addRun({ ...current.progress, guideDone: true }, summary, day, unlimited, double);
    }
    const finishedToday = runs === 'busy' ? POINT_RUNS_A_DAY : runs.finished;
    if (outcome === 'cleared' && finishedToday < POINT_RUNS_A_DAY) {
      const points = POINTS.finish + (added.unlocks.firstClear ? POINTS.firstClear : 0) + (added.unlocks.newGold ? POINTS.newGold : 0);
      await services.awardPoints(player, points, `deepglow:${seed}`);
    }
    await services.progressChanged(player);
    const reply: FinishReply = {
      valid: true, outcome, medal, gems: s.gems, gemsBanked: added.unlocks.gemsBanked, popped: s.popped, poppable: s.poppable, loot: s.loot,
      hpLeft: s.hp, unlocks: added.unlocks, progress: publicProgress(added.progress),
    };
    return ok(reply);
  }

  return bad();
}

/** The camp: the Smith's ask / answer, and equip / unequip / salvage / hero. */
async function shop(services: DeepglowServices, player: string, body: Record<string, unknown>, settings: Settings): Promise<Reply> {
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
    const up = upgradeById(body.ask);
    if (!up) return refuse('unknown');
    const price = priceOf(p.camp, up.id);
    if (price === null) return refuse('maxed');
    if (p.gems < price) return refuse('gems');
    if (!settings.maths) {
      const next = buy(p, up.id);
      if ('refused' in next) return refuse(next.refused);
      const { ask: _ask, ...clean } = next;
      return save(clean, { item: up.id, bought: true });
    }
    const context = await services.maths(player);
    if (context === 'busy') return busy();
    const question = makeAskQuestion(context, services.random);
    return save({ ...p, ask: { upgrade: up.id, question, at: services.now() } }, { item: up.id, ask: publicQuestion(question, 0) });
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
      const bought = buy(rest, ask.upgrade);
      if ('refused' in bought) {
        // The gems were spent in the meantime: the question is used up, nothing is bought.
        const cleared = await services.saveProgress(player, saved.version, rest);
        if (cleared === 'busy') return busy();
        return refuse(bought.refused);
      }
      next = bought;
    }
    // Save first (this clears the ask), so the same question can't be answered twice; then record the answer.
    const reply = await save(next, { correct: right, answer: marked.answer, bought: right, item: ask.upgrade, ...endIfWrong(ask.question, right) });
    if (reply.status !== 200) return reply;
    const time = typeof ms === 'number' && Number.isFinite(ms) ? Math.max(0, Math.min(MAX_ANSWER_MS, Math.round(ms))) : MAX_ANSWER_MS;
    await services.recordAnswers(player, `${ask.at}:${ask.upgrade}`, [{ key: marked.key, correct: right, ms: time, at: services.now(), ...(right ? {} : { given: value as number }) }]);
    return reply;
  }

  const change = (next: Progress | { refused: string }) => ('refused' in next ? refuse(next.refused) : save(next));
  if (typeof body.equip === 'string') return change(equip(p, body.equip));
  if (typeof body.unequip === 'string') return change(unequip(p, body.unequip));
  if (typeof body.salvage === 'string') return change(salvage(p, body.salvage));
  if (body.salvageAll === true) return change(salvageAll(p));
  if (typeof body.hero === 'string') return change(pickHero(p, body.hero));
  return bad();
}
