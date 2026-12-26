/**
 * What the `reel` server function does with a request from a signed-in pupil (docs/plans/reel/CONTRACT.md "Rules"). The Deno
 * function (supabase/functions/reel/handler.ts) checks the sign-in and the rate first, then calls `handleReel` with services
 * backed by the database; the preview calls it with services kept in the browser (memoryServices.ts), so both run exactly the
 * same rules. Built like Falcon Flight (shared/falcon/server.ts), without waves, modes or turns.
 *
 * Actions (`body.type`; `body.action` works too):
 *   load    -> LoadReply     progress (without the kept shop question), the class's switches, the NZ day, the next step
 *   start   {spot, time} -> StartReply   a fresh seed, the fish and sizes of every cast (from the seed), the fight stats from the
 *           saved gear (kept with the trip), and one question per cast slot from the pupil's own focus (way A; none with maths
 *           off). The pupil's very first trip is always the Wharf in the morning with small fish and a fight that can't fail.
 *   answer  {seed, slot, value, ms} -> AnswerReply   marks a bite slot once and records it
 *   finish  {seed, fights} -> FinishReply   `fights` is one encoded input text per cast slot ('' when no fight). A right answer
 *           (maths off: every bite) has its fight replayed; anything else is 'missed'. No faster than real time allows. Saves the
 *           trip, sells the bin, gives points for the day's first POINT_TRIPS_A_DAY trips.
 *   shop    {ask: item} -> { ask: PublicQuestion, item, progress }   a question for that purchase (kept in progress.ask). With
 *                            maths off it buys straight away: { bought: true, item, progress }.
 *           {answer: value, ms} -> { correct, answer, bought, item, progress }   right buys the asked item (price checked again),
 *                            wrong clears the ask. Records the answer (once = `${ask.at}:${item}`).
 *           {crab: item} -> the same for the crab team: training, a hat from the hat stand, or a race (team.ts parseItem)
 *   crab    {do: 'hat'|'name'|'feed', crab, ...} -> { progress };  {do: 'race', taps} -> { progress, race }   the taps are played again
 *   guide   -> { progress }   the guided first go is done (progress.guideDone = true)
 *
 * Nothing that counts comes from the browser: not the fish, sizes, outcomes or coins; only the fight inputs, which the server replays.
 *
 * Exports (keep stable): handleReel, ReelServices, Settings, MathsContext, Saved, unplayed, KeptTrip, FinishedTrip, TripResult,
 * Reply, LoadReply, StartReply, AnswerReply, FinishReply, ShopReply, GuideReply, makeTripQuestions, makeAskQuestion.
 */
import type { LiteracyEnd } from '../literacy/show';
import type { FactAnswer, FactStats } from '../maths/leitner';
import type { MathsFocus } from '../maths/focus';
import { endIfWrong, markQuestion, publicQuestion, sameAnswer, type PublicQuestion } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { TimesTables } from '../maths/skillPacks/timesTables';
import { nzDate } from '../kit/dayArc';
import { makeSpacePack, pickSpaceQuestion, type MathsQuestionSettings } from '../space/mathsQuestion';
import { planTrip, rollGrams, type Bite } from './bites';
import {
  addPot, addTrip, buyItem, emptyProgress, moanaToday, nextStep, pointTripsLeft, poolsKey, priceOf, publicProgress, readProgress, spotOpen,
  timeOpen, type Progress, type TripFound,
} from './collection';
import { FIRST_TRIP, isPoolSpot, MAX_FIGHT_STEPS, spotById, STEPS_PER_SECOND, TIMES, type SpotId, type Time } from './config';
import {
  BAIT_IDS, serpentSeen, tideAt, weatherFor, type MoanaAsk, type TideNow,
  type Variant, type Weather,
} from './extras';
import { decodeInputs, replayFight, type FightStats } from './fight';
import { FISH, FISH_IDS, fishCoins, isPoolCatch, kindOf, type BaitId, type FishId } from './fish';
import { DECO_IDS, LOOK_IDS, fightStats, gearById, gearStats, pearlsOf, type GearId } from './gear';
import { makeRng } from './rng';
import { decodeTaps } from './beat';
import { buyHat, feed, finishRace, openRace, parseItem, rename, teamRefusal, train, wear, type RaceResult, type TeamItem } from './team';
import { castRightFrom, slotPlan } from './maths';

