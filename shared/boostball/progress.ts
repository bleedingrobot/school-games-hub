/**
 * What a pupil has done in Boost Ball (docs/BOOSTBALL-PLAN.md): which cup and round they are on, the cups won, match records,
 * the coins to spend and the cars, paint and boost colours in the Garage. The server works out every change from a match it
 * checked; the preview uses the same functions.
 *
 * The saved progress JSON is read by the database's achievement counts (boostball_counts), so these field names are fixed:
 *   cup (1..4 now playing, 5 = all four won), round (0..2 in that cup), cupsWon (0..4), matches, wins, draws, goals (all scored),
 *   hattricks (matches with 3 or more goals), coins, owned (garage ids), fitted { car, paint, boost }, guideDone, bestWinBy,
 *   and ask (the Garage question in play: see server.ts).
 *
 * Exports (keep stable):
 *   Progress, PublicProgress, Ask, MatchSummary, Unlocks, Refusal, MatchResult
 *   emptyProgress(), readProgress(raw), publicProgress(p), resultOf(goalsFor, goalsAgainst), coinsFor(result, goalsFor, right)
 *   currentCupRound(p) -> { cup: CupDef, round } | null, addMatch(p, summary) -> { progress, unlocks }
 *   priceOf(p, id) -> number | null, buyItem(p, id), fitItem(p, id) -> Progress | Refusal, carsOwned(p), nextStep(p, goesLeft)
 */
import type { Question } from '../maths/skillPack';
import { COINS, CUPS, FREE_ITEMS, GARAGE, type CupDef, type GarageItem, type GarageKind } from './config';

/** A question asked before a Garage purchase (kept so a refresh can't be used to look at the answer: only the server sees `question`). */
export interface Ask {
  item: string;
  question: Question;
  /** When it was asked, ms since 1970 (also makes the answer's `once` key). */
  at: number;
}

export interface Progress {
  /** The cup being played, 1..4; 5 once all four are won. */
  cup: number;
  /** Rounds won in that cup, 0..2 (the round being played is round + 1). */
  round: number;
  cupsWon: number;
  matches: number;
  wins: number;
  draws: number;
  /** Goals scored in all matches. */
  goals: number;
  /** Matches with 3 or more goals scored. */
  hattricks: number;
  coins: number;
  owned: string[];
  fitted: Record<GarageKind, string>;
  guideDone: boolean;
  /** The biggest winning margin. */
  bestWinBy: number;
  ask?: Ask;
}

/** The progress as the browser may see it: no kept Garage question (it holds the answer). */
export type PublicProgress = Omit<Progress, 'ask'>;

export type MatchResult = 'win' | 'draw' | 'loss';

/** One finished match, as the server sees it after checking it. */
export interface MatchSummary {
  kind: 'league' | 'quick';
  /** The cup and round (0..2) the league match was started on. */
  cup?: number;
  round?: number;
  goalsFor: number;
  goalsAgainst: number;
  /** Right answers in the match. */
  right: number;
}

export interface Unlocks {
  result: MatchResult;
  /** A league win at the current round: on to the next round (or the next cup). */
  roundWon: boolean;
  /** The cup number (1..4) that this match won. */
  cupWon?: number;
  coins: number;
  hattrick: boolean;
  /** A bigger winning margin than ever before. */
  newBestWin: boolean;
  /** A car the pupil can now afford and doesn't own (the cheapest one), for a "you could buy" line. */
  affordCar?: string;
}

export interface Refusal {
  refused: 'unknown' | 'have' | 'coins' | 'not-owned';
}

const kindOf = (id: string): GarageItem | undefined => GARAGE.find((g) => g.id === id);
const FREE_FITTED: Record<GarageKind, string> = { car: 'hatch', paint: 'paint-blue', boost: 'boost-fire' };

export const emptyProgress = (): Progress => ({
  cup: 1, round: 0, cupsWon: 0, matches: 0, wins: 0, draws: 0, goals: 0, hattricks: 0, coins: 0, owned: [...FREE_ITEMS],
  fitted: { ...FREE_FITTED }, guideDone: false, bestWinBy: 0,
});

const count = (v: unknown, max = 1e9): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0);

/** A saved progress with every field the game now has: an old, partial or odd save is read as far as it makes sense. */
export function readProgress(raw: unknown): Progress {
  const r = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  const base = emptyProgress();
  const owned = Array.isArray(r.owned)
    ? [...new Set([...FREE_ITEMS, ...r.owned.filter((x): x is string => typeof x === 'string' && !!kindOf(x))])]
    : base.owned;
  const f = (r.fitted && typeof r.fitted === 'object' ? r.fitted : {}) as Record<string, unknown>;
  const fitted = { ...FREE_FITTED };
  for (const kind of ['car', 'paint', 'boost'] as const) {
    const id = f[kind];
    if (typeof id === 'string' && owned.includes(id) && kindOf(id)?.kind === kind) fitted[kind] = id;
  }
  const cup = typeof r.cup === 'number' && Number.isFinite(r.cup) ? Math.max(1, Math.min(CUPS.length + 1, Math.floor(r.cup))) : 1;
  const p: Progress = {
    cup, round: cup > CUPS.length ? 0 : Math.min(count(r.round), CUPS[cup - 1].rounds - 1), cupsWon: count(r.cupsWon, CUPS.length),
    matches: count(r.matches), wins: count(r.wins), draws: count(r.draws), goals: count(r.goals), hattricks: count(r.hattricks),
    coins: count(r.coins), owned, fitted, guideDone: r.guideDone === true, bestWinBy: count(r.bestWinBy),
  };
  const a = r.ask as Partial<Ask> | undefined;
  if (a && typeof a.item === 'string' && a.question && typeof a.question === 'object' && typeof a.at === 'number') p.ask = a as Ask;
  return p;
}

