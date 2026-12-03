/**
 * Potion Shop on the server (docs/POTION-PLAN.md section 6): one pure function, `takeTurn`, that the `potion` server
 * function runs for every request. The server is the boss: it works the shop out to its own clock, does the pupil's
 * buys in order (refusing any it can't afford), marks the answer against the question it made and kept, and says which
 * hub points are due. The browser only animates the same rules between replies.
 */
import { markQuestion, sameAnswer } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { nzDate } from '../kit/dayArc';
import { RARE_BUBBLES, RARE_EVERY, RIGHT_PER_DAY, MAKERS, POINTS, TOO_QUICK_MS } from './config';
import { advance, applyActions, bookCount, crazyAt, crazyChance, crazyLevelAt, findBubble, popCrazy, rareAnswer, rareChance, rareHere, rareOpen, rareTier, RARE_STEP_MS, type CrazySpell, rightAnswer, wizardAnswer, wizardHere, type Shop, type ShopAction } from './engine';

/** A batch of questions the server made, with the seed they were made from (kept where pupils can't read it). */
export interface Batch {
  seed: string;
  list: Question[];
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
  /** A popped rare bubble (RARE_BUBBLES index) and the question it was popped for: its prize comes with a right answer. */
  rare: { tier: number; slot: number } | null;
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
      marked?: { correct: boolean; answer: number; key: string; quick: boolean; given: number; ms: number; wizard?: number; rare?: number };
      /** A crazy bubble was popped this turn: how many times as often bubbles come now. */
      crazy?: number;
      /** A rare bubble was popped this turn and went in the book (`first`: the first one of its kind ever). */
      found?: { tier: number; first: boolean };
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
export function takeTurn(kept: Kept, input: TurnInput, now: number, day: string): TurnResult {
  const before = kept.shop;
  let shop = advance(before, now, freeUntilOf(kept));
  const acted = applyActions(shop, input.actions);
  shop = acted.shop;
  let rightToday = kept.day === day ? kept.rightToday : 0;
  let slot = kept.slot;
  let askedAt = kept.askedAt;
  let rare = kept.rare;
  let rareTaken = kept.rareTaken;
  let crazy = kept.crazy;
  let crazyTaken = kept.crazyTaken;
  let crazyNow: number | undefined;
  // A crazy bubble popped: real (the server's roll), still in the cauldron by the server's clock, once each.
  if (input.crazyAt !== undefined && !input.answer) {
    const at = input.crazyAt;
    const k = crazyChance(at);
    if (at === k * RARE_EVERY * 1000 && k > crazyTaken && crazyAt(kept.rareSeed, k) && rareHere(at, now) && (kept.day !== day || kept.rightToday < RIGHT_PER_DAY)) {
      crazy = popCrazy(crazy, now);
      crazyTaken = k;
      crazyNow = crazyLevelAt(crazy, now);
    }
  }
  let found: { tier: number; first: boolean } | undefined;
  const awards: Award[] = [];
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
    if (rare && rare.slot === kept.slot) {
      if (correct && !quick) {
        const r = rareAnswer(shop, rare.tier);
        shop = r.shop;
        marked.rare = r.prize;
      }
      rare = null;
    }
    if (correct) {
      shop = rightAnswer(shop, quick);
      if (!quick) {
        rightToday += 1;
        const earnedPoints = rightToday / POINTS.rightPerPoint;
        if (Number.isInteger(earnedPoints) && earnedPoints <= POINTS.answerPointsPerDay) {
          awards.push({ points: 1, once: `potion-right:${day}:${earnedPoints}` });
        }
      }
    }
    slot = kept.slot + 1;
    askedAt = now;
  } else if (input.open) {
    askedAt = now;
    // A rare bubble popped: it counts only if it really floated up then (the server's roll) and is still here by the
    // server's clock, once per bubble. Into the Bubble Book now; its prize with this question's right answer.
    const at = input.rareAt;
    const k = at === undefined ? -1 : rareChance(at);
    const tier = at !== undefined && at === k * RARE_STEP_MS && k > rareTaken && rareOpen(kept.crazy, k) ? rareTier(kept.rareSeed, k) : -1;
    if (at !== undefined && tier >= 0 && rareHere(at, now) && rightToday < RIGHT_PER_DAY) {
      const first = shop.found[tier] === 0;
      shop = findBubble(shop, tier, day);
      rare = { tier, slot: kept.slot };
      rareTaken = k;
      found = { tier, first };
      if (first) awards.push({ points: POINTS.newBubble, once: `potion-bubble:${RARE_BUBBLES[tier].id}` });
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
    kept: { ...kept, shop, slot, askedAt, day, rightToday, rare, rareTaken, crazy, crazyTaken },
    done: acted.done,
    marked,
    ...(found ? { found } : {}),
    ...(crazyNow ? { crazy: crazyNow } : {}),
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
