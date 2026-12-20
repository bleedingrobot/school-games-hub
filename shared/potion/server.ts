/**
 * Potion Shop on the server (docs/POTION-PLAN.md section 6): one pure function, `takeTurn`, that the `potion` server
 * function runs for every request. The server is the boss: it works the shop out to its own clock, does the pupil's
 * buys in order (refusing any it can't afford), marks the answer against the question it made and kept, and says which
 * hub points are due. The browser only animates the same rules between replies.
 */
import { markQuestion, sameAnswer } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { nzDate } from '../kit/dayArc';
import { ALL_BUBBLES, CAULDRON_SECONDS, DAWN_FROM_ODDS, GOLDEN_SECONDS, RARE_BUBBLES, SHOWER_BURSTS, SHOWER_EVERY, TWIN_ODDS, GAME_BUBBLES, PET_LEVELS, GAME_LIMIT_SECONDS, PETS, type GameBubble, FAST_MAX, FAST_PER_SECOND, LUCKY_MAX, PAUSE_MAX, RARE_EVERY, RIGHT_PER_DAY, MAKERS, POINTS, STREAK_STAY, TOO_QUICK_MS } from './config';
import { drawFrom, sunHas, dayOrders, giftPrize, petLevel, schoolDayBefore, secondsPrize, weekId, addCoins, advance, eggWarmth, fastSeconds, specialBoost, starBoost, streakEvery, bubbleStay, burstWait, callReady, callWizard, shieldKeeps, crazySeconds, crazyStart, luckyAnswers, netReady, rareStay, shinyOdds, NET_SECONDS, LONGEST_STAY, chanceCharm, applyActions, bookCount, burstOf, crazyChance, crazyLevelAt, fastPrize, findBubble, gamePrize, popCrazy, popRush, rareAnswer, rareChance, rareHere, rareOpen, rareTier, RARE_STEP_MS, shinyAt, specialAt, streakPrize, timesFound, type CrazySpell, rightAnswer, wizardAnswer, wizardHere, type Shop, type ShopAction } from './engine';

/** A batch of questions the server made, with the seed they were made from (kept where pupils can't read it). */
export interface Batch {
  seed: string;
  list: Question[];
  /** focusKey of the maths focus the batch was made from: opening the game makes a new batch when the focus changed. */
  focus?: string;
}

/** Everything the server keeps for one pupil (one `potion_shops` row). */
export interface Kept {
  shop: Shop;
  /** Saves land only if this still matches (0 = never saved). */
  version: number;
  batch: Batch | null;
  /** The question being asked now (an index into batch.list). */
  slot: number;
  /** When that question was sent (ms, server time). */
  askedAt: number;
  /** The NZ day rightToday counts. */
  day: string;
  rightToday: number;
  /** The pupil's secret for rolling rare bubbles (made once by the server, never sent to the browser). */
  rareSeed: string;
  /** The last rare-bubble chance popped (rareChance), so each one can be popped once only. */
  rareTaken: number;
  /** Crazy spells (crazy bubbles popped) still running or just ended: they set how often rare bubbles come. */
  crazy: CrazySpell[];
  /** The last crazy-bubble chance popped (crazyChance), so each one can be popped once only. */
  crazyTaken: number;
  /** A popped rare bubble (ALL_BUBBLES index) and the question it was popped for: its prize comes with a right answer. */
  rare: { tier: number; slot: number; shiny?: boolean; twin?: boolean } | null;
  /** Rare bubbles caught by a bubble burst, waiting for their questions (each next question is one of them). */
  rareQueue: { tier: number; shiny?: boolean; twin?: boolean }[];
  /** The last lucky-bubble and rush-bubble chances popped (crazyChance), so each can be popped once only. */
  luckyTaken: number;
  rushTaken: number;
  /** The last fast fingers chance popped (crazyChance), so each can be popped once only. */
  fastTaken: number;
  /**
   * Fast fingers running or just ended: when it ends (game time), and once time is up the question that pays for it
   * (`slot`) and the ordinary bubbles popped (at most FAST_PER_SECOND a second).
   */
  fast: { until: number; slot?: number; bubbles?: number } | null;
  /** Game bubbles: the last chance popped of each kind (crazyChance), so each can be popped once only. */
  gamesTaken: Partial<Record<GameBubble['id'], number>>;
  /** A game bubble open now: which, and until when its score is taken (server time). */
  game: { kind: GameBubble['id']; until: number } | null;
  /** Right answers still to pay double (lucky bubbles popped). */
  lucky: number;
  /** Right answers in a row now (a wrong one starts again; too-quick ones don't count either way). */
  streak: number;
  /** A streak bubble floating now: when it came (ms, server time) and the streak it was for. */
  streakBubble: { at: number; size: number } | null;
  /**
   * The pause: ms of question time paused in all, and when the open question was opened (0 if none). Bubbles, crazy spells
   * and the streak bubble run on game time (server time − paused); the wizard and rushes are moved on by each pause.
   */
  paused: number;
  openAt: number;
}

