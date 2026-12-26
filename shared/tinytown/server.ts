/**
 * What the `tinytown` server function does with a request from a signed-in pupil (docs/TINYTOWN-PLAN.md section 5). The Deno
 * function (supabase/functions/tinytown/handler.ts) checks the sign-in and the rate first, then calls `handleTinyTown` with
 * services backed by the database; the preview and the tests call it with services kept in memory (memoryServices.ts), so
 * both run exactly the same rules. Built like Falcon Flight's (shared/falcon/server.ts).
 *
 * Actions (`body.type`):
 *   load    -> LoadReply      the class's switches, progress, the saved town (code), bricks used, carts left today, the
 *                             next-step line. A cart left open (the pupil left mid-cart) is finished first, without points.
 *   cart    -> CartReply      a new brick cart: a fresh seed and CART_QUESTIONS questions from the pupil's own focus (way A),
 *                             kept with the cart; the browser gets only what to show. None with maths off. Refused when the
 *                             day's carts are used up (not on an Unlimited day). Any other open cart is finished first.
 *   answer  {seed, slot, value, ms} -> AnswerReply   marks one question once and records it
 *   finish  {seed} -> FinishReply   closes the cart: bricks for its right answers (an unanswered question counts wrong), saved
 *                             with the progress; points for the day's first POINT_CARTS_A_DAY carts
 *   save    {code, map} -> SaveReply   a map's town, as Little City's town code: read back and its bricks counted (bricks.ts).
 *                             Refused (code 'bricks') if all the maps together would use more bricks than the pupil has earned
 *                             and this map more than it did; refused (code 'locked') on a map not open yet. Enough pieces on a
 *                             map opens the next one (maps.ts).
 *   load    {map} as above, with that map's town (map 1 if not given or not open) and every map's state.
 *   guide   -> { progress }   the first-go guide is done
 *
 * Nothing that counts comes from the browser: the server makes and marks every question and counts every brick.
 *
 * Exports (keep stable): handleTinyTown, TinyTownServices, Settings, MathsContext, Saved, unplayed, KeptCart, CartsToday,
 * Reply, LoadReply, MapState, CartReply, AnswerReply, FinishReply, SaveReply, makeCartQuestions.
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
import { readTown } from './bricks';
import { isMapId, MAP_COUNT, MAPS, unlockedBy } from './maps';
import { CART_QUESTIONS, CARTS_A_DAY, POINT_CARTS_A_DAY, POINTS } from './config';
import { addCart, emptyProgress, nextStep, readProgress, type Progress } from './progress';

export interface Saved {
  progress: Progress;
  /** Little City's town code, or null before the first save. */
  town: string | null;
  /** Goes up by one on every save; a save is kept only if it still matches (0: no save yet). */
  version: number;
  /** Bricks used on maps 2 to 5 (map id -> pieces), as last saved. Map 1 is `town`. */
  maps: Record<string, number>;
}
export const unplayed = (): Saved => ({ progress: emptyProgress(), town: null, version: 0, maps: {} });

export interface Settings {
  enabled: boolean;
  /** The teacher's maths switch (`tinytown_maths` through parseMathsSwitch): anything but 'off' is true. */
  maths: boolean;
  unlimited?: boolean;
  double?: boolean;
}

export interface MathsContext {
  facts: FactStats[];
  focus: MathsFocus | null;
  settings: MathsQuestionSettings;
}

/** A brick cart as it's kept: its questions (empty with maths off) and the answers marked so far. */
export interface KeptCart {
  maths: boolean;
  questions: Question[];
  marks: Record<string, boolean>;
  open: boolean;
}

export interface CartsToday {
  started: number;
  finished: number;
}

