/**
 * What the `potion` server function does with each request (docs/POTION-PLAN.md section 6), apart from checking who is
 * asking and how often (supabase/functions/potion/handler.ts). The preview runs this too, with memoryServices.ts.
 *
 *   load        the pupil's shop worked out to now, and the question being asked (a batch is made if there is none)
 *   act         buys done between answers, then (if sent) one answer marked here; the next question comes back
 *   guide-seen  the guided first go is done (it follows the pupil to any device)
 *
 * Questions come from the pupil's maths focus, made and kept on the server (way A); only what to show is sent.
 */
import { otherSubject } from '../literacy/visit';
import type { FactAnswer } from '../maths/leitner';
import { focusKey } from '../maths/focus';
import { endIfWrong, makeRunQuestions, publicQuestion, seededRandom, type MathsContext, type PublicQuestion } from '../maths/serverQuestions';
import { nzDate } from '../kit/dayArc';
import { CAULDRON_EACH, QUESTION_BATCH, RARE_AHEAD, ALL_BUBBLES, CLOVER_ANSWERS, FAST_MAX, GAME_BUBBLES, type GameBubble, LUCKY_MAX, STREAK_MAX, STREAK_STAY } from './config';
import { weekId, advance, chanceCharm, specialBoost, starBoost, shinyOdds, crazySchedule, newShop, parseActions, parseShop, rareSchedule, specialSchedule, type CrazySpell, type Shop } from './engine';
import { endPause, freeUntilOf, takeTurn, type Batch, type Kept } from './server';

/** What is saved for a pupil: the kept turn state plus the guide flag. */
export interface Saved extends Kept {
  guideSeen: boolean;
}

export interface PotionServices {
  now(): number;
  /** Random bytes as hex text (a batch's seed). */
  randomHex(bytes: number): string;
  /** Is the game on for this pupil's class? Null if it can't be read. */
  settings(player: string): Promise<{ enabled: boolean } | null>;
  /** The pupil's saved shop, null if they've never played, 'busy' if the database can't be reached. */
  load(player: string): Promise<Saved | null | 'busy'>;
  /** Saves only if `version` still matches (0 = first save). False if it moved on; 'busy' if it couldn't be reached. */
  save(player: string, version: number, saved: Saved): Promise<boolean | 'busy'>;
  /** The pupil's maths records, the class's question settings and their focus (null if they can't be read). */
  maths(player: string): Promise<MathsContext | null>;
  /** Adds answers to the pupil's maths records (sent twice, counted once, by `once`). Never throws. */
  recordAnswers(player: string, once: string, answers: FactAnswer[]): Promise<void>;
  /** Gives hub points (once per `once`, inside the daily cap). A failure is only logged. */
  awardPoints(player: string, points: number, once: string): Promise<void>;
  /** The pupil's achievement counts changed. A failure is only logged. */
  progressChanged(player: string): Promise<void>;
  /**
   * The class cauldron (docs/plans/potion-more/PLAN.md): right answers the pupil's class (a teacher: the first class they
   * teach) has put in this week, and how many pupils it has. Null if there's no class or it can't be read.
   */
  classCauldron(player: string, week: string): Promise<{ filled: number; members: number } | null>;
}

/** The class cauldron as the pupil sees it: this week's right answers, the goal, and whether its prize is taken. */
export interface CauldronView {
  filled: number;
  goal: number;
  claimed: boolean;
}

async function cauldronOf(services: PotionServices, player: string, shop: Shop, day: string): Promise<CauldronView | null> {
  const week = weekId(day);
  const c = await services.classCauldron(player, week);
  if (!c) return null;
  return { filled: c.filled, goal: CAULDRON_EACH * Math.max(1, c.members), claimed: shop.cauldronWeek === week };
}