/**
 * Ends the pause of an open question at `now` (at most PAUSE_MAX s): game time moves on less, the wizard and a rush wait.
 * A rush running when the question opened stops at that moment and carries on once the pause is over, so the paused time
 * sells at the usual speed, not the rush's (before 14 Dec 2026 it sold at rush speed AND the rush was made longer).
 */
export function endPause<K extends Pick<Kept, 'paused' | 'openAt' | 'shop'>>(kept: K, now: number, freeUntil = 0): K {
  if (!kept.openAt) return kept;
  const d = Math.min(PAUSE_MAX * 1000, Math.max(0, now - kept.openAt));
  let s = kept.shop;
  const rushing = s.rushUntil > kept.openAt;
  // The rush's part before the question opened is sold first, at rush speed.
  if (rushing && s.rushFrom < kept.openAt && s.at < kept.openAt) s = advance(s, kept.openAt, freeUntil);
  const shop = {
    ...s,
    owned: [...s.owned],
    wizardAt: s.wizardAt + d,
    ...(rushing ? { rushFrom: Math.max(s.rushFrom, kept.openAt) + d, rushUntil: s.rushUntil + d } : {}),
  };
  return { ...kept, shop, paused: kept.paused + d, openAt: 0 };
}

export interface TurnInput {
  actions: ShopAction[];
  answer?: { slot: number; value: number };
  /** The pupil took the wizard's challenge: counts only while the wizard is really there (by the server's clock). */
  wizard?: boolean;
  /**
   * The pupil popped a bubble and the question is on screen now (sent with no answer): its clock starts here, so the
   * time spent looking round the shop first doesn't count as thinking time in their maths records.
   */
  open?: boolean;
  /** With `open`: the pupil popped the rare bubble that floated up at this time (ms, from the list the server sent). */
  rareAt?: number;
  /** The pupil popped the crazy bubble that floated up at this time (ms, from the list the server sent). */
  crazyAt?: number;
  /** The pupil popped a lucky bubble / rush bubble / the streak bubble that floated up at this time (ms). */
  luckyAt?: number;
  rushAt?: number;
  streakAt?: number;
  /** The pupil popped a fast fingers bubble that floated up at this time (ms). */
  fastAt?: number;
  /** Fast fingers: a rare bubble tapped open (FAST_TAPS taps) at this time (ms): into the Bubble Book, paid by the end question. */
  catchAt?: number;
  /** A game bubble popped: which kind and when it floated up (ms). */
  gameAt?: { kind: GameBubble['id']; at: number };
  /** A game bubble's game is over: its score (what it means is in GAME_BUBBLES). */
  gameEnd?: { kind: GameBubble['id']; score: number };
  /** With `open`, once fast fingers time is up: how many ordinary bubbles were popped. */
  fastBubbles?: number;
  /** The question was closed without an answer (the pause ends). */
  close?: boolean;
  /** The bubble burst spell: pop every bubble floating now (sent with no answer). */
  burst?: boolean;
  /** The Wizard's call: the wizard comes now (once a day, sent with no answer). */
  call?: boolean;
  /** The class cauldron's prize is taken: sent only once the caller has checked the class filled it this week. */
  cauldron?: boolean;
  /** Golden hour (a sunstone spell): 10 minutes of everything ×3, once a NZ day (sent with no answer). */
  golden?: boolean;
}

export interface Award {
  points: number;
  once: string;
}

