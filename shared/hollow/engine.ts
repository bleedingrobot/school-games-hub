/**
 * Harvest Hollow's rules (docs/HOLLOW-PLAN.md): pure functions the server decides with and the browser predicts with.
 * Times are server time in ms. Growing is counted in seconds of full speed: rain gives full speed, no rain gives
 * SLOW_SPEED for at most SLOW_CAP after the rain stopped.
 */
import { nzDate } from '../kit/dayArc';
import { seededRandom } from '../maths/serverQuestions';
import {
  BEST_FRIEND_PAY, BIG_FARM, BUILDINGS, CROPS, FAIR_LEVEL, FAIR_PAY, FAIR_STALLS, FAIR_XP, GOLDEN_PAY, GOLDEN_STARS, HEARTS_AT, HEART_GIFT, ITEM_IDS, MAX_ACTIONS, MAX_LEVEL, MAX_PLOTS, ORDER_BONUS, ORDER_SLOTS, ORDERS_PER_DAY, PLACES, PRODUCTS, RAIN_MAX, RAIN_PER_RIGHT,
  SKIP_WAIT, SLOW_CAP, SLOW_SPEED, START_PLOTS, TIP_BASE, TOWNSFOLK, fairGoals, goldenChance, itemSell, itemXp, levelOrders, levelXp, plotCost, type CropKind, type Recipe,
} from './config';

export interface Plot {
  /** The crop growing, or null for bare soil. */
  crop: string | null;
  /** Seconds of full-speed growing done (ripe at the crop's `grow`). */
  grown: number;
}

export interface Job {
  recipe: string;
  grown: number;
}

export interface Order {
  /** Which order this is (the farm's count when it was made). */
  n: number;
  who: string;
  items: Record<string, number>;
  coins: number;
  xp: number;
}

export interface Farm {
  coins: number;
  /** XP into this level. */
  xp: number;
  level: number;
  plots: Plot[];
  barn: Record<string, number>;
  /** Buildings owned, each with its jobs (up to its slots). */
  buildings: Record<string, Job[]>;
  /** The orders board: an order, or null while a skipped slot waits (until `orderWait[i]`). */
  orders: (Order | null)[];
  orderWait: number[];
  /** Orders made so far (the next one's number). */
  made: number;
  /** The orders' secret (each order comes from it and its number). */
  seed: string;
  /** Rain lasts until this time. */
  rainUntil: number;
  /** Worked out up to this time. */
  at: number;
  /** All-time counts (achievements and the teacher's columns). */
  harvested: number;
  ordersDone: number;
  /** NZ day ('2026-12-18') of the last filled order, and how many were filled that day (ORDERS_PER_DAY a day). */
  day: string;
  dayOrders: number;
  /** Highest level reached (levels only go up; kept for points). */
  best: number;
  /** Orders filled since reaching this level (from BIG_FARM a level needs `levelOrders` of them as well as XP). */
  lvOrders: number;
  /** Fix the Valley: what has been handed over to each place so far ('coins' or an item). */
  valley: Record<string, Record<string, number>>;
  /** How many places are finished (kept for the database: achievements, the trophy and the leaderboard). */
  fixed: number;
  /** Orders filled for each of the townsfolk, and hearts earned from everyone together. */
  friends: Record<string, number>;
  hearts: number;
  /** Plots harvested ever (each harvest's golden luck comes from the seed and this number). */
  picks: number;
  /** Golden crops found, by crop, and how many different ones (pages in the book). */
  golden: Record<string, number>;
  goldenKinds: number;
  /** This week's Harvest Fair (null before FAIR_LEVEL), and blue ribbons won ever. */
  fair: Fair | null;
  blue: number;
}

export interface Fair {
  /** The Monday it opened, NZ ('2026-12-21'). */
  week: string;
  /** What each stall asks for, what its three ribbons need, and how many have been shown. */
  stalls: { item: string; goals: number[]; shown: number }[];
}

export type Action =
  | { t: 'plant'; plot: number; crop: string }
  | { t: 'harvest'; plot: number }
  | { t: 'sell'; item: string; n: number }
  | { t: 'fill'; slot: number }
  | { t: 'skip'; slot: number }
  | { t: 'plot' }
  | { t: 'build'; id: string }
  | { t: 'make'; b: string; recipe: string }
  | { t: 'collect'; b: string }
  | { t: 'give'; place: string; item: string; n: number }
  | { t: 'show'; week: string; stall: number; n: number };