/** The pupil's view of their shop: everything but the questions' answers. */
export interface ShopView {
  shop: Shop;
  version: number;
  question: PublicQuestion;
  /** Server time when this was worked out (the browser animates from it). */
  serverNow: number;
  rightToday: number;
  /** Rare bubbles floating up soon (server time, ms) and which each is; popped ones are left out. */
  rares: { at: number; tier: number; shiny?: true }[];
  /** Lucky and rush bubbles floating up soon (server time, ms); popped ones are left out. */
  luckies: number[];
  rushes: number[];
  /** Fast fingers bubbles floating up soon (server time, ms); popped ones are left out. */
  fasts: number[];
  /** Fast fingers running, or over and waiting for its question (`until`: game time it ends). */
  fast: { until: number; asked: boolean } | null;
  /** Game bubbles floating up soon, by kind (server time, ms); popped ones are left out. */
  games: Partial<Record<GameBubble['id'], number[]>>;
  /** A game bubble's game open now (its score is still to send), or null. */
  game: GameBubble['id'] | null;
  /** Right answers still to pay double. */
  lucky: number;
  /** Right answers in a row now, and the streak bubble floating (if one is). */
  streak: number;
  streakBubble: { at: number; size: number } | null;
  /** Rare bubbles caught by a bubble burst still waiting for their questions (after the one asked now). */
  queued: number;
  /** Is the popped rare bubble (`rare`) a shiny one? */
  rareShiny: boolean;
  /** Ms paused in all: bubble times (rares, crazies, luckies, rushes, crazy spells, the streak bubble) are game time, server time − this. */
  paused: number;
  /** Crazy bubbles floating up soon (server time, ms); popped ones are left out. */
  crazies: number[];
  /** Crazy spells running (or just ended): bubbles come `level` times as often from `from` to `until`. */
  crazy: CrazySpell[];
  /** A popped rare bubble whose question is still to answer (its prize comes with a right one), or null. */
  rare: number | null;
  /** Slow speed doesn't stop before this (ms, server time): the end of a day with all its right answers done. 0 if none. */
  freeUntil: number;
  guideSeen: boolean;
}

export interface Result {
  status: number;
  body: Record<string, unknown>;
}

const BUSY: Result = { status: 503, body: { error: 'The potion shop is busy just now. Try again in a moment.' } };

export const unplayed = (at: number): Saved => ({
  shop: newShop(at),
  version: 0,
  batch: null,
  slot: 0,
  askedAt: at,
  day: nzDate(new Date(at)),
  rightToday: 0,
  rareSeed: '',
  rareTaken: -1,
  crazy: [],
  crazyTaken: -1,
  rare: null,
  rareQueue: [],
  luckyTaken: -1,
  rushTaken: -1,
  fastTaken: -1,
  fast: null,
  gamesTaken: {},
  game: null,
  lucky: 0,
  streak: 0,
  streakBubble: null,
  paused: 0,
  openAt: 0,
  guideSeen: false,
});

/** Reads a saved row safely (the database keeps it as jsonb). */
export function parseSaved(raw: unknown, version: number, at: number): Saved {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const b = r.batch as Batch | null | undefined;
  const batch = b && typeof b.seed === 'string' && Array.isArray(b.list) ? { seed: b.seed, list: b.list, ...(typeof b.focus === 'string' ? { focus: b.focus } : {}) } : null;
  return {
    shop: parseShop(r.shop, at),
    version,
    batch,
    slot: Number.isInteger(r.slot) && (r.slot as number) >= 0 ? (r.slot as number) : 0,
    askedAt: typeof r.askedAt === 'number' && Number.isFinite(r.askedAt) ? r.askedAt : at,
    day: typeof r.day === 'string' ? r.day : nzDate(new Date(at)),
    rightToday: Number.isInteger(r.rightToday) && (r.rightToday as number) >= 0 ? (r.rightToday as number) : 0,
    rareSeed: typeof r.rareSeed === 'string' ? r.rareSeed : '',
    rareTaken: Number.isInteger(r.rareTaken) ? (r.rareTaken as number) : -1,
    crazy: spellsOf(r.crazy),
    crazyTaken: Number.isInteger(r.crazyTaken) ? (r.crazyTaken as number) : -1,
    rare: rareOf(r.rare),
    rareQueue: (Array.isArray(r.rareQueue) ? r.rareQueue : []).map((q) => rareOf({ ...(q as object), slot: 0 })).filter((q): q is NonNullable<Saved['rare']> => !!q).map(({ tier, shiny, twin }) => ({ tier, ...(shiny ? { shiny: true } : {}), ...(twin ? { twin: true } : {}) })).slice(0, 40),
    luckyTaken: Number.isInteger(r.luckyTaken) ? (r.luckyTaken as number) : -1,
    rushTaken: Number.isInteger(r.rushTaken) ? (r.rushTaken as number) : -1,
    fastTaken: Number.isInteger(r.fastTaken) ? (r.fastTaken as number) : -1,
    fast: fastOf(r.fast),
    gamesTaken: Object.fromEntries(GAME_BUBBLES.map((g) => [g.id, Number.isInteger((r.gamesTaken as Record<string, unknown> | undefined)?.[g.id]) ? ((r.gamesTaken as Record<string, number>)[g.id]) : -1])),
    game: gameOf(r.game),
    lucky: Number.isInteger(r.lucky) ? Math.max(0, Math.min(Math.max(LUCKY_MAX, 3 * Math.max(...CLOVER_ANSWERS)), r.lucky as number)) : 0,
    streak: Number.isInteger(r.streak) && (r.streak as number) >= 0 ? Math.min(100_000, r.streak as number) : 0,
    streakBubble: streakOf(r.streakBubble),
    paused: typeof r.paused === 'number' && Number.isFinite(r.paused) && r.paused >= 0 ? r.paused : 0,
    openAt: typeof r.openAt === 'number' && Number.isFinite(r.openAt) && r.openAt >= 0 ? r.openAt : 0,
    guideSeen: r.guideSeen === true,
  };
}

