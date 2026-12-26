/**
 * What the `hollow` server function does with each request (docs/HOLLOW-PLAN.md section 6), apart from checking who is
 * asking and how often (supabase/functions/hollow/handler.ts). The preview runs this too, with memoryServices.ts.
 *
 *   load        the pupil's farm worked out to now, and the question being asked (a batch is made if there is none)
 *   act         farm actions done since the last request, then (if sent) one answer marked here; the next question back
 *   guide-seen  the guided first go is done (it follows the pupil to any device)
 *
 * Questions come from the pupil's maths focus, made and kept on the server (way A); only what to show is sent.
 */
import { otherSubject } from '../literacy/visit';
import type { FactAnswer } from '../maths/leitner';
import { focusKey } from '../maths/focus';
import { endIfWrong, makeRunQuestions, markQuestion, publicQuestion, sameAnswer, seededRandom, type MathsContext, type PublicQuestion } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { nzDate } from '../kit/dayArc';
import { PLACES, POINTS, QUESTION_BATCH, RIGHT_PER_DAY, TOO_QUICK_MS } from './config';
import { advance, applyActions, newFarm, parseActions, parseFarm, placeDone, rightAnswer, tipOf, type Farm } from './engine';

export interface Batch {
  seed: string;
  list: Question[];
  /** focusKey of the maths focus the batch was made from: opening the game makes a new batch when the focus changed. */
  focus?: string;
}

/** What is saved for a pupil. */
export interface Saved {
  farm: Farm;
  version: number;
  batch: Batch | null;
  slot: number;
  /** When the question now asked was put on screen (server time). */
  askedAt: number;
  /** NZ day of `rightToday`. */
  day: string;
  rightToday: number;
  /** Right answers ever (the class quest counts answers through `slot`). */
  rightAll: number;
  guideSeen: boolean;
}

export interface HollowServices {
  now(): number;
  randomHex(bytes: number): string;
  /** Is the game on for this pupil's class? Null if it can't be read. */
  settings(player: string): Promise<{ enabled: boolean } | null>;
  /** The saved farm, null if never played, 'busy' if the database can't be reached. */
  load(player: string): Promise<Saved | null | 'busy'>;
  /** Saves only if `version` still matches (0 = first save). False if it moved on; 'busy' if it couldn't be reached. */
  save(player: string, version: number, saved: Saved): Promise<boolean | 'busy'>;
  maths(player: string): Promise<MathsContext | null>;
  recordAnswers(player: string, once: string, answers: FactAnswer[]): Promise<void>;
  awardPoints(player: string, points: number, once: string): Promise<void>;
  progressChanged(player: string): Promise<void>;
}

export interface FarmView {
  farm: Farm;
  version: number;
  question: PublicQuestion | null;
  serverNow: number;
  rightToday: number;
  guideSeen: boolean;
}

export interface Result {
  status: number;
  body: Record<string, unknown>;
}

const BUSY: Result = { status: 503, body: { error: 'The farm is busy just now. Try again in a moment.' } };
const MAX_MS = 120_000;

export const unplayed = (at: number, seed: string): Saved => ({
  farm: newFarm(at, seed),
  version: 0,
  batch: null,
  slot: 0,
  askedAt: at,
  day: nzDate(new Date(at)),
  rightToday: 0,
  rightAll: 0,
  guideSeen: false,
});

export function parseSaved(raw: unknown, version: number, at: number): Saved {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const b = r.batch as Batch | null | undefined;
  const batch = b && typeof b.seed === 'string' && Array.isArray(b.list) ? { seed: b.seed, list: b.list, ...(typeof b.focus === 'string' ? { focus: b.focus } : {}) } : null;
  const int = (v: unknown) => (Number.isInteger(v) && (v as number) >= 0 ? (v as number) : 0);
  return {
    farm: parseFarm(r.farm, at, typeof (r.farm as { seed?: unknown } | undefined)?.seed === 'string' ? ((r.farm as { seed: string }).seed) : 'farm'),
    version,
    batch,
    slot: int(r.slot),
    askedAt: typeof r.askedAt === 'number' && Number.isFinite(r.askedAt) ? r.askedAt : at,
    day: typeof r.day === 'string' ? r.day : nzDate(new Date(at)),
    rightToday: int(r.rightToday),
    rightAll: int(r.rightAll),
    guideSeen: r.guideSeen === true,
  };
}