export interface TinyTownServices {
  now(): number;
  random(): number;
  settings(player: string): Promise<Settings | null>;
  load(player: string): Promise<Saved | 'busy'>;
  maths(player: string): Promise<MathsContext | 'busy'>;
  /** Carts this pupil started and finished on this NZ day. */
  cartsToday(player: string, day: string): Promise<CartsToday | 'busy'>;
  /** The pupil's open cart, if any. */
  openCart(player: string): Promise<{ seed: string; cart: KeptCart } | null | 'busy'>;
  /** Keeps a new cart. False if the pupil has used this seed before. */
  startCart(player: string, seed: string, cart: Pick<KeptCart, 'maths' | 'questions'>): Promise<boolean | 'busy'>;
  cart(player: string, seed: string): Promise<KeptCart | null | 'busy'>;
  /** Marks an answer once. False if that slot was already marked or the cart is closed. */
  claim(player: string, seed: string, slot: number, right: boolean): Promise<boolean | 'busy'>;
  /** Closes an open cart with its result and saves the progress, together. False if it was closed or the version moved on. */
  finishCart(player: string, seed: string, version: number, progress: Progress, right: number, bricks: number): Promise<boolean | 'busy'>;
  saveProgress(player: string, version: number, progress: Progress): Promise<boolean | 'busy'>;
  /** The town code of map 2 to 5, or null before its first save. */
  mapTown(player: string, map: number): Promise<string | null | 'busy'>;
  /** Saves a map's town with its piece count and the progress, together. False if the version moved on. */
  saveTown(player: string, version: number, progress: Progress, town: string, pieces: number, map: number): Promise<boolean | 'busy'>;
  recordAnswers(player: string, once: string, answers: FactAnswer[]): Promise<void>;
  awardPoints(player: string, points: number, once: string): Promise<void>;
  progressChanged(player: string): Promise<void>;
}

export interface Reply {
  status: number;
  body: Record<string, unknown>;
}

export interface LoadReply {
  enabled: boolean;
  maths: boolean;
  unlimited: boolean;
  double: boolean;
  progress: Progress;
  /** The map whose town this is. */
  map: number;
  town: string | null;
  /** Bricks this map's saved town uses. */
  used: number;
  /** Bricks the other maps use. */
  othersUsed: number;
  maps: MapState[];
  today: string;
  /** Carts left today (null: Unlimited today). */
  cartsLeft: number | null;
  pointCartsLeft: number;
  nextStep: string;
}

export interface MapState {
  id: number;
  open: boolean;
  used: number;
}

export interface CartReply {
  seed: string;
  maths: boolean;
  questions: PublicQuestion[];
}

export interface AnswerReply {
  correct: boolean;
  answer: number;
  again?: boolean;
  /** A wrong literacy answer: the answer and why. */
  end?: LiteracyEnd;
}

export interface FinishReply {
  right: number;
  bricks: number;
  perfect: boolean;
  points: number;
  progress: Progress;
  cartsLeft: number | null;
}

export interface SaveReply {
  used: number;
  othersUsed: number;
  progress: Progress;
  /** A map this save opened. */
  unlocked?: number;
}

const MAX_ANSWER_MS = 120_000;
const busy = (): Reply => ({ status: 503, body: { error: 'The server is busy. Try again in a moment.', code: 'busy' } });
const bad = (why = 'That couldn’t be read.'): Reply => ({ status: 400, body: { error: why, code: 'bad' } });
const ok = (body: unknown): Reply => ({ status: 200, body: body as Record<string, unknown> });
const again = (): Reply => ({ status: 409, body: { error: 'Try again.', code: 'again' } });

/** A cart's questions from the focus pack (60% focus, 30% review, 10% stretch), every one markable, few repeats. */
export function makeCartQuestions(context: MathsContext, random: () => number, count = CART_QUESTIONS): Question[] {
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

const seedText = (random: () => number) => `${Math.floor(random() * 1e9)}${Math.floor(random() * 1e9)}`.padStart(12, '0').slice(0, 18);
const isSeed = (v: unknown): v is string => typeof v === 'string' && /^[0-9]{6,18}$/.test(v);

async function loadSaved(services: TinyTownServices, player: string): Promise<Saved | 'busy'> {
  const s = await services.load(player);
  return s === 'busy' ? s : { ...s, progress: readProgress(s.progress), maps: s.maps ?? {} };
}

/** Bricks each map uses, by map id (map 1 counted from its code). */
function usedByMap(saved: Saved): number[] {
  const out = [0];
  out.push(saved.town ? (readTown(saved.town)?.used ?? 0) : 0);
  for (let id = 2; id <= MAP_COUNT; id++) out.push(Math.max(0, Math.floor(Number(saved.maps[String(id)] ?? 0)) || 0));
  return out;
}
const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);

const rightIn = (cart: KeptCart): number =>
  cart.maths ? cart.questions.reduce((n, _q, i) => n + (cart.marks[String(i)] === true ? 1 : 0), 0) : CART_QUESTIONS;

/**
 * Closes an open cart: its bricks go on the progress (with the version check, retried if the town was saved meanwhile).
 * Returns the cart's result and the new save, or 'gone' if another request closed it first.
 */