/** Saved crazy spells, read safely (at most 4). */
function spellsOf(raw: unknown): CrazySpell[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((s): s is CrazySpell => !!s && typeof s === 'object' && [s.from, s.until, s.level].every((v) => typeof v === 'number' && Number.isFinite(v)))
    .map((s) => ({ from: s.from, until: s.until, level: Math.max(1, Math.min(16, Math.round(s.level))) }))
    .slice(-4);
}

/** A saved open game, read safely. */
function gameOf(raw: unknown): Saved['game'] {
  const g = raw as { kind?: unknown; until?: unknown } | null | undefined;
  return g && GAME_BUBBLES.some((x) => x.id === g.kind) && typeof g.until === 'number' && Number.isFinite(g.until) ? { kind: g.kind as GameBubble['id'], until: g.until } : null;
}

/** A saved fast fingers, read safely. */
function fastOf(raw: unknown): Saved['fast'] {
  const f = raw as { until?: unknown; slot?: unknown; bubbles?: unknown } | null | undefined;
  if (!f || typeof f.until !== 'number' || !Number.isFinite(f.until)) return null;
  return { until: f.until, ...(Number.isInteger(f.slot) ? { slot: f.slot as number, bubbles: Number.isInteger(f.bubbles) ? Math.max(0, Math.min(FAST_MAX, f.bubbles as number)) : 0 } : {}) };
}

/** A saved streak bubble, read safely. */
function streakOf(raw: unknown): Saved['streakBubble'] {
  const s = raw as { at?: unknown; size?: unknown } | null | undefined;
  return s && typeof s.at === 'number' && Number.isFinite(s.at) && Number.isInteger(s.size) ? { at: s.at, size: Math.max(0, Math.min(STREAK_MAX * 100, s.size as number)) } : null;
}

/** A saved rare bubble, read safely. */
function rareOf(raw: unknown): Saved['rare'] {
  const r = raw as { tier?: unknown; slot?: unknown; shiny?: unknown; twin?: unknown } | null | undefined;
  if (!r || typeof r !== 'object' || !Number.isInteger(r.tier) || !ALL_BUBBLES[r.tier as number] || !Number.isInteger(r.slot)) return null;
  return { tier: r.tier as number, slot: r.slot as number, ...(r.shiny === true ? { shiny: true } : {}), ...(r.twin === true ? { twin: true } : {}) };
}

/** The saved row without its version (what goes in the jsonb column). */
export const toRow = (s: Saved) => ({
  shop: s.shop, batch: s.batch, slot: s.slot, askedAt: s.askedAt, day: s.day, rightToday: s.rightToday, rareSeed: s.rareSeed, rareTaken: s.rareTaken, crazy: s.crazy, crazyTaken: s.crazyTaken, rare: s.rare, rareQueue: s.rareQueue,
  luckyTaken: s.luckyTaken, rushTaken: s.rushTaken, fastTaken: s.fastTaken, fast: s.fast, gamesTaken: s.gamesTaken, game: s.game, lucky: s.lucky, streak: s.streak, streakBubble: s.streakBubble, paused: s.paused, openAt: s.openAt, guideSeen: s.guideSeen,
});