/** Hearts from this many orders filled for one person. */
export const heartsOf = (filled: number): number => HEARTS_AT.filter((n) => filled >= n).length;
export const isBestFriend = (farm: Farm, who: string): boolean => heartsOf(farm.friends[who] ?? 0) === HEARTS_AT.length;
export const goldenStars = (found: number): number => GOLDEN_STARS.filter((n) => found >= n).length;
export const ribbonsOf = (stall: Fair['stalls'][number]): number => stall.goals.filter((g) => stall.shown >= g).length;

/** The Monday (NZ) of the week `now` is in. */
export function fairWeek(now: number): string {
  const day = new Date(`${nzDate(new Date(now))}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0, 10);
}

/** The week's fair for this farm: crops and something made, from what it can grow and make now. */
export function makeFair(farm: Farm, week: string): Fair {
  const rnd = seededRandom(`${farm.seed}:fair:${week}`);
  const pool = orderPool(farm);
  const goods = pool.filter((id) => PRODUCTS.some((p) => p.id === id));
  const crops = pool.filter((id) => !goods.includes(id));
  const stalls = Array.from({ length: FAIR_STALLS }, (_, i) => {
    const from = i === FAIR_STALLS - 1 && goods.length ? goods : crops;
    const [item] = from.splice(Math.floor(rnd() * from.length), 1);
    return { item, goals: fairGoals(from === goods, farm.level), shown: 0 };
  });
  return { week, stalls };
}

export const placeOf = (id: string) => PLACES.find((p) => p.id === id);
/** Is a run-down place finished on this farm? */
export const placeDone = (farm: Pick<Farm, 'valley'>, id: string): boolean => {
  const p = placeOf(id);
  const got = farm.valley[id];
  return !!p && !!got && Object.entries(p.needs).every(([k, n]) => (got[k] ?? 0) >= n);
};
export const placesDone = (farm: Pick<Farm, 'valley'>): number => PLACES.filter((p) => placeDone(farm, p.id)).length;

/** What the finished places do for the farm (the `perk` words in config.ts PLACES say the same). */
export function perks(farm: Pick<Farm, 'valley'>) {
  const has = (id: string) => placeDone(farm, id);
  return {
    market: has('bridge') ? 1.1 : 1,
    rainMax: has('pond') ? RAIN_MAX + 300 : RAIN_MAX,
    workSpeed: has('windmill') ? 1.25 : 1,
    seeds: has('orchard') ? 0.5 : 1,
    slowSpeed: has('greenhouse') ? 0.35 : SLOW_SPEED,
    tips: has('school') ? 2 : 1,
    orderCoins: has('hall') ? 1.2 : 1,
    ordersPerDay: has('clock') ? ORDERS_PER_DAY + 2 : ORDERS_PER_DAY,
  };
}
export const seedCost = (farm: Farm, c: CropKind): number => Math.max(1, Math.round(c.seed * perks(farm).seeds));
export const sellPrice = (farm: Farm, id: string): number => Math.ceil(Math.round(itemSell(id) * perks(farm).market * 100) / 100);
export const orderCoins = (farm: Farm, o: Order): number =>
  Math.round(o.coins * perks(farm).orderCoins * (isBestFriend(farm, o.who) ? BEST_FRIEND_PAY : 1));

export const cropOf = (id: string | null) => CROPS.find((c) => c.id === id);
export const buildingOf = (id: string) => BUILDINGS.find((b) => b.id === id);
export const recipeOf = (b: string, id: string): Recipe | undefined => buildingOf(b)?.recipes.find((r) => r.id === id);

export const isRipe = (p: Plot): boolean => {
  const c = cropOf(p.crop);
  return !!c && p.grown >= c.grow;
};

/** Seconds of full-speed growing between `from` and `to` (ms). */
export function growthBetween(from: number, to: number, rainUntil: number, slowSpeed = SLOW_SPEED): number {
  if (to <= from) return 0;
  const full = Math.max(0, Math.min(to, rainUntil) - from);
  const slowStart = Math.max(from, rainUntil);
  const slowEnd = Math.min(to, rainUntil + SLOW_CAP * 1000);
  const slow = Math.max(0, slowEnd - slowStart) * slowSpeed;
  return (full + slow) / 1000;
}

/** Seconds of rain left at `now`. */
export const rainLeft = (farm: Farm, now: number): number => Math.max(0, (farm.rainUntil - now) / 1000);

/** The farm worked out to `now`: crops and jobs grown, waiting order slots refilled. */
export function advance(farm: Farm, now: number): Farm {
  if (now <= farm.at) return farm;
  const { slowSpeed, workSpeed } = perks(farm);
  const g = growthBetween(farm.at, now, farm.rainUntil, slowSpeed);
  const plots = farm.plots.map((p) => {
    const c = cropOf(p.crop);
    return c && p.grown < c.grow ? { ...p, grown: Math.min(c.grow, p.grown + g) } : p;
  });
  const buildings: Record<string, Job[]> = {};
  for (const [b, jobs] of Object.entries(farm.buildings)) {
    buildings[b] = jobs.map((j) => {
      const r = recipeOf(b, j.recipe);
      return r && j.grown < r.time ? { ...j, grown: Math.min(r.time, j.grown + g * workSpeed) } : j;
    });
  }
  let next: Farm = { ...farm, plots, buildings, at: now };
  next = refill(next, now);
  if (next.level >= FAIR_LEVEL) {
    const week = fairWeek(now);
    if (next.fair?.week !== week) next = { ...next, fair: makeFair(next, week) };
  }
  return next;
}

/** Orders still to fill today (NZ day) at time `now`. */
export const ordersLeftToday = (farm: Farm, now: number): number =>
  Math.max(0, perks(farm).ordersPerDay - (farm.day === nzDate(new Date(now)) ? farm.dayOrders : 0));

/** Items an order may ask for at this farm (crops unlocked; things its buildings can make). */
export function orderPool(farm: Farm): string[] {
  const crops = CROPS.filter((c) => c.level <= farm.level).map((c) => c.id);
  const made = BUILDINGS.filter((b) => farm.buildings[b.id]).flatMap((b) => b.recipes.filter((r) => r.level <= farm.level).map((r) => r.makes));
  return [...crops, ...new Set(made)];
}

/** Order number `n` for this farm (the same farm and number always give the same order). */
export function makeOrder(farm: Farm, n: number): Order {
  const rnd = seededRandom(`${farm.seed}:${n}`);
  const pool = orderPool(farm);
  const kinds = Math.min(pool.length, 1 + Math.floor(rnd() * Math.min(3, 1 + Math.floor(farm.level / 3))));
  const items: Record<string, number> = {};
  const left = [...pool];
  for (let i = 0; i < kinds && left.length; i++) {
    // On a big farm the newest crops and goods are asked for most; before that, a mix.
    const k = Math.min(left.length - 1, Math.floor(Math.pow(rnd(), farm.level > BIG_FARM ? 1.6 : 0.7) * left.length));
    const id = left.splice(left.length - 1 - k, 1)[0];
    const product = PRODUCTS.some((p) => p.id === id);
    items[id] = product ? 1 + Math.floor(rnd() * 2) : 2 + Math.floor(rnd() * (3 + Math.floor(farm.level / 3)));
  }
  const value = Object.entries(items).reduce((s, [id, q]) => s + itemSell(id) * q, 0);
  const xp = Object.entries(items).reduce((s, [id, q]) => s + itemXp(id) * q, 0);
  return {
    n,
    who: TOWNSFOLK[Math.floor(rnd() * TOWNSFOLK.length)].id,
    items,
    coins: Math.round(value * ORDER_BONUS) + 5,
    xp: xp + 2 + farm.level,
  };
}

function refill(farm: Farm, now: number): Farm {
  if (!farm.orders.some((o, i) => !o && (farm.orderWait[i] ?? 0) <= now)) return farm;
  let made = farm.made;
  const orders = farm.orders.map((o, i) => {
    if (o || (farm.orderWait[i] ?? 0) > now) return o;
    return makeOrder(farm, made++);
  });
  return { ...farm, orders, made };
}

/** A brand-new farm. */
export function newFarm(at: number, seed: string): Farm {
  const base: Farm = {
    coins: 20,
    xp: 0,
    level: 1,
    plots: Array.from({ length: START_PLOTS }, (_, i) => ({ crop: i < 2 ? 'wheat' : null, grown: i < 2 ? 30 : 0 })),
    barn: {},
    buildings: {},
    orders: Array.from({ length: ORDER_SLOTS }, () => null),
    orderWait: Array.from({ length: ORDER_SLOTS }, () => 0),
    made: 0,
    seed,
    rainUntil: at,
    at,
    harvested: 0,
    ordersDone: 0,
    day: '',
    dayOrders: 0,
    best: 1,
    lvOrders: 0,
    valley: {},
    fixed: 0,
    friends: {},
    hearts: 0,
    picks: 0,
    golden: {},
    goldenKinds: 0,
    fair: null,
    blue: 0,
  };
  return refill(base, at);
}

function addXp(farm: Farm, xp: number): Farm {
  let { level, xp: have, lvOrders } = farm;
  have += xp;
  while (level < MAX_LEVEL && have >= levelXp(level) && lvOrders >= levelOrders(level)) {
    have -= levelXp(level);
    level++;
    lvOrders = 0;
  }
  // XP past a level that still waits for its orders is kept, up to one more level's worth.
  have = Math.min(have, level >= MAX_LEVEL ? levelXp(MAX_LEVEL) : 2 * levelXp(level));
  return { ...farm, level, xp: have, lvOrders, best: Math.max(farm.best, level) };
}

const take = (barn: Record<string, number>, needs: Readonly<Record<string, number>>): Record<string, number> | null => {
  const out = { ...barn };
  for (const [id, n] of Object.entries(needs)) {
    if ((out[id] ?? 0) < n) return null;
    out[id] -= n;
    if (!out[id]) delete out[id];
  }
  return out;
};

/** One action at the farm's own time (call `advance` first). Null if it can't be done. */
export function act(farm: Farm, a: Action): Farm | null {
  switch (a.t) {
    case 'plant': {
      const p = farm.plots[a.plot];
      const c = cropOf(a.crop);
      if (!p || p.crop || !c || c.level > farm.level || farm.coins < seedCost(farm, c)) return null;
      const plots = farm.plots.slice();
      plots[a.plot] = { crop: c.id, grown: 0 };
      return { ...farm, plots, coins: farm.coins - seedCost(farm, c) };
    }
    case 'harvest': {
      const p = farm.plots[a.plot];
      const c = p && cropOf(p.crop);
      if (!p || !c || !isRipe(p)) return null;
      const plots = farm.plots.slice();
      plots[a.plot] = { crop: null, grown: 0 };
      const barn = { ...farm.barn, [c.id]: (farm.barn[c.id] ?? 0) + c.yield };
      const picked: Farm = { ...farm, plots, barn, harvested: farm.harvested + c.yield, picks: farm.picks + 1 };
      if (seededRandom(`${farm.seed}:gold:${farm.picks}`)() < goldenChance(c)) {
        picked.golden = { ...farm.golden, [c.id]: (farm.golden[c.id] ?? 0) + 1 };
        picked.goldenKinds = Object.keys(picked.golden).length;
        picked.coins += c.sell * GOLDEN_PAY;
      }
      return addXp(picked, c.xp * c.yield);
    }
    case 'sell': {
      const have = farm.barn[a.item] ?? 0;
      if (!Number.isInteger(a.n) || a.n < 1 || a.n > have) return null;
      const barn = { ...farm.barn, [a.item]: have - a.n };
      if (!barn[a.item]) delete barn[a.item];
      return { ...farm, barn, coins: farm.coins + sellPrice(farm, a.item) * a.n };
    }
    case 'fill': {
      const o = farm.orders[a.slot];
      if (!o || ordersLeftToday(farm, farm.at) <= 0) return null;
      const barn = take(farm.barn, o.items);
      if (!barn) return null;
      const orders = farm.orders.slice();
      orders[a.slot] = null;
      const orderWait = farm.orderWait.slice();
      orderWait[a.slot] = 0;
      const filled = addXp({ ...farm, barn, orders, orderWait, coins: farm.coins + orderCoins(farm, o), ordersDone: farm.ordersDone + 1, lvOrders: farm.lvOrders + 1, day: nzDate(new Date(farm.at)), dayOrders: perks(farm).ordersPerDay - ordersLeftToday(farm, farm.at) + 1 }, o.xp);
      const count = (farm.friends[o.who] ?? 0) + 1;
      const heart = heartsOf(count);
      const more = heart > heartsOf(count - 1);
      return refill({
        ...filled,
        friends: { ...farm.friends, [o.who]: count },
        ...(more ? { hearts: farm.hearts + 1, coins: filled.coins + HEART_GIFT * heart * farm.level } : {}),
      }, farm.at);
    }
    case 'skip': {
      if (!farm.orders[a.slot]) return null;
      const orders = farm.orders.slice();
      orders[a.slot] = null;
      const orderWait = farm.orderWait.slice();
      orderWait[a.slot] = farm.at + SKIP_WAIT * 1000;
      return { ...farm, orders, orderWait };
    }
    case 'plot': {
      if (farm.plots.length >= MAX_PLOTS) return null;
      const cost = plotCost(farm.plots.length);
      if (farm.coins < cost) return null;
      return { ...farm, coins: farm.coins - cost, plots: [...farm.plots, { crop: null, grown: 0 }] };
    }
    case 'build': {
      const b = buildingOf(a.id);
      if (!b || farm.buildings[b.id] || b.level > farm.level || farm.coins < b.cost) return null;
      return { ...farm, coins: farm.coins - b.cost, buildings: { ...farm.buildings, [b.id]: [] } };
    }
    case 'make': {
      const b = buildingOf(a.b);
      const r = recipeOf(a.b, a.recipe);
      const jobs = farm.buildings[a.b];
      if (!b || !r || !jobs || r.level > farm.level || jobs.length >= b.slots) return null;
      const barn = take(farm.barn, r.needs);
      if (!barn) return null;
      return { ...farm, barn, buildings: { ...farm.buildings, [a.b]: [...jobs, { recipe: r.id, grown: 0 }] } };
    }
    case 'collect': {
      const jobs = farm.buildings[a.b];
      if (!jobs) return null;
      const done = jobs.filter((j) => j.grown >= (recipeOf(a.b, j.recipe)?.time ?? Infinity));
      if (!done.length) return null;
      const barn = { ...farm.barn };
      let xp = 0;
      for (const j of done) {
        const r = recipeOf(a.b, j.recipe) as Recipe;
        barn[r.makes] = (barn[r.makes] ?? 0) + 1;
        xp += itemXp(r.makes);
      }
      return addXp({ ...farm, barn, buildings: { ...farm.buildings, [a.b]: jobs.filter((j) => !done.includes(j)) } }, xp);
    }
    case 'give': {
      const p = placeOf(a.place);
      if (!p || p.level > farm.level || !Number.isInteger(a.n) || a.n < 1) return null;
      const got = farm.valley[p.id] ?? {};
      if ((got[a.item] ?? 0) + a.n > (p.needs[a.item] ?? 0)) return null;
      let next: Farm;
      if (a.item === 'coins') {
        if (farm.coins < a.n) return null;
        next = { ...farm, coins: farm.coins - a.n };
      } else {
        const barn = take(farm.barn, { [a.item]: a.n });
        if (!barn) return null;
        next = { ...farm, barn };
      }
      next = { ...next, valley: { ...farm.valley, [p.id]: { ...got, [a.item]: (got[a.item] ?? 0) + a.n } } };
      return placeDone(next, p.id) ? addXp({ ...next, fixed: placesDone(next) }, p.xp) : next;
    }
    case 'show': {
      const s = farm.fair?.week === a.week ? farm.fair.stalls[a.stall] : undefined;
      if (!farm.fair || !s || !Number.isInteger(a.n) || a.n < 1 || s.shown + a.n > s.goals[s.goals.length - 1]) return null;
      const barn = take(farm.barn, { [s.item]: a.n });
      if (!barn) return null;
      const after = { ...s, shown: s.shown + a.n };
      let coins = 0;
      let xp = 0;
      for (let k = ribbonsOf(s); k < ribbonsOf(after); k++) {
        const asked = s.goals[k] - (s.goals[k - 1] ?? 0);
        coins += Math.round(asked * itemSell(s.item) * FAIR_PAY);
        xp += Math.round(asked * itemXp(s.item) * FAIR_XP);
      }
      const won = ribbonsOf(after) === s.goals.length && ribbonsOf(s) < s.goals.length ? 1 : 0;
      const stalls = farm.fair.stalls.map((x, i) => (i === a.stall ? after : x));
      return addXp({ ...farm, barn, coins: farm.coins + coins, blue: farm.blue + won, fair: { ...farm.fair, stalls } }, xp);
    }
  }
}

/** Actions in order, each skipped if it can't be done. `done` counts the ones that were. */
export function applyActions(farm: Farm, actions: readonly Action[]): { farm: Farm; done: number } {
  let f = farm;
  let done = 0;
  for (const a of actions) {
    const next = act(f, a);
    if (next) {
      f = next;
      done++;
    }
  }
  return { farm: f, done };
}

/** A right answer: rain (up to the farm's most, `perks`) and a coin tip. */
export function rightAnswer(farm: Farm, now: number): Farm {
  const rainUntil = Math.min(Math.max(farm.rainUntil, now) + RAIN_PER_RIGHT * 1000, now + perks(farm).rainMax * 1000);
  return { ...farm, rainUntil, coins: farm.coins + tipOf(farm) };
}

export const tipOf = (farm: Farm): number => (TIP_BASE + farm.level) * perks(farm).tips;

/** Reads actions sent by the browser safely. Null if they can't be read. */
export function parseActions(raw: unknown): Action[] | null {
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.length > MAX_ACTIONS) return null;
  const out: Action[] = [];
  const int = (v: unknown) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < 1000;
  const str = (v: unknown) => typeof v === 'string' && v.length < 30;
  for (const r of raw) {
    const a = r as Record<string, unknown>;
    if (!a || typeof a !== 'object') return null;
    if (a.t === 'plant' && int(a.plot) && str(a.crop)) out.push({ t: 'plant', plot: a.plot as number, crop: a.crop as string });
    else if (a.t === 'harvest' && int(a.plot)) out.push({ t: 'harvest', plot: a.plot as number });
    else if (a.t === 'sell' && str(a.item) && ITEM_IDS.includes(a.item as string) && Number.isInteger(a.n) && (a.n as number) > 0 && (a.n as number) <= 100_000) out.push({ t: 'sell', item: a.item as string, n: a.n as number });
    else if ((a.t === 'fill' || a.t === 'skip') && int(a.slot)) out.push({ t: a.t, slot: a.slot as number });
    else if (a.t === 'plot') out.push({ t: 'plot' });
    else if (a.t === 'build' && str(a.id)) out.push({ t: 'build', id: a.id as string });
    else if (a.t === 'make' && str(a.b) && str(a.recipe)) out.push({ t: 'make', b: a.b as string, recipe: a.recipe as string });
    else if (a.t === 'collect' && str(a.b)) out.push({ t: 'collect', b: a.b as string });
    else if (a.t === 'give' && str(a.place) && str(a.item) && Number.isInteger(a.n) && (a.n as number) > 0 && (a.n as number) <= 100_000) out.push({ t: 'give', place: a.place as string, item: a.item as string, n: a.n as number });
    else if (a.t === 'show' && str(a.week) && int(a.stall) && Number.isInteger(a.n) && (a.n as number) > 0 && (a.n as number) <= 100_000) out.push({ t: 'show', week: a.week as string, stall: a.stall as number, n: a.n as number });
    else return null;
  }
  return out;
}

const num = (v: unknown, d: number, min = 0, max = Number.MAX_SAFE_INTEGER) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : d;

/** Reads a saved farm safely (the database keeps it as jsonb). A missing or broken one starts fresh. */
export function parseFarm(raw: unknown, at: number, seed: string): Farm {
  const r = raw as Record<string, unknown> | null;
  if (!r || typeof r !== 'object' || !Array.isArray(r.plots)) return newFarm(at, seed);
  const plots = (r.plots as unknown[]).slice(0, MAX_PLOTS).map((p) => {
    const q = p as { crop?: unknown; grown?: unknown } | null;
    const c = q && typeof q.crop === 'string' ? cropOf(q.crop) : undefined;
    return c ? { crop: c.id, grown: num(q?.grown, 0, 0, c.grow) } : { crop: null, grown: 0 };
  });
  while (plots.length < START_PLOTS) plots.push({ crop: null, grown: 0 });
  const barn: Record<string, number> = {};
  for (const [k, v] of Object.entries((r.barn as object) ?? {})) if (ITEM_IDS.includes(k) && Number.isInteger(v) && (v as number) > 0) barn[k] = v as number;
  const buildings: Record<string, Job[]> = {};
  for (const b of BUILDINGS) {
    const jobs = (r.buildings as Record<string, unknown> | undefined)?.[b.id];
    if (!Array.isArray(jobs)) continue;
    buildings[b.id] = jobs
      .map((j) => j as { recipe?: unknown; grown?: unknown })
      .filter((j) => typeof j?.recipe === 'string' && !!recipeOf(b.id, j.recipe as string))
      .map((j) => ({ recipe: j.recipe as string, grown: num(j.grown, 0, 0, recipeOf(b.id, j.recipe as string)?.time) }))
      .slice(0, b.slots);
  }
  const orders = Array.from({ length: ORDER_SLOTS }, (_, i) => {
    const o = (r.orders as unknown[] | undefined)?.[i] as Order | null | undefined;
    if (!o || typeof o !== 'object' || typeof o.items !== 'object' || !o.items) return null;
    const items: Record<string, number> = {};
    for (const [k, v] of Object.entries(o.items)) if (ITEM_IDS.includes(k) && Number.isInteger(v) && v > 0) items[k] = v;
    if (!Object.keys(items).length) return null;
    return { n: num(o.n, 0), who: typeof o.who === 'string' ? o.who : TOWNSFOLK[0].id, items, coins: num(o.coins, 0, 0, 1e9), xp: num(o.xp, 0, 0, 1e6) };
  });
  const valley: Farm['valley'] = {};
  for (const p of PLACES) {
    const got = (r.valley as Record<string, Record<string, unknown>> | undefined)?.[p.id];
    if (!got || typeof got !== 'object') continue;
    const kept = Object.entries(p.needs).map(([k, n]) => [k, Math.floor(num(got[k], 0, 0, n))] as const).filter(([, n]) => n > 0);
    if (kept.length) valley[p.id] = Object.fromEntries(kept);
  }
  const counts = (raw: unknown, ids: readonly string[]): Record<string, number> => {
    const out: Record<string, number> = {};
    for (const id of ids) {
      const n = Math.floor(num((raw as Record<string, unknown> | undefined)?.[id], 0));
      if (n > 0) out[id] = n;
    }
    return out;
  };
  const friends = counts(r.friends, TOWNSFOLK.map((t) => t.id));
  const golden = counts(r.golden, CROPS.map((c) => c.id));
  const f = r.fair as Fair | null | undefined;
  const fairOk = !!f && typeof f.week === 'string' && Array.isArray(f.stalls)
    && f.stalls.every((s) => ITEM_IDS.includes(s?.item) && Array.isArray(s.goals) && s.goals.length === 3 && s.goals.every(Number.isInteger) && Number.isInteger(s.shown));
  const waits = Array.isArray(r.orderWait) ? (r.orderWait as unknown[]) : [];
  return {
    coins: num(r.coins, 0, 0, 1e12),
    xp: num(r.xp, 0),
    level: Math.round(num(r.level, 1, 1, MAX_LEVEL)),
    plots,
    barn,
    buildings,
    orders,
    orderWait: Array.from({ length: ORDER_SLOTS }, (_, i) => num(waits[i], 0)),
    made: Math.round(num(r.made, 0)),
    seed: typeof r.seed === 'string' && r.seed ? r.seed : seed,
    rainUntil: num(r.rainUntil, at),
    at: num(r.at, at),
    harvested: Math.round(num(r.harvested, 0)),
    ordersDone: Math.round(num(r.ordersDone, 0)),
    day: typeof r.day === 'string' ? r.day : '',
    dayOrders: Math.round(num(r.dayOrders, 0, 0, ORDERS_PER_DAY + 2)),
    best: Math.round(num(r.best, 1, 1, MAX_LEVEL)),
    lvOrders: Math.round(num(r.lvOrders, 0)),
    valley,
    fixed: placesDone({ valley }),
    friends,
    hearts: Object.values(friends).reduce((sum, n) => sum + heartsOf(n), 0),
    picks: Math.round(num(r.picks, 0)),
    golden,
    goldenKinds: Object.keys(golden).length,
    fair: fairOk ? f : null,
    blue: Math.round(num(r.blue, 0)),
  };
}

/** The measures the database's `hollow_counts` reads (keep the two the same). */
export const countsOf = (farm: Farm) => ({ hollow_level: farm.best, hollow_orders: farm.ordersDone, hollow_harvest: farm.harvested, hollow_places: farm.fixed, hollow_hearts: farm.hearts, hollow_golden: farm.goldenKinds, hollow_ribbons: farm.blue });