async function closeCart(
  services: TinyTownServices, player: string, seed: string, cart: KeptCart,
): Promise<{ saved: Saved; right: number; bricks: number; perfect: boolean } | 'gone' | 'busy'> {
  const right = rightIn(cart);
  for (let tries = 0; tries < 3; tries++) {
    const saved = await loadSaved(services, player);
    if (saved === 'busy') return 'busy';
    const added = addCart(saved.progress, right, cart.maths);
    const done = await services.finishCart(player, seed, saved.version, added.progress, right, added.bricks);
    if (done === 'busy') return 'busy';
    if (done) return { saved: { ...saved, progress: added.progress, version: saved.version + 1 }, right, bricks: added.bricks, perfect: added.perfect };
    const still = await services.cart(player, seed);
    if (still === 'busy') return 'busy';
    if (!still || !still.open) return 'gone';
  }
  return 'busy';
}

export async function handleTinyTown(services: TinyTownServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const action = body.type ?? body.action;
  const day = nzDate(new Date(services.now()));

  const settings = await services.settings(player);
  if (!settings) return busy();
  if (!settings.enabled && action !== 'load') return { status: 403, body: { error: 'Tiny Town isn’t switched on for your class yet.', code: 'off' } };
  const unlimited = settings.unlimited === true;
  const double = !unlimited && settings.double === true;
  const allowance = turnsToday(CARTS_A_DAY, double);

  if (action === 'load') {
    // A cart left open (the pupil left mid-cart) is finished now: its right answers still give bricks, but no points.
    const open = await services.openCart(player);
    if (open === 'busy') return busy();
    if (open) {
      const closed = await closeCart(services, player, open.seed, open.cart);
      if (closed === 'busy') return busy();
    }
    const [saved, carts] = await Promise.all([loadSaved(services, player), services.cartsToday(player, day)]);
    if (saved === 'busy' || carts === 'busy') return busy();
    const map = isMapId(body.map) && body.map <= saved.progress.maps ? body.map : 1;
    let town = saved.town;
    if (map > 1) {
      const t = await services.mapTown(player, map);
      if (t === 'busy') return busy();
      town = t;
    }
    const byMap = usedByMap(saved);
    const used = map > 1 ? (town ? (readTown(town)?.used ?? 0) : 0) : byMap[1]!;
    const total = sum(byMap) - byMap[map]! + used;
    const cartsLeft = unlimited ? null : Math.max(0, allowance - carts.started);
    const reply: LoadReply = {
      enabled: settings.enabled, maths: settings.maths, unlimited, double, progress: saved.progress, map, town, used,
      othersUsed: total - used, maps: MAPS.map((m) => ({ id: m.id, open: m.id <= saved.progress.maps, used: m.id === map ? used : byMap[m.id]! })),
      today: day, cartsLeft, pointCartsLeft: Math.max(0, POINT_CARTS_A_DAY - carts.finished), nextStep: nextStep(saved.progress, total, cartsLeft),
    };
    return ok(reply);
  }

  if (action === 'guide') {
    for (let tries = 0; tries < 3; tries++) {
      const saved = await loadSaved(services, player);
      if (saved === 'busy') return busy();
      const next: Progress = { ...saved.progress, guideDone: true };
      const done = await services.saveProgress(player, saved.version, next);
      if (done === 'busy') return busy();
      if (done) return ok({ progress: next });
    }
    return again();
  }

  if (action === 'cart') {
    const open = await services.openCart(player);
    if (open === 'busy') return busy();
    if (open) {
      const closed = await closeCart(services, player, open.seed, open.cart);
      if (closed === 'busy') return busy();
    }
    if (!unlimited) {
      const carts = await services.cartsToday(player, day);
      if (carts === 'busy') return busy();
      if (carts.started >= allowance) {
        return { status: 409, body: { error: `That’s all ${allowance} brick carts for today. Come back tomorrow for more!`, code: 'turns' } };
      }
    }
    let questions: Question[] = [];
    if (settings.maths) {
      const context = await services.maths(player);
      if (context === 'busy') return busy();
      questions = makeCartQuestions(context, services.random);
    }
    const seed = seedText(services.random);
    const kept = await services.startCart(player, seed, { maths: settings.maths, questions });
    if (kept === 'busy') return busy();
    if (!kept) return again();
    const reply: CartReply = { seed, maths: settings.maths, questions: questions.map((q, slot) => publicQuestion(q, slot)) };
    return ok(reply);
  }

  if (action === 'answer') {
    const { seed, slot, value, ms } = body;
    if (!isSeed(seed) || !Number.isInteger(slot) || typeof value !== 'number' || !Number.isFinite(value)) return bad();
    const cart = await services.cart(player, seed);
    if (cart === 'busy') return busy();
    if (!cart) return { status: 404, body: { error: 'That brick cart isn’t yours.', code: 'not-yours' } };
    const n = slot as number;
    if (!cart.maths || n < 0 || n >= cart.questions.length) return bad();
    const marked = markQuestion(cart.questions[n]);
    if (!marked) return bad();
    const right = sameAnswer(value, marked.answer);
    const claimed = await services.claim(player, seed, n, right);
    if (claimed === 'busy') return busy();
    if (!claimed) {
      const second: AnswerReply = { correct: cart.marks[String(n)] ?? false, answer: marked.answer, again: true, ...endIfWrong(cart.questions[n], cart.marks[String(n)] ?? false) };
      return ok(second);
    }
    const time = typeof ms === 'number' && Number.isFinite(ms) ? Math.max(0, Math.min(MAX_ANSWER_MS, Math.round(ms))) : MAX_ANSWER_MS;
    await services.recordAnswers(player, `${seed}:${n}`, [{ key: marked.key, correct: right, ms: time, at: services.now(), ...(right ? {} : { given: value }) }]);
    const reply: AnswerReply = { correct: right, answer: marked.answer, ...endIfWrong(cart.questions[n], right) };
    return ok(reply);
  }

  if (action === 'finish') {
    const { seed } = body;
    if (!isSeed(seed)) return bad();
    const cart = await services.cart(player, seed);
    if (cart === 'busy') return busy();
    if (!cart) return { status: 404, body: { error: 'That brick cart isn’t yours.', code: 'not-yours' } };
    if (!cart.open) return { status: 409, body: { error: 'That brick cart is already unloaded.', code: 'ended' } };
    const closed = await closeCart(services, player, seed, cart);
    if (closed === 'busy') return busy();
    if (closed === 'gone') return { status: 409, body: { error: 'That brick cart is already unloaded.', code: 'ended' } };
    const carts = await services.cartsToday(player, day);
    const finishedBefore = carts === 'busy' ? POINT_CARTS_A_DAY : carts.finished - 1;
    let points = 0;
    if (finishedBefore < POINT_CARTS_A_DAY) {
      points = POINTS.cart + (closed.perfect ? POINTS.perfect : 0);
      await services.awardPoints(player, points, `tinytown:${seed}`);
    }
    await services.progressChanged(player);
    const reply: FinishReply = {
      right: closed.right, bricks: closed.bricks, perfect: closed.perfect, points, progress: closed.saved.progress,
      cartsLeft: unlimited ? null : carts === 'busy' ? null : Math.max(0, allowance - carts.started),
    };
    return ok(reply);
  }

  if (action === 'save') {
    const map = body.map === undefined ? 1 : body.map;
    if (!isMapId(map)) return bad();
    const read = readTown(body.code);
    if (!read) return bad('That town couldn’t be read.');
    for (let tries = 0; tries < 3; tries++) {
      const saved = await loadSaved(services, player);
      if (saved === 'busy') return busy();
      if (map > saved.progress.maps) return { status: 409, body: { error: 'That map isn’t open yet.', code: 'locked' } };
      const byMap = usedByMap(saved);
      const before = byMap[map]!;
      const others = sum(byMap) - before;
      if (others + read.used > saved.progress.bricksEarned && read.used > before) {
        return { status: 409, body: { error: 'Your town needs more bricks than you have. Get more bricks first!', code: 'bricks', progress: saved.progress, used: before } };
      }
      const opens = unlockedBy(map, read.used, saved.progress.maps);
      const progress: Progress = { ...saved.progress, piecesBest: Math.max(saved.progress.piecesBest, read.used), maps: opens ?? saved.progress.maps };
      const done = await services.saveTown(player, saved.version, progress, body.code as string, read.used, map);
      if (done === 'busy') return busy();
      if (done) {
        if (progress.piecesBest > saved.progress.piecesBest || opens) await services.progressChanged(player);
        const reply: SaveReply = { used: read.used, othersUsed: others, progress, ...(opens ? { unlocked: opens } : {}) };
        return ok(reply);
      }
    }
    return again();
  }

  return bad();
}