export function publicProgress(p: Progress): PublicProgress {
  const { ask: _ask, ...rest } = readProgress(p);
  return rest;
}

export const resultOf = (goalsFor: number, goalsAgainst: number): MatchResult => (goalsFor > goalsAgainst ? 'win' : goalsFor === goalsAgainst ? 'draw' : 'loss');

/** Coins for a match: win 20, draw 10, loss 5, 3 a goal (up to 10 goals) and 2 a right answer. */
export const coinsFor = (result: MatchResult, goalsFor: number, right: number): number =>
  COINS[result] + COINS.goal * Math.min(goalsFor, COINS.maxGoals) + COINS.right * Math.max(0, right);

/** The cup and round (0..2) the pupil plays next in the league, or null when all four cups are won. */
export function currentCupRound(p: Progress): { cup: CupDef; round: number } | null {
  const q = readProgress(p);
  return q.cup > CUPS.length ? null : { cup: CUPS[q.cup - 1], round: q.round };
}

export const carsOwned = (p: Progress): number => p.owned.filter((id) => kindOf(id)?.kind === 'car').length;

/** Adds a finished match. Returns a new object; the old one is unchanged. A league win at the current round moves the pupil on. */
export function addMatch(before: Progress, m: MatchSummary): { progress: Progress; unlocks: Unlocks } {
  const was = readProgress(before);
  const p: Progress = { ...was, owned: [...was.owned], fitted: { ...was.fitted } };
  delete p.ask;
  const result = resultOf(m.goalsFor, m.goalsAgainst);
  const coins = coinsFor(result, m.goalsFor, m.right);
  p.matches++;
  if (result === 'win') p.wins++;
  if (result === 'draw') p.draws++;
  p.goals += m.goalsFor;
  const hattrick = m.goalsFor >= 3;
  if (hattrick) p.hattricks++;
  const margin = m.goalsFor - m.goalsAgainst;
  const newBestWin = result === 'win' && margin > was.bestWinBy;
  if (newBestWin) p.bestWinBy = margin;
  p.coins += coins;
  p.guideDone = true;
  let roundWon = false;
  let cupWon: number | undefined;
  const now = currentCupRound(was);
  if (m.kind === 'league' && result === 'win' && now && m.cup === was.cup && m.round === was.round) {
    roundWon = true;
    if (was.round + 1 >= now.cup.rounds) {
      cupWon = now.cup.n;
      p.cup = was.cup + 1;
      p.round = 0;
      p.cupsWon = was.cupsWon + 1;
    } else {
      p.round = was.round + 1;
    }
  }
  const car = GARAGE.filter((g) => g.kind === 'car' && !p.owned.includes(g.id) && g.price <= p.coins).sort((a, b) => a.price - b.price)[0];
  return { progress: p, unlocks: { result, roundWon, ...(cupWon ? { cupWon } : {}), coins, hattrick, newBestWin, ...(car ? { affordCar: car.id } : {}) } };
}

/** What an item costs this pupil: null if it isn't in the Garage or they already own it. */
export function priceOf(p: Progress, id: string): number | null {
  const item = kindOf(id);
  return !item || p.owned.includes(id) ? null : item.price;
}

export function buyItem(p: Progress, id: string): Progress | Refusal {
  const item = kindOf(id);
  if (!item) return { refused: 'unknown' };
  if (p.owned.includes(id)) return { refused: 'have' };
  if (p.coins < item.price) return { refused: 'coins' };
  return { ...p, coins: p.coins - item.price, owned: [...p.owned, id] };
}

/** Fits an owned car, paint or boost colour (free, no question). */
export function fitItem(p: Progress, id: string): Progress | Refusal {
  const item = kindOf(id);
  if (!item) return { refused: 'unknown' };
  if (!p.owned.includes(id)) return { refused: 'not-owned' };
  return { ...p, fitted: { ...p.fitted, [item.kind]: id } };
}

/** The line under the cup road: one action, in a pupil's words. `goesLeft` is matches left today (null: unlimited). */
export function nextStep(p: Progress, goesLeft: number | null): string {
  const q = readProgress(p);
  const cheapest = GARAGE.filter((g) => !q.owned.includes(g.id) && g.price <= q.coins).sort((a, b) => a.price - b.price)[0];
  if (goesLeft === 0) return cheapest ? `All done for today. You have ${q.coins} coins: have a look in the Garage!` : 'All done for today. See you tomorrow!';
  const now = currentCupRound(q);
  if (!now) return 'You won all four cups. You are the champion! Play a quick match.';
  if (q.matches === 0) return `Play round 1 of the ${now.cup.name}.`;
  if (cheapest) return `You have ${q.coins} coins. ${cheapest.name} is in the Garage!`;
  return `Play round ${now.round + 1} of the ${now.cup.name}.`;
}