export interface Saved {
  progress: Progress;
  /** Goes up by one on every save; a save is kept only if it still matches (0: no save yet). */
  version: number;
}
export const unplayed = (): Saved => ({ progress: emptyProgress(), version: 0 });

/** The pupil's save with every field the game now has. */
async function loadSaved(services: ReelServices, player: string): Promise<Saved | 'busy'> {
  const saved = await services.load(player);
  return saved === 'busy' ? saved : { ...saved, progress: readProgress(saved.progress) };
}

export interface Settings {
  enabled: boolean;
  /** The teacher's maths switch (`reel_maths` through parseMathsSwitch): anything but 'off' is true. */
  maths: boolean;
  /** The teacher's "gentle for all" for this class (`reel_gentle`): every fight is Gentle. */
  gentle?: boolean;
}

/** The class's Clean Bay meter: trash recycled since it last filled, the goal, and the NZ day it last filled ('' never). */
export interface CleanBay {
  n: number;
  goal: number;
  fullDay: string;
}

export interface MathsContext {
  facts: FactStats[];
  focus: MathsFocus | null;
  settings: MathsQuestionSettings;
}

/** A trip as it's kept: everything needed to mark and replay it. */
export interface KeptTrip {
  spot: SpotId;
  time: Time;
  gentle: boolean;
  maths: boolean;
  firstTrip: boolean;
  /** The fight stats from the saved gear when the trip started (fixed for the trip). */
  stats: FightStats;
  /** One bite per cast slot. */
  bites: Bite[];
  /** One question per cast slot (empty with maths off). */
  questions: Question[];
  /** Each bite answer marked so far, by slot. */
  marks: Record<string, boolean>;
  open: boolean;
  /** When it started, ms since 1970 (by the server's clock). */
  startedAt: number;
}

export interface TripResult {
  slot: number;
  fish: FishId;
  grams: number;
  outcome: 'caught' | 'snapped' | 'escaped' | 'missed';
  coins: number;
  v?: Variant;
}

/** A finished trip as it's saved (the database's reel_finish arguments). */
export interface FinishedTrip {
  fights: string[];
  results: TripResult[];
  coins: number;
  fish: number;
}

export interface ReelServices {
  now(): number;
  random(): number;
  /** Null: couldn't read them (busy). */
  settings(player: string): Promise<Settings | null>;
  load(player: string): Promise<Saved | 'busy'>;
  maths(player: string): Promise<MathsContext | 'busy'>;
  /** Keeps a new trip (and closes any other open one). False if the pupil has used this seed before. */
  start(player: string, seed: string, trip: Omit<KeptTrip, 'marks' | 'open' | 'startedAt'>): Promise<boolean | 'busy'>;
  /** One of this pupil's trips by its seed; null if it isn't theirs. */
  run(player: string, seed: string): Promise<KeptTrip | null | 'busy'>;
  /** Marks a bite answer once. False if that slot was already marked or the trip is closed. */
  claim(player: string, seed: string, slot: number, right: boolean): Promise<boolean | 'busy'>;
  /** Closes an open trip with its result and saves the progress, together. False if it was closed or the version moved on. */
  finish(player: string, seed: string, version: number, progress: Progress, result: FinishedTrip): Promise<boolean | 'busy'>;
  /** Saves progress after a shop change, a shop question or the guide. False if the version moved on. */
  saveProgress(player: string, version: number, progress: Progress): Promise<boolean | 'busy'>;
  /** Adds answers to the pupil's maths records (sent twice, counted once, by `once`). A failure is only logged. */
  recordAnswers(player: string, once: string, answers: FactAnswer[]): Promise<void>;
  /** Points inside the hub's daily cap (once per `once`). A failure is only logged. */
  awardPoints(player: string, points: number, once: string): Promise<void>;
  /** Achievements are checked again. A failure is only logged. */
  progressChanged(player: string): Promise<void>;
  /** The pupil's class's Clean Bay meter (null: no class or couldn't read; the boost is then off). */
  cleanBay?(player: string): Promise<CleanBay | null>;
  /** Adds recycled trash to the class's meter (once per `once`). A failure is only logged. */
  addTrash?(player: string, n: number, once: string): Promise<void>;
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
  progress: Omit<Progress, 'ask'>;
  /** The NZ day (YYYY-MM-DD). */
  today: string;
  nextStep: string;
  /** Trips left today that still earn hub points. */
  pointTripsLeft: number;
  tide: TideNow;
  /** Today's weather for each time of day. */
  weather: Record<Time, Weather>;
  cleanBay: CleanBay | null;
  /** Rare catches bite twice as often today (the class filled the Clean Bay meter). */
  boost: boolean;
  moana: MoanaAsk;
  /** The crab pot can be pulled up (it went in on an earlier day). */
  potReady: boolean;
  /** Server time, ms since 1970 (tide clock). */
  now: number;
}