export type TurnResult =
  | { ok: false; why: 'wrong-slot' | 'no-question' | 'day-full' }
  | {
      ok: true;
      kept: Kept;
      /** How many of the actions were done (the rest were refused, in order). */
      done: number;
      marked?: { correct: boolean; answer: number; key: string; quick: boolean; given: number; ms: number; wizard?: number; rare?: number; rares?: number; lucky?: number; fast?: number; fastBubbles?: number; shower?: number };
      /** A crazy bubble was popped this turn: how many times as often bubbles come now. */
      crazy?: number;
      /** A lucky bubble was popped this turn: right answers now waiting to pay double. */
      luckyPop?: number;
      /** A rush bubble was popped this turn: seconds of rush now. */
      rushPop?: number;
      /** A fast fingers bubble was popped this turn: seconds of popping. */
      fastPop?: number;
      /** A game bubble was popped this turn (its game opens; the egg lands in the nest). */
      gamePop?: GameBubble['id'];
      /** A game bubble's game paid this turn: its kind, score and coins. */
      gamePaid?: { kind: GameBubble['id']; score: number; coins: number };
      /** A Dragon egg hatched this turn: the PETS index. */
      hatched?: number;
      /** A customer's order was finished this turn: which order (index in today's list) and the coins tipped. */
      orderReady?: number;
      /** The daily gift came with this turn's right answer: school days in a row and its coins. */
      giftPaid?: { run: number; coins: number };
      /** A pet went up a level this turn: the PETS index and its new level (PET_LEVELS.length = grown). */
      petGrew?: { pet: number; level: number };
      /** The class cauldron's prize was taken this turn: its coins. */
      cauldronPaid?: number;
      /** Golden hour started this turn: seconds of ×3. */
      goldenPop?: number;
      /** A rare bubble caught this turn came as a pair (Twin bubbles). */
      twin?: boolean;
      /** The streak bubble was popped this turn: its coins. */
      streakPop?: number;
      /** A bubble burst this turn: how many bubbles it popped, and the rare ones it caught for the book. */
      burstPop?: { popped: number; rares: { tier: number; first: boolean; shiny?: boolean }[] };
      /** A rare bubble was popped this turn and went in the book (`first`: the first one of its kind ever; `shiny` a shiny one). */
      found?: { tier: number; first: boolean; shiny?: boolean };
      awards: Award[];
      /** The pupil's achievement counts may have changed (kinds, new shops, best shop). */
      countsChanged: boolean;
      /** The questions are used up: the caller makes a new batch. */
      needsBatch: boolean;
    };

/** When an NZ day ('2026-11-30') ends, in ms: the first moment of the next day (NZ is 12 or 13 hours ahead of UTC). */
export function nzDayEnd(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  const next = Date.UTC(y, m - 1, d + 1);
  if (!Number.isFinite(next)) return 0;
  const early = next - 13 * 3600_000;
  return nzDate(new Date(early)) === day ? next - 12 * 3600_000 : early;
}

/**
 * Until when the shop keeps selling at slow speed without using up its 8 hours: the end of a day the pupil got all their
 * right answers in (they can't answer to wake it until tomorrow). 0 on any other day.
 */
export const freeUntilOf = (kept: Pick<Kept, 'day' | 'rightToday'>): number => (kept.rightToday >= RIGHT_PER_DAY ? nzDayEnd(kept.day) : 0);

/** Most time one answer is kept at (the shared records keep at most two minutes too). */
const MAX_MS = 120_000;
/** The "make a million in one shop" achievement measure crosses here. */
const MILLION = 1_000_000;

/**
 * One request. `now` is the server's clock (ms) and `day` its NZ day. The shop is worked out to now first, then the
 * actions are done, then the answer (if any) is marked: a right one brings its burst and magic, unless it came back
 * quicker than TOO_QUICK_MS after the question was sent (counted, but no coins).
 */