/** The saved row without its version (what goes in the jsonb column). */
export const toRow = (s: Saved) => ({
  farm: s.farm, batch: s.batch, slot: s.slot, askedAt: s.askedAt, day: s.day, rightToday: s.rightToday, rightAll: s.rightAll, guideSeen: s.guideSeen,
});

async function newBatch(services: HollowServices, player: string, known?: MathsContext): Promise<Batch | null> {
  const context = known ?? (await services.maths(player));
  if (!context) return null;
  const seed = services.randomHex(12);
  const list = makeRunQuestions(context, QUESTION_BATCH, seededRandom(seed));
  return list.length ? { seed, list, focus: focusKey(context.focus) } : null;
}

/**
 * On opening the game: a new batch when there is none, it is used up, or the pupil's maths focus changed since it was made
 * (a kept batch of 20 lasts days, so a focus picked after it would otherwise not show for days).
 */
async function freshBatch(services: HollowServices, player: string, had: Batch | null, slot: number): Promise<Batch | null | 'keep'> {
  const context = await services.maths(player);
  if (!context) return had && slot < had.list.length ? 'keep' : null;
  // Only a literacy focus makes its own pack (shared/literacy): a batch of the other subject is left.
  if (had && slot < had.list.length && had.focus === focusKey(context.focus) && !otherSubject(had.list, !!context.focus?.makePack)) return 'keep';
  return newBatch(services, player, context);
}

const view = (s: Saved, version: number, now: number): FarmView => ({
  farm: s.farm,
  version,
  question: s.batch && s.batch.list[s.slot] ? publicQuestion(s.batch.list[s.slot], s.slot) : null,
  serverNow: now,
  rightToday: s.day === nzDate(new Date(now)) ? s.rightToday : 0,
  guideSeen: s.guideSeen,
});