export interface StartReply {
  seed: string;
  /** The first trip is always the Wharf in the morning, whatever was asked. */
  spot: SpotId;
  time: Time;
  maths: boolean;
  gentle: boolean;
  stats: FightStats;
  bites: Bite[];
  /** One question per cast slot (slot = the cast's number from 0). */
  questions: PublicQuestion[];
  firstTrip: boolean;
  bait: BaitId;
  weather: Weather;
  tide: TideNow;
  /** The friendly sea serpent pops up on this trip. */
  serpent: boolean;
  boost: boolean;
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
  results: TripResult[];
  coins: number;
  newSpecies: FishId[];
  records: FishId[];
  points: number;
  progress: Omit<Progress, 'ask'>;
  found: TripFound;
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

/** A crab race marked. */
export interface CrabReply {
  progress: Omit<Progress, 'ask'>;
  race?: RaceResult;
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
  unknown: 'That isn’t in the tackle shed.',
  maxed: 'You have the best of that already.',
  coins: 'Not enough coins yet.',
  pearls: 'Not enough pearls yet.',
  crab: 'Pick a crab from your catch book.',
  cup: 'Come 1st or 2nd in the cup before this one to open it.',
  'cup-hat': 'Win its cup to get that hat.',
  tired: 'This crab is tired. Give it a snack, or train it again tomorrow.',
  trained: 'This skill is as good as it gets!',
};

/** Catches with no fight: scooped from a rock pool, or Marina (a right answer and she gives a pearl). */
export const noFight = (id: FishId): boolean => isPoolCatch(id) || id === 'mermaid';

async function cleanBayOf(services: ReelServices, player: string): Promise<CleanBay | null> {
  if (!services.cleanBay) return null;
  try {
    return await services.cleanBay(player);
  } catch {
    return null;
  }
}

/** A question for a bite or a shop purchase: from the focus pack, never one the server can't mark. */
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

/** A trip's questions by cast slot (60% focus, 30% review, 10% stretch, as the focus pack comes). Every one can be marked. */
export function makeTripQuestions(context: MathsContext, casts: number, random: () => number): Question[] {
  return packQuestions(context, slotPlan(casts).total, random);
}

/** The question asked before a tackle shed purchase. */
export function makeAskQuestion(context: MathsContext, random: () => number): Question {
  return packQuestions(context, 1, random)[0];
}

const seedText = (random: () => number) => `${Math.floor(random() * 1e9)}${Math.floor(random() * 1e9)}`.padStart(12, '0').slice(0, 18);
const isSeed = (v: unknown): v is string => typeof v === 'string' && /^[0-9]{6,18}$/.test(v);

export async function handleReel(services: ReelServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const action = body.type ?? body.action;
  const today = () => nzDate(new Date(services.now()));

  if (action === 'load') {
    const day = today();
    const [settings, saved] = await Promise.all([services.settings(player), loadSaved(services, player)]);
    if (!settings || saved === 'busy') return busy();
    const clean = await cleanBayOf(services, player);
    const now = services.now();
    const reply: LoadReply = {
      enabled: settings.enabled, maths: settings.maths, gentle: settings.gentle === true, progress: publicProgress(saved.progress), today: day,
      nextStep: nextStep(saved.progress), pointTripsLeft: pointTripsLeft(saved.progress, day), tide: tideAt(now),
      weather: Object.fromEntries(TIMES.map((t) => [t, weatherFor(day, t)])) as Record<Time, Weather>, cleanBay: clean,
      boost: clean?.fullDay === day, moana: moanaToday(saved.progress, day), potReady: saved.progress.pot !== '' && saved.progress.pot < day, now,
    };
    return ok(reply);
  }

  const settings = await services.settings(player);
  if (!settings) return busy();
  if (!settings.enabled) return { status: 403, body: { error: 'Reel Bay isn’t switched on for your class yet.', code: 'off' } };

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
    const saved = await loadSaved(services, player);
    if (saved === 'busy') return busy();
    const p = saved.progress;
    const firstTrip = p.trips === 0;
    const spot = firstTrip ? FIRST_TRIP.spot : spotById(body.spot)?.id;
    const time = firstTrip ? FIRST_TRIP.time : TIMES.find((t) => t === body.time);
    if (!spot || !time) return bad();
    if (!spotOpen(p, spot)) return { status: 409, body: { error: 'That spot isn’t open yet.', code: 'locked' } };
    if (!timeOpen(p, time)) return { status: 409, body: { error: 'You need the lantern to fish at night.', code: 'locked' } };
    const gentle = body.gentle === true || settings.gentle === true;
    const bait = (BAIT_IDS.find((b) => b === body.bait) ?? 'plain') as BaitId;
    if (bait !== 'plain' && !(p.gear[bait as GearId] > 0)) return { status: 409, body: { error: 'Buy that bait at Tama’s shed first.', code: 'locked' } };
    const day = today();
    const tide = tideAt(services.now());
    const weather = weatherFor(day, time);
    const clean = firstTrip ? null : await cleanBayOf(services, player);
    const boost = clean?.fullDay === day;
    const pool = isPoolSpot(spot);
    // The tide map bottle from the 5th trip until the Rock Pools are open; the chest once all 4 map pieces are in.
    const force: FishId | undefined = firstTrip ? undefined : p.mapPieces >= 4 && !pool ? 'chest' : p.trips >= 4 && poolsKey(p) === '' && !p.notes.includes('tidemap') ? 'bottle' : undefined;
    const casts = firstTrip ? FIRST_TRIP.casts : gearStats(p.gear).casts + (pool && tide.tide === 'low' ? 2 : 0);
    const seed = seedText(services.random);
    let questions: Question[] = [];
    if (settings.maths) {
      const context = await services.maths(player);
      if (context === 'busy') return busy();
      questions = makeTripQuestions(context, casts, services.random);
    }
    const stats = fightStats(p.gear);
    const bites = planTrip(seed, spot, time, casts, firstTrip, { day, bait, weather, tide: tide.tide, boost, force });
    const kept = await services.start(player, seed, { spot, time, gentle, maths: settings.maths, firstTrip, stats, bites, questions });
    if (kept === 'busy') return busy();
    if (!kept) return again();
    const reply: StartReply = {
      seed, spot, time, maths: settings.maths, gentle, stats, bites, questions: questions.map((q, slot) => publicQuestion(q, slot)), firstTrip,
      bait, weather, tide, serpent: serpentSeen(seed, spot), boost,
    };
    return ok(reply);
  }