export function takeTurn(given: Kept, input: TurnInput, now: number, day: string): TurnResult {
  const before = given.shop;
  // An answer, a close or a new question ends the pause of the question that was open.
  const kept = input.answer || input.close || input.open ? endPause(given, now, freeUntilOf(given)) : given;
  /** Game time: the bubbles' clock, which stood still while questions were open. */
  const gnow = now - kept.paused;
  // Still paused (a buy from the makers drawer, say): a rush waits, so the time since the question opened sells at the usual speed.
  const rushWaits = kept.openAt > 0 && kept.shop.rushUntil > kept.openAt;
  const worked = advance(rushWaits ? { ...kept.shop, rushUntil: Math.max(kept.shop.rushFrom, kept.openAt) } : kept.shop, now, freeUntilOf(kept));
  let shop = rushWaits ? { ...worked, rushFrom: kept.shop.rushFrom, rushUntil: kept.shop.rushUntil } : worked;
  const acted = applyActions(shop, input.actions);
  shop = acted.shop;
  // Customer orders: a fresh three each NZ day, made from the pupil's secret (docs/plans/potion-more/PLAN.md).
  if (shop.orders?.day !== day) shop = { ...shop, owned: [...shop.owned], orders: dayOrders(kept.rareSeed, day, shop) };
  // Class cauldron: the caller checked the class filled it; its prize once a week.
  let cauldronPaid: number | undefined;
  if (input.cauldron && !input.answer && shop.cauldronWeek !== weekId(day)) {
    cauldronPaid = secondsPrize(shop, CAULDRON_SECONDS) * (sunHas(shop, 'classhero') ? 2 : 1);
    shop = { ...addCoins(shop, cauldronPaid), cauldronWeek: weekId(day) };
  }
  // Golden hour: a rush of GOLDEN_SECONDS (on top of any rush running), once a day.
  let goldenPop: number | undefined;
  if (input.golden && !input.answer && sunHas(shop, 'golden') && shop.goldenDay !== day) {
    const running = shop.rushUntil > now;
    shop = { ...shop, owned: [...shop.owned], rushFrom: running ? shop.rushFrom : now, rushUntil: Math.max(now, shop.rushUntil) + GOLDEN_SECONDS * 1000, goldenDay: day };
    goldenPop = (shop.rushUntil - now) / 1000;
  }
  let twin: boolean | undefined;
  let rightToday = kept.day === day ? kept.rightToday : 0;
  let slot = kept.slot;
  let askedAt = kept.askedAt;
  let rare = kept.rare;
  let rareTaken = kept.rareTaken;
  let crazy = kept.crazy;
  let crazyTaken = kept.crazyTaken;
  let luckyTaken = kept.luckyTaken;
  let rushTaken = kept.rushTaken;
  let fastTaken = kept.fastTaken ?? -1;
  let fast = kept.fast ?? null;
  let fastPop: number | undefined;
  let lucky = kept.lucky;
  let streak = kept.streak;
  let streakBubble = kept.streakBubble;
  let rareQueue = kept.rareQueue ?? [];
  let burstPop: { popped: number; rares: { tier: number; first: boolean; shiny?: boolean }[] } | undefined;
  let crazyNow: number | undefined;
  let luckyPop: number | undefined;
  let rushPop: number | undefined;
  let streakPop: number | undefined;
  const dayOpen = kept.day !== day || kept.rightToday < RIGHT_PER_DAY;
  /** A special bubble popped at `at`: real (the server's roll), still in the cauldron by the server's clock, newer than the last one popped. */
  const realSpecial = (kind: 'crazy' | 'lucky' | 'rush' | 'fast' | GameBubble['id'], at: number | undefined, taken: number): number | null => {
    if (at === undefined || input.answer || !dayOpen) return null;
    const k = crazyChance(at);
    return at === k * RARE_EVERY * 1000 && k > taken && specialAt(kept.rareSeed, kind, k, specialBoost(kept.shop, kind)) && rareHere(at, gnow, bubbleStay(kept.shop)) ? k : null;
  };
  const crazyK = realSpecial('crazy', input.crazyAt, crazyTaken);
  if (crazyK !== null) {
    crazy = popCrazy(crazy, gnow, crazySeconds(shop), crazyStart(shop));
    crazyTaken = crazyK;
    crazyNow = crazyLevelAt(crazy, gnow);
  }
  // A lucky bubble: the next LUCKY_ANSWERS right answers pay double (they add up, to LUCKY_MAX).
  const luckyK = realSpecial('lucky', input.luckyAt, luckyTaken);
  if (luckyK !== null) {
    lucky = Math.min(Math.max(LUCKY_MAX, 3 * luckyAnswers(shop)), lucky + luckyAnswers(shop));
    luckyTaken = luckyK;
    luckyPop = lucky;
  }
  // A rush bubble: every maker RUSH_TIMES as fast for a while (shop is worked out to now already).
  const rushK = realSpecial('rush', input.rushAt, rushTaken);
  if (rushK !== null) {
    shop = popRush(shop, now);
    rushTaken = rushK;
    rushPop = (shop.rushUntil - now) / 1000;
  }
  // Fast fingers: FAST_SECONDS of popping (not while one is still running or waiting for its question).
  const fastK = fast ? null : realSpecial('fast', input.fastAt, fastTaken);
  if (fastK !== null) {
    fast = { until: gnow + fastSeconds(shop) * 1000 };
    fastTaken = fastK;
    fastPop = fastSeconds(shop);
  }
  // Game bubbles (docs/plans/potion-games/PLAN.md): popping one opens its game (one at a time); the egg lands in the nest.
  let gamesTaken = { ...(kept.gamesTaken ?? {}) };
  let game = kept.game && kept.game.until >= now ? kept.game : null;
  let gamePop: GameBubble['id'] | undefined;
  let gamePaid: { kind: GameBubble['id']; score: number; coins: number } | undefined;
  let hatched: number | undefined;
  if (input.gameAt && GAME_BUBBLES.some((g) => g.id === input.gameAt!.kind) && !game) {
    const kind = input.gameAt.kind;
    const gk = realSpecial(kind, input.gameAt.at, gamesTaken[kind] ?? -1);
    if (gk !== null && (kind !== 'egg' || shop.egg?.day !== day)) {
      gamesTaken = { ...gamesTaken, [kind]: gk };
      gamePop = kind;
      if (kind === 'egg') shop = { ...shop, owned: [...shop.owned], egg: { day, warm: 0 } };
      else game = { kind, until: now + GAME_LIMIT_SECONDS * 1000 };
    }
  }
  if (input.gameEnd && game && input.gameEnd.kind === game.kind && !input.answer) {
    const coins = gamePrize(shop, game.kind, input.gameEnd.score);
    shop = addCoins(shop, coins);
    gamePaid = { kind: game.kind, score: input.gameEnd.score, coins };
    game = null;
  }
  // A fast fingers that ended long ago and was never collected is gone.
  if (fast && fast.slot === undefined && gnow > fast.until + 5 * 60_000) fast = null;
  const fastRunning = !!fast && fast.slot === undefined && gnow <= fast.until + 3000;
  // The streak bubble: the one the server put up, still floating (2 s spare), once.
  if (input.streakAt !== undefined && !input.answer && streakBubble && input.streakAt === streakBubble.at && gnow >= streakBubble.at && gnow - streakBubble.at <= (STREAK_STAY + 2) * 1000) {
    streakPop = streakPrize(shop, streakBubble.size);
    shop = addCoins(shop, streakPop);
    streakBubble = null;
  }
  let orderReady: number | undefined;
  let giftPaid: { run: number; coins: number } | undefined;
  let petGrew: { pet: number; level: number } | undefined;
  let found: { tier: number; first: boolean; shiny?: boolean } | undefined;
  const awards: Award[] = [];
  /**
   * A rare bubble popped at `at`: it counts only if it really floated up then (the server's roll) and is still here by the
   * server's clock, once per bubble. Into the Bubble Book now; its prize with a right answer.
   */
  const catchRare = (at: number | undefined): { tier: number; shiny: boolean; twin?: boolean } | null => {
    const k = at === undefined ? -1 : rareChance(at);
    const tier = at !== undefined && at === k * RARE_STEP_MS && k > rareTaken && rareOpen(kept.crazy, k) ? rareTier(kept.rareSeed, k, chanceCharm(kept.shop, 'rare'), starBoost(kept.shop)) : -1;
    const inTime = tier >= 0 && at !== undefined && rareHere(at, gnow, rareStay(shop, tier));
    const netted = tier >= 0 && at !== undefined && !inTime && netReady(shop, gnow) && rareHere(at, gnow, rareStay(shop, tier) + NET_SECONDS);
    if (at === undefined || tier < 0 || !(inTime || netted) || rightToday >= RIGHT_PER_DAY) return null;
    if (netted) shop = { ...shop, owned: [...shop.owned], netAt: gnow };
    const first = timesFound(shop, tier) === 0;
    const shiny = shinyAt(kept.rareSeed, k, shinyOdds(shop));
    const firstShiny = shiny && (shop.shiny[tier] ?? 0) === 0;
    shop = findBubble(shop, tier, day, shiny);
    // Twin bubbles (sunstone spell): now and then a pair, two finds and (with the right answer) two prizes.
    const pair = sunHas(kept.shop, 'twins') && drawFrom(`${kept.rareSeed}:twin:${k}`) < 1 / TWIN_ODDS;
    if (pair) { shop = findBubble(shop, tier, day, shiny); twin = true; }
    rareTaken = k;
    found = { tier, first, ...(shiny ? { shiny: true } : {}) };
    if (first) awards.push({ points: POINTS.newBubble, once: `potion-bubble:${ALL_BUBBLES[tier].id}` });
    if (firstShiny) awards.push({ points: POINTS.newBubble, once: `potion-shiny:${ALL_BUBBLES[tier].id}` });
    return { tier, shiny, ...(pair ? { twin: true } : {}) };
  };
  // Fast fingers: a rare bubble tapped open goes in the book now and waits for the end question.
  if (fastRunning && !input.answer && !input.open) {
    const c = catchRare(input.catchAt);
    if (c) rareQueue = [...rareQueue, { tier: c.tier, ...(c.shiny ? { shiny: true } : {}), ...(c.twin ? { twin: true } : {}) }].slice(-40);
  }

  // The Wizard's call: once a NZ day, the wizard comes now.
  if (input.call && !input.answer && callReady(shop, day) && !wizardHere(shop, now)) shop = callWizard(shop, now, day);

  // The bubble burst spell: every bubble floating now pops at once. Special ones do what they always do; rare ones go in
  // the Bubble Book now and their questions come next, one after another (each prize still needs a right answer).
  if (input.burst && !input.answer && dayOpen && rightToday < RIGHT_PER_DAY && burstWait(shop, gnow) === 0) {
    const stay = bubbleStay(shop);
    let popped = 0;
    const from = crazyChance(gnow - stay * 1000);
    for (let k = Math.max(from, crazyTaken + 1); k <= crazyChance(gnow); k++) {
      if (specialAt(kept.rareSeed, 'crazy', k, chanceCharm(kept.shop, 'crazy')) && rareHere(k * RARE_EVERY * 1000, gnow, stay)) {
        crazy = popCrazy(crazy, gnow, crazySeconds(shop), crazyStart(shop));
        crazyTaken = k;
        crazyNow = crazyLevelAt(crazy, gnow);
        popped++;
      }
    }
    for (let k = Math.max(from, luckyTaken + 1); k <= crazyChance(gnow); k++) {
      if (specialAt(kept.rareSeed, 'lucky', k, chanceCharm(kept.shop, 'lucky')) && rareHere(k * RARE_EVERY * 1000, gnow, stay)) {
        lucky = Math.min(Math.max(LUCKY_MAX, 3 * luckyAnswers(shop)), lucky + luckyAnswers(shop));
        luckyTaken = k;
        luckyPop = lucky;
        popped++;
      }
    }
    for (let k = Math.max(from, rushTaken + 1); k <= crazyChance(gnow); k++) {
      if (specialAt(kept.rareSeed, 'rush', k, specialBoost(kept.shop, 'rush')) && rareHere(k * RARE_EVERY * 1000, gnow, stay)) {
        shop = popRush(shop, now);
        rushTaken = k;
        rushPop = (shop.rushUntil - now) / 1000;
        popped++;
      }
    }
    if (streakBubble && gnow >= streakBubble.at && gnow - streakBubble.at <= STREAK_STAY * 1000) {
      streakPop = streakPrize(shop, streakBubble.size);
      shop = addCoins(shop, streakPop);
      streakBubble = null;
      popped++;
    }
    const caught: { tier: number; first: boolean; shiny?: boolean }[] = [];
    for (let k = Math.max(rareChance(gnow - LONGEST_STAY * 1000), rareTaken + 1); k <= rareChance(gnow); k++) {
      if (!rareOpen(crazy, k)) continue;
      const tier = rareTier(kept.rareSeed, k, chanceCharm(kept.shop, 'rare'), starBoost(kept.shop));
      if (tier < 0 || !rareHere(k * RARE_STEP_MS, gnow, rareStay(shop, tier))) continue;
      const first = timesFound(shop, tier) === 0;
      const shiny = shinyAt(kept.rareSeed, k, shinyOdds(shop));
      if (shiny && (shop.shiny[tier] ?? 0) === 0) awards.push({ points: POINTS.newBubble, once: `potion-shiny:${ALL_BUBBLES[tier].id}` });
      if (first) awards.push({ points: POINTS.newBubble, once: `potion-bubble:${ALL_BUBBLES[tier].id}` });
      shop = findBubble(shop, tier, day, shiny);
      rareQueue = [...rareQueue, { tier, ...(shiny ? { shiny: true } : {}) }];
      caught.push({ tier, first, ...(shiny ? { shiny: true } : {}) });
      rareTaken = k;
      popped++;
    }
    if (!rare && rareQueue.length) {
      const [next, ...rest] = rareQueue;
      rare = { tier: next.tier, slot: kept.slot, ...(next.shiny ? { shiny: true } : {}), ...(next.twin ? { twin: true } : {}) };
      rareQueue = rest;
    }
    shop = { ...shop, owned: [...shop.owned], burstAt: gnow };
    burstPop = { popped, rares: caught };
  }
  let marked: Extract<TurnResult, { ok: true }>['marked'];

  if (input.answer) {
    if (input.answer.slot !== kept.slot) return { ok: false, why: 'wrong-slot' };
    if (rightToday >= RIGHT_PER_DAY) return { ok: false, why: 'day-full' };
    const q = kept.batch?.list[kept.slot];
    const mark = markQuestion(q);
    if (!kept.batch || !mark) return { ok: false, why: 'no-question' };
    const correct = sameAnswer(input.answer.value, mark.answer);
    const quick = now - kept.askedAt < TOO_QUICK_MS;
    // Timed by the server's own clock, from when it sent the question (never the browser's).
    const ms = Math.round(Math.min(MAX_MS, Math.max(0, now - kept.askedAt)));
    marked = { correct, answer: mark.answer, key: mark.key, quick, given: input.answer.value, ms };
    // The wizard's challenge (taken while he's here): his prize on top of the usual answer, unless it was too quick.
    const wizard = input.wizard && wizardHere(shop, now);
    if (wizard) {
      const w = wizardAnswer(shop, now, correct && !quick);
      shop = w.shop;
      marked.wizard = w.prize;
    }
    // A popped rare bubble's question: its prize if right (not too quick), and either way it's gone from the cauldron.
    // After a bubble burst, this one question collects every rare bubble it caught (James, 5 Dec 2026).
    if (rare && rare.slot === kept.slot) {
      const all = [rare, ...rareQueue].flatMap((q) => Array.from({ length: q.twin ? 2 : 1 }, () => ({ tier: q.tier, shiny: q.shiny === true })));
      if (correct && !quick) {
        let prize = 0;
        for (const b of all) {
          const r = rareAnswer(shop, b.tier, b.shiny);
          shop = r.shop;
          prize += r.prize;
        }
        marked.rare = prize;
        if (all.length > 1) marked.rares = all.length;
      }
      rare = null;
      rareQueue = [];
    }
    // Fast fingers' question: every ordinary bubble popped pays with a right answer; either way it's over.
    if (fast && fast.slot === kept.slot) {
      if (correct && !quick) {
        marked.fast = fastPrize(shop, fast.bubbles ?? 0);
        marked.fastBubbles = fast.bubbles ?? 0;
        shop = addCoins(shop, marked.fast);
      }
      fast = null;
    }
    if (correct) {
      shop = rightAnswer(shop, quick);
      if (!quick) {
        // A Dragon egg landed today: each right answer warms it, EGG_WARMTH hatch a pet (the first kind not owned yet).
        if (shop.egg && shop.egg.day === day) {
          const warm = shop.egg.warm + 1;
          if (warm >= eggWarmth(shop)) {
            const pets = [...(shop.pets ?? PETS.map(() => 0))];
            const fresh = pets.findIndex((n) => n === 0);
            hatched = fresh >= 0 ? fresh : (shop.right + warm) % PETS.length;
            pets[hatched] += 1;
            shop = { ...shop, owned: [...shop.owned], pets, egg: null };
          } else shop = { ...shop, owned: [...shop.owned], egg: { day, warm } };
        }
        // Pets grow up: every pet owned gets one more right answer towards its next level.
        if (shop.pets.some((n) => n > 0)) {
          const petXp = shop.petXp.map((x, i) => (shop.pets[i] > 0 ? Math.min(x + (sunHas(shop, 'petwhisperer') ? 2 : 1), PET_LEVELS[PET_LEVELS.length - 1]) : x));
          const grownShop = { ...shop, petXp };
          const pet = shop.pets.findIndex((_, i) => petLevel(grownShop, i) > petLevel(shop, i));
          if (pet >= 0) petGrew = { pet, level: petLevel(grownShop, pet) };
          shop = { ...grownShop, owned: [...shop.owned] };
        }
        // Customer orders: the first one not finished gets this answer; finished, its tip is paid.
        const orders = shop.orders;
        const o = orders ? orders.list.findIndex((x) => x.done < x.need) : -1;
        if (orders && o >= 0) {
          const list = orders.list.map((x, i) => (i === o ? { ...x, done: x.done + 1 } : x));
          shop = { ...shop, owned: [...shop.owned], orders: { day: orders.day, list } };
          // Finished: it waits in the Workshop for the pupil to tap it and collect the tip (James, 14 Dec 2026 NZ).
          if (list[o].done >= list[o].need) orderReady = o;
        }
        // The daily gift: the first right answer of the day; bigger for each school day in a row.
        if (shop.giftDay !== day) {
          const run = shop.giftDay && shop.giftDay >= schoolDayBefore(day) && shop.giftDay < day ? shop.giftRun + 1 : 1; // weekends don't break a run
          giftPaid = { run, coins: giftPrize(shop, run) };
          shop = { ...addCoins(shop, giftPaid.coins), giftDay: day, giftRun: run };
        }
        // The class cauldron: this week's right answers.
        const wk = weekId(day);
        shop = { ...shop, owned: [...shop.owned], week: { id: wk, right: (shop.week.id === wk ? shop.week.right : 0) + 1 } };
        // Sun shower (sunstone spell): every SHOWER_EVERY-th right answer rains SHOWER_BURSTS bursts.
        if (sunHas(shop, 'sunshower') && shop.right % SHOWER_EVERY === 0) {
          marked.shower = SHOWER_BURSTS * burstOf(shop);
          shop = addCoins(shop, marked.shower);
        }
        // A lucky answer: its burst twice over.
        if (lucky > 0) {
          marked.lucky = burstOf(shop);
          shop = addCoins(shop, marked.lucky);
          lucky -= 1;
        }
        // Every STREAK_EVERY right in a row, a streak bubble floats up for STREAK_STAY seconds.
        streak += 1;
        if (streak % streakEvery(shop) === 0) streakBubble = { at: gnow, size: streak };
        rightToday += 1;
        const earnedPoints = rightToday / POINTS.rightPerPoint;
        if (Number.isInteger(earnedPoints) && earnedPoints <= POINTS.answerPointsPerDay) {
          awards.push({ points: 1, once: `potion-right:${day}:${earnedPoints}` });
        }
      }
    } else streak = shieldKeeps(shop, streak);
    slot = kept.slot + 1;
    askedAt = now;
    // A rare bubble caught by a burst: the next question is its question.
    if (!rare && rareQueue.length) {
      const [first, ...rest] = rareQueue;
      rare = { tier: first.tier, slot, ...(first.shiny ? { shiny: true } : {}), ...(first.twin ? { twin: true } : {}) };
      rareQueue = rest;
    }
  } else if (input.open) {
    askedAt = now;
    // A rare bubble popped: it counts only if it really floated up then (the server's roll) and is still here by the
    // server's clock, once per bubble. Into the Bubble Book now; its prize with this question's right answer.
    const c = catchRare(input.rareAt);
    if (c) {
      if (rare && rare.slot === kept.slot) rareQueue = [{ tier: rare.tier, ...(rare.shiny ? { shiny: true } : {}), ...(rare.twin ? { twin: true } : {}) }, ...rareQueue]; // a burst's rare waits its turn
      rare = { tier: c.tier, slot: kept.slot, ...(c.shiny ? { shiny: true } : {}), ...(c.twin ? { twin: true } : {}) };
    } else if (sunHas(shop, 'dawn') && shop.dawnDay !== day && !(rare && rare.slot === kept.slot) && rightToday < RIGHT_PER_DAY && input.rareAt === undefined) {
      // Dawn bubble (sunstone spell): the day's first popped bubble is a rare one (1 in DAWN_FROM_ODDS or rarer), rarer ones less often.
      const tiers = RARE_BUBBLES.map((b, i) => ({ i, w: 1 / b.odds })).filter((x) => RARE_BUBBLES[x.i].odds >= DAWN_FROM_ODDS);
      let u = drawFrom(`${kept.rareSeed}:dawn:${day}`) * tiers.reduce((a, x) => a + x.w, 0);
      const tier = (tiers.find((x) => (u -= x.w) < 0) ?? tiers[0]).i;
      const first = timesFound(shop, tier) === 0;
      shop = { ...findBubble(shop, tier, day, false), dawnDay: day };
      found = { tier, first };
      if (first) awards.push({ points: POINTS.newBubble, once: `potion-bubble:${ALL_BUBBLES[tier].id}` });
      rare = { tier, slot: kept.slot };
    }
    // Fast fingers time is up: this question pays for every bubble popped, and collects every rare one caught.
    if (fast && fast.slot === undefined && gnow >= fast.until - 3000) {
      fast = { until: fast.until, slot: kept.slot, bubbles: Math.min(FAST_MAX, Math.ceil(fastSeconds(shop) * FAST_PER_SECOND), Math.max(0, Math.floor(input.fastBubbles ?? 0))) };
      if (!rare && rareQueue.length) {
        const [next, ...rest] = rareQueue;
        rare = { tier: next.tier, slot: kept.slot, ...(next.shiny ? { shiny: true } : {}), ...(next.twin ? { twin: true } : {}) };
        rareQueue = rest;
      }
    }
  }

  // A new kind the first time it's ever grown (the little cauldron is free of points: it comes in the first minute).
  for (let k = Math.max(2, before.kinds + 1); k <= shop.kinds; k++) awards.push({ points: POINTS.newKind, once: `potion-kind:${k}` });
  for (let s = before.shops + 1; s <= shop.shops; s++) awards.push({ points: POINTS.newShop, once: `potion-shop:${s}` });

  const countsChanged =
    shop.kinds !== before.kinds || shop.shops !== before.shops || (before.best < MILLION && shop.best >= MILLION) || bookCount(shop) !== bookCount(before);
  const needsBatch = !kept.batch || slot >= kept.batch.list.length;
  return {
    ok: true,
    kept: { ...kept, shop, slot, askedAt, day, rightToday, rare, rareQueue, rareTaken, crazy, crazyTaken, luckyTaken, rushTaken, fastTaken, fast, gamesTaken, game, lucky, streak, streakBubble, paused: kept.paused, openAt: input.open && !input.answer ? now : kept.openAt },
    done: acted.done,
    marked,
    ...(found ? { found } : {}),
    ...(crazyNow ? { crazy: crazyNow } : {}),
    ...(luckyPop ? { luckyPop } : {}),
    ...(rushPop ? { rushPop } : {}),
    ...(fastPop ? { fastPop } : {}),
    ...(gamePop ? { gamePop } : {}),
    ...(gamePaid ? { gamePaid } : {}),
    ...(hatched !== undefined ? { hatched } : {}),
    ...(streakPop ? { streakPop } : {}),
    ...(orderReady !== undefined ? { orderReady } : {}),
    ...(giftPaid ? { giftPaid } : {}),
    ...(petGrew ? { petGrew } : {}),
    ...(cauldronPaid ? { cauldronPaid } : {}),
    ...(goldenPop ? { goldenPop } : {}),
    ...(twin ? { twin } : {}),
    ...(burstPop ? { burstPop } : {}),
    awards,
    countsChanged,
    needsBatch,
  };
}

/** A pupil's achievement measures, from their shop (the same as `potion_counts` in the migration works them out). */
export const countsOf = (shop: Shop) => ({
  potion_kinds: shop.kinds,
  potion_shops: shop.shops,
  potion_best: Math.floor(shop.best),
  potion_decor: shop.decor.length,
  potion_fronts: shop.fronts.length,
  potion_book: bookCount(shop),
});

/** A short line for logs and tests: which kinds a shop has. */
export const ownedLine = (shop: Shop): string => MAKERS.map((m, i) => `${m.id}:${shop.owned[i]}`).join(' ');