async function newBatch(services: PotionServices, player: string, known?: MathsContext): Promise<Batch | null> {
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
async function freshBatch(services: PotionServices, player: string, had: Batch | null, slot: number): Promise<Batch | null | 'keep'> {
  const context = await services.maths(player);
  if (!context) return had && slot < had.list.length ? 'keep' : null;
  // Only a literacy focus makes its own pack (shared/literacy): a batch of the other subject is left.
  if (had && slot < had.list.length && had.focus === focusKey(context.focus) && !otherSubject(had.list, !!context.focus?.makePack)) return 'keep';
  return newBatch(services, player, context);
}

const view = (saved: Saved, version: number, now: number): ShopView => gameView(saved, version, now, now - saved.paused);

const gameView = (saved: Saved, version: number, now: number, gnow: number): ShopView => ({
  shop: saved.shop,
  version,
  question: publicQuestion((saved.batch as Batch).list[saved.slot], saved.slot),
  serverNow: now,
  rightToday: saved.day === nzDate(new Date(now)) ? saved.rightToday : 0,
  freeUntil: freeUntilOf(saved),
  rares: rareSchedule(saved.rareSeed, gnow, gnow + RARE_AHEAD * 1000, saved.rareTaken, saved.crazy, chanceCharm(saved.shop, 'rare'), shinyOdds(saved.shop), starBoost(saved.shop)),
  queued: saved.rareQueue.length,
  crazies: crazySchedule(saved.rareSeed, gnow, gnow + RARE_AHEAD * 1000, saved.crazyTaken, chanceCharm(saved.shop, 'crazy')),
  crazy: saved.crazy.filter((s) => s.until > gnow),
  rare: saved.rare && saved.rare.slot === saved.slot ? saved.rare.tier : null,
  rareShiny: !!saved.rare && saved.rare.slot === saved.slot && saved.rare.shiny === true,
  luckies: specialSchedule(saved.rareSeed, 'lucky', gnow, gnow + RARE_AHEAD * 1000, saved.luckyTaken, chanceCharm(saved.shop, 'lucky')),
  rushes: specialSchedule(saved.rareSeed, 'rush', gnow, gnow + RARE_AHEAD * 1000, saved.rushTaken, specialBoost(saved.shop, 'rush')),
  games: Object.fromEntries(GAME_BUBBLES.map((g) => [g.id, specialSchedule(saved.rareSeed, g.id, gnow, gnow + RARE_AHEAD * 1000, saved.gamesTaken[g.id] ?? -1, specialBoost(saved.shop, g.id))])),
  game: saved.game && saved.game.until >= now ? saved.game.kind : null,
  fasts: specialSchedule(saved.rareSeed, 'fast', gnow, gnow + RARE_AHEAD * 1000, saved.fastTaken),
  fast: saved.fast && (saved.fast.slot === undefined ? gnow <= saved.fast.until + 5 * 60_000 : saved.fast.slot === saved.slot) ? { until: saved.fast.until, asked: saved.fast.slot !== undefined } : null,
  lucky: saved.lucky,
  streak: saved.streak,
  streakBubble: saved.streakBubble && gnow - saved.streakBubble.at <= STREAK_STAY * 1000 ? saved.streakBubble : null,
  paused: saved.paused,
  guideSeen: saved.guideSeen,
});

export async function handlePotion(services: PotionServices, player: string, body: Record<string, unknown>): Promise<Result> {
  const settings = await services.settings(player);
  if (!settings) return BUSY;
  if (!settings.enabled) return { status: 403, body: { error: 'Potion Shop is not switched on for your class.', code: 'game-off' } };

  const now = services.now();
  const loaded = await services.load(player);
  if (loaded === 'busy') return BUSY;
  const loadedOrNew = loaded ?? unplayed(now);
  // Every pupil gets their own secret for rare bubbles the first time the server sees them without one.
  const had: Saved = loadedOrNew.rareSeed ? loadedOrNew : { ...loadedOrNew, rareSeed: services.randomHex(12) };

  /** Saves and replies with the pupil's view, or says the shop moved on (another tab) with the fresh one. */
  const saveAndView = async (next: Saved, extra: Record<string, unknown> = {}): Promise<Result | 'moved'> => {
    const ok = await services.save(player, had.version, next);
    if (ok === 'busy') return BUSY;
    if (!ok) return 'moved';
    return { status: 200, body: { ...view(next, had.version + 1, now), ...extra } };
  };
  const moved = (): Result => ({ status: 409, body: { error: 'Your shop is open somewhere else too. Showing the newest.', code: 'moved' } });

  if (body.type === 'load' || body.type === 'guide-seen') {
    // Opening the page ends any pause left from a question open when it closed.
    const unpaused = endPause(had, now, freeUntilOf(had));
    let next: Saved = { ...unpaused, shop: advance(unpaused.shop, now, freeUntilOf(had)), guideSeen: had.guideSeen || body.type === 'guide-seen' };
    const batch = await freshBatch(services, player, next.batch, next.slot);
    if (!batch) return BUSY;
    if (batch !== 'keep') {
      // A popped rare bubble or fast fingers still waiting for its question moves on to the new batch's first one.
      const rare = next.rare && next.rare.slot === next.slot ? { ...next.rare, slot: 0 } : next.rare;
      const fast = next.fast && next.fast.slot === next.slot ? { ...next.fast, slot: 0 } : next.fast;
      next = { ...next, batch, slot: 0, askedAt: now, ...(next.batch && otherSubject(next.batch.list, !!batch.list[0]?.literacy) ? { rare, fast } : {}) };
    }
    // What the shop sold while the pupil was away (shown as "While you were away ...").
    const awayCoins = had.version > 0 ? Math.max(0, next.shop.coins - had.shop.coins) : 0;
    const cauldron = await cauldronOf(services, player, next.shop, nzDate(new Date(now)));
    const r = await saveAndView(next, { awayCoins, cauldron });
    // Two loads at once (a second tab opening, or a page drawn twice): the other one saved first, so show what it saved.
    if (r === 'moved' && !body.again) return handlePotion(services, player, { ...body, again: true });
    return r === 'moved' ? moved() : r;
  }

  if (body.type === 'act') {
    if (body.version !== had.version) return { status: 409, body: { error: 'Your shop changed somewhere else. Showing the newest.', code: 'moved' } };
    const actions = parseActions(body.actions);
    const a = body.answer as Record<string, unknown> | undefined;
    const answer =
      a === undefined
        ? undefined
        : Number.isInteger(a?.slot) && typeof a?.value === 'number' && Number.isFinite(a.value) && Math.abs(a.value) <= 1e9
          ? { slot: a.slot as number, value: a.value as number }
          : null;
    if (!actions || answer === null) return { status: 400, body: { error: "That couldn't be read." } };
    // Taking the class cauldron's prize: only once the class has really filled it this week (by the database's count).
    const claimAsked = body.cauldron === true && answer === undefined;
    const cauldronNow = claimAsked ? await cauldronOf(services, player, had.shop, nzDate(new Date(now))) : null;
    const cauldron = !!cauldronNow && !cauldronNow.claimed && cauldronNow.filled >= cauldronNow.goal;

    const turn = takeTurn(had, { actions, answer, wizard: body.wizard === true && answer !== undefined, open: body.open === true && answer === undefined, rareAt: body.open === true && answer === undefined && Number.isFinite(body.rareAt) ? (body.rareAt as number) : undefined, close: body.close === true && answer === undefined, crazyAt: numberOr(body.crazyAt, answer), luckyAt: numberOr(body.luckyAt, answer), rushAt: numberOr(body.rushAt, answer), fastAt: numberOr(body.fastAt, answer), catchAt: numberOr(body.catchAt, answer), fastBubbles: body.open === true ? numberOr(body.fastBubbles, answer) : undefined, gameAt: gameOfBody(body.gameAt, answer), gameEnd: scoreOfBody(body.gameEnd, answer), streakAt: numberOr(body.streakAt, answer), burst: body.burst === true && answer === undefined, call: body.call === true && answer === undefined, cauldron, golden: body.golden === true && answer === undefined }, now, nzDate(new Date(now)));
    if (!turn.ok && turn.why === 'day-full') return { status: 429, body: { error: 'That’s 100 right answers today, the most for one day. Your shop keeps selling: come back tomorrow!', code: 'day-full' } };
    if (!turn.ok) return { status: 409, body: { error: 'That question has already been answered. Here is the next one.', code: 'moved' } };
    let next: Saved = { ...had, ...turn.kept };
    const batchSeed = had.batch?.seed;
    if (turn.needsBatch) {
      const batch = await newBatch(services, player);
      if (!batch) return BUSY;
      next = { ...next, batch, slot: 0, askedAt: now };
    }
    const r = await saveAndView(next, {
      done: turn.done,
      ...(turn.marked ? { marked: { correct: turn.marked.correct, answer: turn.marked.answer, quick: turn.marked.quick, ...endIfWrong(had.batch?.list[had.slot], turn.marked.correct), ...(turn.marked.wizard !== undefined ? { wizard: turn.marked.wizard } : {}), ...(turn.marked.rare !== undefined ? { rare: turn.marked.rare } : {}), ...(turn.marked.rares !== undefined ? { rares: turn.marked.rares } : {}), ...(turn.marked.lucky !== undefined ? { lucky: turn.marked.lucky } : {}), ...(turn.marked.fast !== undefined ? { fast: turn.marked.fast, fastBubbles: turn.marked.fastBubbles } : {}), ...(turn.marked.shower !== undefined ? { shower: turn.marked.shower } : {}) } } : {}),
      ...(turn.found ? { found: turn.found } : {}),
      ...(turn.crazy ? { crazyPop: turn.crazy } : {}),
      ...(turn.luckyPop ? { luckyPop: turn.luckyPop } : {}),
      ...(turn.rushPop ? { rushPop: turn.rushPop } : {}),
      ...(turn.fastPop ? { fastPop: turn.fastPop } : {}),
      ...(turn.gamePop ? { gamePop: turn.gamePop } : {}),
      ...(turn.gamePaid ? { gamePaid: turn.gamePaid } : {}),
      ...(turn.hatched !== undefined ? { hatched: turn.hatched } : {}),
      ...(turn.streakPop ? { streakPop: turn.streakPop } : {}),
      ...(turn.burstPop ? { burstPop: turn.burstPop } : {}),
      ...(turn.orderReady !== undefined ? { orderReady: turn.orderReady } : {}),
      ...(turn.giftPaid ? { giftPaid: turn.giftPaid } : {}),
      ...(turn.petGrew ? { petGrew: turn.petGrew } : {}),
      ...(turn.cauldronPaid ? { cauldronPaid: turn.cauldronPaid } : {}),
      ...(turn.goldenPop ? { goldenPop: turn.goldenPop } : {}),
      ...(turn.twin ? { twin: true } : {}),
      ...(cauldronNow ? { cauldron: { ...cauldronNow, claimed: cauldronNow.claimed || !!turn.cauldronPaid } } : {}),
    });
    if (r === 'moved') return moved();
    if (r.status !== 200) return r;

    // Saved: now the extras, which never undo the save.
    if (turn.marked && batchSeed) {
      const m = turn.marked;
      const fact: FactAnswer = { key: m.key, correct: m.correct, ms: m.ms, at: now, ...(m.correct ? {} : { given: m.given }) };
      await services.recordAnswers(player, `${batchSeed}:${had.slot}`, [fact]);
    }
    for (const award of turn.awards) await services.awardPoints(player, award.points, award.once);
    if (turn.countsChanged || turn.awards.length) await services.progressChanged(player);
    return r;
  }

  return { status: 400, body: { error: "That couldn't be read." } };
}

/** A game bubble popped, from the request: { kind, at }. */
function gameOfBody(v: unknown, answer: unknown): { kind: GameBubble['id']; at: number } | undefined {
  const g = v as { kind?: unknown; at?: unknown } | null | undefined;
  return answer === undefined && g && GAME_BUBBLES.some((x) => x.id === g.kind) && typeof g.at === 'number' && Number.isFinite(g.at) ? { kind: g.kind as GameBubble['id'], at: g.at } : undefined;
}

/** A game's score, from the request: { kind, score }. */
function scoreOfBody(v: unknown, answer: unknown): { kind: GameBubble['id']; score: number } | undefined {
  const g = v as { kind?: unknown; score?: unknown } | null | undefined;
  return answer === undefined && g && GAME_BUBBLES.some((x) => x.id === g.kind) && typeof g.score === 'number' && Number.isFinite(g.score) ? { kind: g.kind as GameBubble['id'], score: g.score } : undefined;
}

/** A bubble's time (ms) from the request, only when there is no answer with it. */
function numberOr(v: unknown, answer: unknown): number | undefined {
  return answer === undefined && typeof v === 'number' && Number.isFinite(v) ? v : undefined;
}