  if (action === 'answer') {
    const { seed, slot, value, ms } = body;
    if (!isSeed(seed) || !Number.isInteger(slot) || typeof value !== 'number' || !Number.isFinite(value)) return bad();
    const run = await services.run(player, seed);
    if (run === 'busy') return busy();
    if (!run) return { status: 404, body: { error: 'That trip isn’t yours.', code: 'not-yours' } };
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
    const { seed, fights } = body;
    if (!isSeed(seed) || !Array.isArray(fights) || !fights.every((f) => typeof f === 'string')) return bad();
    const [run, saved] = await Promise.all([services.run(player, seed), loadSaved(services, player)]);
    if (run === 'busy' || saved === 'busy') return busy();
    if (!run) return { status: 404, body: { error: 'That trip isn’t yours.', code: 'not-yours' } };
    if (!run.open) return { status: 409, body: { error: 'That trip is already saved.', code: 'ended' } };
    if (fights.length > run.bites.length) return bad();
    const texts = run.bites.map((_, i) => (fights[i] as string | undefined) ?? '');
    const inputs: boolean[][] = [];
    for (const t of texts) {
      const d = decodeInputs(t);
      if (!d) return bad();
      inputs.push(d);
    }
    const right = castRightFrom(run.marks, run.bites.length, run.maths);
    const opts = { gentle: run.gentle, safe: run.firstTrip };
    let steps = 0;
    const results: TripResult[] = run.bites.map((bite, slot) => {
      const v = bite.v ? { v: bite.v } : {};
      if (!right[slot]) return { slot, fish: bite.fish, grams: bite.grams, outcome: 'missed', coins: 0, ...v };
      if (noFight(bite.fish)) return { slot, fish: bite.fish, grams: bite.grams, outcome: 'caught', coins: fishCoins(bite.fish, bite.grams), ...v };
      const replay = replayFight(bite, run.stats, opts, inputs[slot]);
      if (texts[slot] !== '') steps += Math.min(replay.steps, MAX_FIGHT_STEPS);
      const outcome = replay.outcome === 'unfinished' ? 'escaped' : replay.outcome;
      return { slot, fish: bite.fish, grams: bite.grams, outcome, coins: outcome === 'caught' ? fishCoins(bite.fish, bite.grams) : 0, ...v };
    });
    // Questions pause the trip, so real time can't be shorter than the fights: a made-up trip can't be quicker than playing.
    if (services.now() - run.startedAt < (steps / STEPS_PER_SECOND) * 1000 * 0.8) {
      return { status: 422, body: { error: 'That trip couldn’t be checked.', code: 'too-fast' } };
    }
    const day = today();
    let current = saved;
    const where = { seed, spot: run.spot, serpent: serpentSeen(seed, run.spot) };
    let added = addTrip({ ...current.progress, guideDone: true, lastSpot: run.spot, lastTime: run.time }, results, day, run.time, where);
    const fishCount = () => results.filter((r) => r.outcome === 'caught').length;
    for (let tries = 0; ; tries++) {
      const done = await services.finish(player, seed, current.version, added.progress, { fights: texts, results, coins: added.coins, fish: fishCount() });
      if (done === 'busy') return busy();
      if (done) break;
      const [fresh, other] = await Promise.all([loadSaved(services, player), services.run(player, seed)]);
      if (fresh === 'busy' || other === 'busy') return busy();
      if (!other || !other.open || tries >= 2) return { status: 409, body: { error: 'That trip is already saved.', code: 'ended' } };
      current = fresh;
      added = addTrip({ ...current.progress, guideDone: true, lastSpot: run.spot, lastTime: run.time }, results, day, run.time, where);
    }
    if (added.points > 0) await services.awardPoints(player, added.points, `reel:${seed}`);
    if (added.found.trash > 0 && services.addTrash) {
      try {
        await services.addTrash(player, added.found.trash, `reel:${seed}`);
      } catch {
        // The meter is a bonus: the trip is saved either way.
      }
    }
    await services.progressChanged(player);
    const reply: FinishReply = {
      valid: true, results, coins: added.coins, newSpecies: added.newSpecies, records: added.records, points: added.points, progress: publicProgress(added.progress),
      found: added.found,
    };
    return ok(reply);
  }