export async function handleHollow(services: HollowServices, player: string, body: Record<string, unknown>): Promise<Result> {
  const settings = await services.settings(player);
  if (!settings) return BUSY;
  if (!settings.enabled) return { status: 403, body: { error: 'Harvest Hollow is not switched on for your class.', code: 'game-off' } };

  const now = services.now();
  const today = nzDate(new Date(now));
  const loaded = await services.load(player);
  if (loaded === 'busy') return BUSY;
  const had: Saved = loaded ?? unplayed(now, services.randomHex(12));

  const saveAndView = async (next: Saved, extra: Record<string, unknown> = {}): Promise<Result | 'moved'> => {
    const ok = await services.save(player, had.version, next);
    if (ok === 'busy') return BUSY;
    if (!ok) return 'moved';
    return { status: 200, body: { ...view(next, had.version + 1, now), ...extra } };
  };
  const moved = (): Result => ({ status: 409, body: { error: 'Your farm is open somewhere else too. Showing the newest.', code: 'moved' } });

  if (body.type === 'load' || body.type === 'guide-seen') {
    let next: Saved = { ...had, farm: advance(had.farm, now), guideSeen: had.guideSeen || body.type === 'guide-seen' };
    if (next.day !== today) next = { ...next, day: today, rightToday: 0 };
    const batch = await freshBatch(services, player, next.batch, next.slot);
    if (!batch) return BUSY;
    if (batch !== 'keep') next = { ...next, batch, slot: 0, askedAt: now };
    const grown = had.version > 0 ? had.farm.plots.filter((p, i) => p.crop && next.farm.plots[i].grown > p.grown).length : 0;
    const r = await saveAndView(next, { awayGrown: grown });
    if (r === 'moved' && !body.again) return handleHollow(services, player, { ...body, again: true });
    return r === 'moved' ? moved() : r;
  }

  if (body.type === 'act') {
    if (body.version !== had.version) return { status: 409, body: { error: 'Your farm changed somewhere else. Showing the newest.', code: 'moved' } };
    const actions = parseActions(body.actions);
    const a = body.answer as Record<string, unknown> | undefined;
    const answer =
      a === undefined
        ? undefined
        : Number.isInteger(a?.slot) && typeof a?.value === 'number' && Number.isFinite(a.value) && Math.abs(a.value) <= 1e9
          ? { slot: a.slot as number, value: a.value as number }
          : null;
    if (!actions || answer === null) return { status: 400, body: { error: "That couldn't be read." } };

    let farm = advance(had.farm, now);
    const before = farm;
    const applied = applyActions(farm, actions);
    farm = applied.farm;
    let next: Saved = { ...had, farm };
    if (next.day !== today) next = { ...next, day: today, rightToday: 0 };
    if (body.open === true && answer === undefined) next = { ...next, askedAt: now };

    let marked: { correct: boolean; answer: number; quick: boolean; tip: number; key: string; given: number; ms: number } | undefined;
    const awards: { points: number; once: string }[] = [];
    if (answer) {
      if (answer.slot !== had.slot) return { status: 409, body: { error: 'That question has already been answered. Here is the next one.', code: 'moved' } };
      if (next.rightToday >= RIGHT_PER_DAY) return { status: 429, body: { error: 'That’s 100 right answers today, the most for one day. Your farm keeps growing: come back tomorrow!', code: 'day-full' } };
      const mark = markQuestion(had.batch?.list[had.slot]);
      if (!had.batch || !mark) return { status: 409, body: { error: 'That question has already been answered. Here is the next one.', code: 'moved' } };
      const correct = sameAnswer(answer.value, mark.answer);
      const quick = now - had.askedAt < TOO_QUICK_MS;
      const ms = Math.round(Math.min(MAX_MS, Math.max(0, now - had.askedAt)));
      const tip = correct && !quick ? tipOf(farm) : 0;
      marked = { correct, answer: mark.answer, quick, tip, key: mark.key, given: answer.value, ms };
      if (correct && !quick) {
        farm = rightAnswer(farm, now);
        const rightToday = next.rightToday + 1;
        next = { ...next, farm, rightToday, rightAll: next.rightAll + 1 };
        if (rightToday % POINTS.rightPerPoint === 0 && rightToday / POINTS.rightPerPoint <= POINTS.answerPointsPerDay) {
          awards.push({ points: 1, once: `hollow:${today}:right:${rightToday}` });
        }
      }
      next = { ...next, slot: had.slot + 1, askedAt: now };
      if (next.slot >= had.batch.list.length) {
        const batch = await newBatch(services, player);
        if (!batch) return BUSY;
        next = { ...next, batch, slot: 0 };
      }
    }
    for (let l = before.best + 1; l <= next.farm.best; l++) awards.push({ points: POINTS.levelUp, once: `hollow:level:${l}` });
    for (const p of PLACES) if (placeDone(next.farm, p.id) && !placeDone(had.farm, p.id)) awards.push({ points: POINTS.place, once: `hollow:place:${p.id}` });
    for (let b = had.farm.blue + 1; b <= next.farm.blue; b++) awards.push({ points: POINTS.blueRibbon, once: `hollow:blue:${b}` });
    const countsChanged = next.farm.hearts !== had.farm.hearts || next.farm.goldenKinds !== had.farm.goldenKinds || next.farm.best !== had.farm.best || next.farm.ordersDone !== had.farm.ordersDone || Math.floor(next.farm.harvested / 50) !== Math.floor(had.farm.harvested / 50);

    const batchSeed = had.batch?.seed;
    const r = await saveAndView(next, {
      done: applied.done,
      ...(marked ? { marked: { correct: marked.correct, answer: marked.answer, quick: marked.quick, tip: marked.tip, ...endIfWrong(had.batch?.list[had.slot], marked.correct) } } : {}),
    });
    if (r === 'moved') return moved();
    if (r.status !== 200) return r;

    if (marked && batchSeed) {
      const fact: FactAnswer = { key: marked.key, correct: marked.correct, ms: marked.ms, at: now, ...(marked.correct ? {} : { given: marked.given }) };
      await services.recordAnswers(player, `${batchSeed}:${had.slot}`, [fact]);
    }
    for (const award of awards) await services.awardPoints(player, award.points, award.once);
    if (countsChanged || awards.length) await services.progressChanged(player);
    return r;
  }

  return { status: 400, body: { error: "That couldn't be read." } };
}