  if (action === 'crab') return crabTeam(services, player, body);
  if (action === 'pot' || action === 'tank' || action === 'look') return home(services, player, body, action);

  return bad();
}

/** The crab team: a crab's name, hat and snack (no question), and a race's taps to mark. */
async function crabTeam(services: ReelServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const saved = await loadSaved(services, player);
  if (saved === 'busy') return busy();
  const p = saved.progress;
  let next: Progress | null;
  let race: RaceResult | undefined;
  if (body.do === 'race') {
    const taps = decodeTaps(body.taps);
    if (!taps) return bad();
    const done = finishRace(p, taps, today(services), services.now());
    if (!done) return { status: 409, body: { error: 'That race couldn’t be checked. Run it again.', code: 'no-race' } };
    next = done.progress;
    race = done.result;
  } else if (body.do === 'hat') next = wear(p, body.crab, body.hat);
  else if (body.do === 'name') next = rename(p, body.crab, body.name);
  else if (body.do === 'feed') next = feed(p, body.crab, today(services));
  else return bad();
  if (!next) return bad('That can’t be done now.');
  const done = await services.saveProgress(player, saved.version, next);
  if (done === 'busy') return busy();
  if (!done) return again();
  if (race) await services.progressChanged(player);
  return ok({ progress: publicProgress(next), ...(race ? { race } : {}) });
}

/** Does what a crab question was for. A race runs either way (a right answer gives a treat to throw); the rest needs a right one. */
function crabDo(services: ReelServices, p: Progress, item: TeamItem, right: boolean, gentle: boolean): Progress {
  if (item.kind === 'race') return openRace(p, item.crab, item.cup, { seed: `${Math.floor(services.random() * 4294967296).toString(36)}`, boosted: right, gentle, at: services.now() });
  if (!right) return p;
  return item.kind === 'train' ? train(p, item.crab, item.skill, today(services)) : buyHat(p, item.hat);
}

/** The crab pot (pull it up), the aquarium (which catches and decorations) and the boat look. No questions: nothing is bought. */
async function home(services: ReelServices, player: string, body: Record<string, unknown>, action: 'pot' | 'tank' | 'look'): Promise<Reply> {
  const saved = await loadSaved(services, player);
  if (saved === 'busy') return busy();
  const p = saved.progress;
  let next: Progress;
  let extra: Record<string, unknown> = {};
  if (action === 'pot') {
    const day = today(services);
    if (p.pot === '' || p.pot >= day) return { status: 409, body: { error: 'The crab pot isn’t ready yet. Come back tomorrow.', code: 'not-ready' } };
    const rng = makeRng(Math.floor(services.random() * 4294967294) + 1);
    const crabs = FISH_IDS.filter((id) => kindOf(id) === 'crab' && !FISH[id].season);
    const catches: { fish: FishId; grams: number }[] = [];
    const n = 2 + Math.floor(rng() * 2);
    for (let i = 0; i < n; i++) {
      const fish = crabs[Math.floor(rng() * crabs.length)];
      catches.push({ fish, grams: rollGrams(fish, rng) });
    }
    const potted = addPot(p, catches);
    next = potted.progress;
    extra = { catches, newSpecies: potted.newSpecies, coins: potted.coins };
  } else if (action === 'tank') {
    const fish = Array.isArray(body.fish) ? body.fish : [];
    const deco = Array.isArray(body.deco) ? body.deco : [];
    if (fish.length > 6 || !fish.every((f) => typeof f === 'string' && p.log[f as FishId] !== undefined)) return bad();
    if (!deco.every((d) => DECO_IDS.includes(d as GearId) && p.gear[d as GearId] > 0)) return bad();
    next = { ...p, tank: { fish: [...new Set(fish as FishId[])], deco: [...new Set(deco as GearId[])] } };
  } else {
    const look = body.look;
    if (look !== '' && !(LOOK_IDS.includes(look as GearId) && p.gear[look as GearId] > 0)) return bad();
    next = { ...p, look: look as GearId | '' };
  }
  const done = await services.saveProgress(player, saved.version, next);
  if (done === 'busy') return busy();
  if (!done) return again();
  return ok({ progress: publicProgress(next), ...extra });
}

const today = (services: ReelServices) => nzDate(new Date(services.now()));

async function shop(services: ReelServices, player: string, body: Record<string, unknown>, settings: Settings): Promise<Reply> {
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

  if (typeof body.crab === 'string') {
    const item = parseItem(body.crab);
    if (!item) return bad();
    const why = teamRefusal(p, item, today(services));
    if (why) return refuse(why);
    if (!settings.maths) {
      const { ask: _ask, ...clean } = p;
      return save(crabDo(services, clean, item, true, settings.gentle === true), { item: `crab:${body.crab}`, bought: true });
    }
    const context = await services.maths(player);
    if (context === 'busy') return busy();
    const question = makeAskQuestion(context, services.random);
    return save({ ...p, ask: { item: `crab:${body.crab}`, question, at: services.now() } }, { item: `crab:${body.crab}`, ask: publicQuestion(question, 0) });
  }

  if (typeof body.ask === 'string') {
    const item = gearById(body.ask);
    if (!item) return refuse('unknown');
    const price = priceOf(p.gear, item.id);
    if (price === null) return refuse('maxed');
    if (p.coins < price) return refuse('coins');
    if (p.pearls < pearlsOf(p.gear, item.id)) return refuse('pearls');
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
    if (ask.item.startsWith('crab:')) {
      const item = parseItem(ask.item.slice(5));
      // Midnight or a spend in between can refuse it now: the question is used up and nothing else happens.
      next = item && !teamRefusal(rest, item, today(services)) ? crabDo(services, rest, item, right, settings.gentle === true) : rest;
    } else if (right) {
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
    const reply = await save(next, { correct: right, answer: marked.answer, bought: right && next !== rest, item: ask.item, ...endIfWrong(ask.question, right) });
    if (reply.status !== 200) return reply;
    const time = typeof ms === 'number' && Number.isFinite(ms) ? Math.max(0, Math.min(MAX_ANSWER_MS, Math.round(ms))) : MAX_ANSWER_MS;
    await services.recordAnswers(player, `${ask.at}:${ask.item}`, [{ key: marked.key, correct: right, ms: time, at: services.now(), ...(right ? {} : { given: value as number }) }]);
    return reply;
  }

  return bad();
}
