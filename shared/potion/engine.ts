/**
 * Potion Shop's rules (docs/POTION-PLAN.md section 3) as pure functions, shared by the browser (to animate and to show
 * prices) and the `potion` server function (which is the boss: it works out every coin itself from the time and the
 * answers it marked). Formulas from the genre's published balance maths (Pecorella, "The Math of Idle Games"); no code
 * from any other game.
 */
import {
  BURST_MIN,
  DECOR,
  CUSTOMERS,
  ORDERS_PER_DAY,
  ORDER_NEED,
  ORDER_TIP_SECONDS,
  SPECIAL_TIP_TIMES,
  SPECIAL_ORDER_ODDS,
  PET_LEVELS,
  PET_LEVEL_BONUS,
  LAB_POTIONS,
  LAB_SECONDS,
  LAB_BONUS,
  SUN_FROM,
  SUN_UPGRADES,
  SUNFIRE_EACH,
  SUNCOIN_EACH,
  SUNMAGIC_SECONDS,
  GIFT_SECONDS,
  ORDERS_MAX,
  HEADSTART,
  HEADSTART_KINDS,
  NIGHT_SPEED,
  NIGHT_CAP,
  BUSY_TIP,
  PHOENIX_KEEP,
  LAB_GENIUS_BONUS,
  MOON_MAGNET,
  GIFT_MAX,
  FRONTS,
  BURST_SECONDS,
  COST_GROWTH,
  MAGIC_CAP,
  MAGIC_PER_RIGHT,
  LONGBREW_SECONDS,
  MAKERS,
  MAX_OWNED,
  MILESTONES,
  RECIPE_AT,
  CRYSTAL_AT,
  CRYSTAL_NAMES,
  CRYSTAL_COST,
  CRYSTAL_SHOPS,
  RECIPE_COST,
  RECIPE_X,
  NEW_SHOP_EASY_FROM,
  NEW_SHOP_EASY_SHARE,
  NEW_SHOP_MIN,
  QUICK_BREWS,
  RARE_BUBBLES,
  RARE_EVERY,
  RARE_STAY,
  CRAZY_MAX,
  CRAZY_ODDS,
  CRAZY_SECONDS,
  CRAZY_TIMES,
  CRAZY_START,
  ALL_BUBBLES,
  LUCKY_ODDS,
  RUSH_ODDS,
  FAST_ODDS,
  GAME_BUBBLES,
  PETS,
  PET_BONUS,
  LONGRUSH_EXTRA,
  STAR_BOOST,
  QUICKHANDS_SECONDS,
  NEST_WARMTH,
  GIFT_TIMES,
  FAST_SECONDS,
  STREAK_EVERY,
  RIVAL_TIMES,
  RIVAL_SECONDS,
  type GameBubble,
  FAST_EACH,
  FAST_MAX,
  RUSH_SECONDS,
  RUSH_TIMES,
  SEASONAL_BUBBLES,
  SHINY_ODDS,
  SHINY_TIMES,
  STREAK_MAX,
  STREAK_SECONDS,
  SLOW_CAP,
  SLOW_SPEED,
  STONE_BONUS,
  STONE_DIVISOR,
  WIZARD_EVERY,
  WIZARD_FIRST,
  WIZARD_SECONDS,
  WIZARD_STAY,
  CHARMS,
  CHARM_CHANCE_MAX,
  NEW_MAKER_KINDS,
  SHINY_FINDS,
  type CharmKind,
  SHOP_SPELLS,
  LUCKY_ANSWERS,
  SLOWMO_SECONDS,
  FROST_STAY,
  BURST_EVERY,
  CRAZY_TIME,
  CLOVER_ANSWERS,
  SHINE_ODDS,
  NET_SECONDS,
  NET_EVERY,
  SENSE_LONG_SECONDS,
  SENSE_SECONDS,
  SHIELD_KEEP,
  SPELL_LATE_SHOP,
  LONGEST_STAY,
} from './config';

/** One pupil's shop, as the server saves it (`potion_shops.shop`). */
export interface Shop {
  /** Coins to spend now. */
  coins: number;
  /** Coins made in this shop (since the last new shop). */
  earned: number;
  /** Coins made in every shop ever: moonstones come from this. */
  allTime: number;
  /** How many of each maker kind (same order as MAKERS). */
  owned: number[];
  /** Quick brew upgrades bought (0 to QUICK_BREWS.length). */
  brew: number;
  /** Recipes bought for each maker kind (same order as MAKERS, 0 to RECIPE_AT.length). Go with a new shop. */
  recipes: number[];
  /** Crystals bought for each maker kind (same order as MAKERS, 0 to CRYSTAL_AT.length): kind ×2^n. Kept through new shops. */
  crystals: number[];
  /** Seconds of full speed left. */
  magic: number;
  /** Seconds of slow speed used since the magic last ran out (stops at SLOW_CAP). */
  slowUsed: number;
  /**
   * Moonstones EARNED in all (kept through new shops, only ever goes up). Speed and the Most moonstones board use this,
   * so spending moonstones never slows the shop (James, 1 Dec 2026). Moonstones to spend = stones − spent.
   */
  stones: number;
  /** Moonstones spent on decorations, in all (only goes up). */
  spent: number;
  /** Decoration ids owned (DECOR), in the order bought. Kept through new shops. */
  decor: string[];
  /** Owned decoration ids the pupil has hidden (can be shown again). */
  hidden: string[];
  /** Shop fronts bought (FRONTS ids; the free workshop isn't stored). Kept through new shops. */
  fronts: string[];
  /** The shop front showing now ('workshop' or one bought). */
  front: string;
  /** New shops opened. */
  shops: number;
  /** The most maker kinds ever grown (1 = a little cauldron ... 8 = a floating tower). Kept through new shops. */
  kinds: number;
  /** Right answers ever. */
  right: number;
  /** The most coins earned in one shop. */
  best: number;
  /** When this was worked out to (milliseconds since 1970, server time). */
  at: number;
  /** When the wizard next pops in (ms, server time); he visits every WIZARD_EVERY seconds from then. */
  wizardAt: number;
  /** The Bubble Book: how many of each rare bubble were found (RARE_BUBBLES order). Kept through new shops. */
  found: number[];
  /** The NZ day each rare bubble was first found ('' if never). */
  foundOn: string[];
  /** The seasonal bubbles' page of the book (SEASONAL_BUBBLES order): how many of each were found, and the first day. */
  seasonFound: number[];
  seasonFoundOn: string[];
  /** Shiny ones found of each bubble (ALL_BUBBLES order: the rare ones, then the seasonal ones). Kept through new shops. */
  shiny: number[];
  /** Spells (SHOP_SPELLS order): the level bought of each, 0 = not bought. Kept through new shops. */
  spells: number[];
  /** The NZ day the Wizard's call was last used ('' if never). */
  callDay: string;
  /** Pets hatched from Dragon eggs (PETS order): how many of each. Kept for good. */
  pets: number[];
  /** A Dragon egg in the nest: the NZ day it landed and right answers that warmed it (it goes cold at the end of that day). */
  egg: { day: string; warm: number } | null;
  /** When the last bubble burst was (ms, game time; 0 if never). */
  burstAt: number;
  /** When the bubble net last caught a bubble (ms, game time; 0 if never). */
  netAt: number;
  /** A rush (rush bubble) runs from rushFrom to rushUntil (ms, server time): every maker works RUSH_TIMES as fast. 0 = none. */
  rushFrom: number;
  rushUntil: number;
  /** Today's customer orders (CUSTOMERS index, right answers needed and done, seconds tipped); paid ones stay, done. */
  orders: { day: string; list: { who: number; potion: number; need: number; done: number; tip: number; paid: boolean }[] } | null;
  /** Right answers each pet has had since it hatched (PETS order): its level comes from PET_LEVELS. Kept for good. */
  petXp: number[];
  /** Potion lab: 1 for each LAB_POTIONS potion found. Kept for good. */
  lab: number[];
  /** Sunstones earned in all and spent, and the level of each SUN_UPGRADES upgrade. Kept for good. */
  sunstones: number;
  sunSpent: number;
  sun: number[];
  /** Daily gift: the NZ day it was last given and how many school days in a row. */
  giftDay: string;
  giftRun: number;
  /** This week's right answers for the class cauldron (week = the Monday's NZ date), and the week its prize was taken. */
  week: { id: string; right: number };
  cauldronWeek: string;
  /** Sunstone spells: the NZ day Golden hour and the Dawn bubble were last used, and moonstones to spend from Moon magnet. */
  goldenDay: string;
  dawnDay: string;
  bonusStones: number;
}

export function newShop(at: number): Shop {
  return { coins: 0, earned: 0, allTime: 0, owned: MAKERS.map(() => 0), brew: 0, recipes: MAKERS.map(() => 0), crystals: MAKERS.map(() => 0), magic: 0, slowUsed: SLOW_CAP, stones: 0, spent: 0, decor: [], hidden: [], fronts: [], front: 'workshop', shops: 0, kinds: 0, right: 0, best: 0, at, wizardAt: at + WIZARD_FIRST * 1000, found: RARE_BUBBLES.map(() => 0), foundOn: RARE_BUBBLES.map(() => ''), seasonFound: SEASONAL_BUBBLES.map(() => 0), seasonFoundOn: SEASONAL_BUBBLES.map(() => ''), shiny: ALL_BUBBLES.map(() => 0), rushFrom: 0, rushUntil: 0, spells: SHOP_SPELLS.map(() => 0), callDay: '', burstAt: 0, netAt: 0, pets: PETS.map(() => 0), egg: null, orders: null, petXp: PETS.map(() => 0), lab: LAB_POTIONS.map(() => 0), sunstones: 0, sunSpent: 0, sun: SUN_UPGRADES.map(() => 0), giftDay: '', giftRun: 0, week: { id: '', right: 0 }, cauldronWeek: '', goldenDay: '', dawnDay: '', bonusStones: 0 };
}

const finite = (v: unknown, min = 0): number => (typeof v === 'number' && Number.isFinite(v) && v >= min ? v : min);
const whole = (v: unknown, max: number): number => Math.min(max, Math.floor(finite(v)));

/** Reads a saved shop safely: anything odd becomes its starting value. */
export function parseShop(raw: unknown, at: number): Shop {
  if (!raw || typeof raw !== 'object') return newShop(at);
  const r = raw as Record<string, unknown>;
  const owned = Array.isArray(r.owned) ? r.owned : [];
  const shop: Shop = {
    coins: finite(r.coins),
    earned: finite(r.earned),
    allTime: finite(r.allTime),
    owned: MAKERS.map((_, i) => whole(owned[i], MAX_OWNED)),
    brew: whole(r.brew, QUICK_BREWS.length),
    recipes: MAKERS.map((_, i) => Math.min(whole((Array.isArray(r.recipes) ? r.recipes : [])[i], RECIPE_AT.length), recipesOpen(whole(owned[i], MAX_OWNED)))),
    crystals: MAKERS.map((_, i) => whole((Array.isArray(r.crystals) ? r.crystals : [])[i], CRYSTAL_AT.length)),
    magic: finite(r.magic),
    slowUsed: Math.min(NIGHT_CAP, finite(r.slowUsed, 0)),
    stones: whole(r.stones, MAX_STONES),
    ...decorOf(r),
    shops: whole(r.shops, 100_000),
    kinds: whole(r.kinds, MAKERS.length),
    right: whole(r.right, 100_000_000),
    best: finite(r.best),
    at: typeof r.at === 'number' && Number.isFinite(r.at) ? r.at : at,
    wizardAt: typeof r.wizardAt === 'number' && Number.isFinite(r.wizardAt) ? r.wizardAt : at + WIZARD_FIRST * 1000,
    found: countsOf(r.found, RARE_BUBBLES.length),
    foundOn: daysOf(r.foundOn, RARE_BUBBLES.length),
    seasonFound: countsOf(r.seasonFound, SEASONAL_BUBBLES.length),
    seasonFoundOn: daysOf(r.seasonFoundOn, SEASONAL_BUBBLES.length),
    shiny: countsOf(r.shiny, ALL_BUBBLES.length),
    rushFrom: finite(r.rushFrom),
    rushUntil: finite(r.rushUntil),
    spells: SHOP_SPELLS.map((sp, i) => whole((Array.isArray(r.spells) ? r.spells : [])[i], sp.costs.length)),
    callDay: typeof r.callDay === 'string' && /^\d{4}-\d{2}-\d{2}(#2)?$/.test(r.callDay) ? r.callDay : '',
    pets: PETS.map((_, i) => whole((Array.isArray(r.pets) ? r.pets : [])[i], 10_000)),
    egg: eggOf(r.egg),
    burstAt: finite(r.burstAt),
    netAt: finite(r.netAt),
    orders: ordersOf(r.orders),
    petXp: PETS.map((_, i) => whole((Array.isArray(r.petXp) ? r.petXp : [])[i], 100_000_000)),
    lab: LAB_POTIONS.map((_, i) => whole((Array.isArray(r.lab) ? r.lab : [])[i], 1)),
    sunstones: whole(r.sunstones, 1_000_000),
    sunSpent: whole(r.sunSpent, 1_000_000),
    sun: SUN_UPGRADES.map((u, i) => whole((Array.isArray(r.sun) ? r.sun : [])[i], u.costs.length)),
    giftDay: isDay(r.giftDay) ? (r.giftDay as string) : '',
    giftRun: whole(r.giftRun, 100_000),
    week: weekOf(r.week),
    cauldronWeek: isDay(r.cauldronWeek) ? (r.cauldronWeek as string) : '',
    goldenDay: isDay(r.goldenDay) ? (r.goldenDay as string) : '',
    dawnDay: isDay(r.dawnDay) ? (r.dawnDay as string) : '',
    bonusStones: whole(r.bonusStones, MAX_STONES),
  };
  shop.sunSpent = Math.min(shop.sunSpent, shop.sunstones);
  shop.magic = Math.min(magicCap(shop), shop.magic); // the phoenix charm holds more
  return shop;
}

const isDay = (v: unknown): boolean => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
function ordersOf(raw: unknown): Shop['orders'] {
  const o = raw as { day?: unknown; list?: unknown } | null | undefined;
  if (!o || !isDay(o.day) || !Array.isArray(o.list)) return null;
  const list = o.list.slice(0, ORDERS_MAX).map((x) => {
    const e = (x ?? {}) as Record<string, unknown>;
    const need = Math.max(1, whole(e.need, ORDER_NEED[1]));
    const done = Math.min(need, whole(e.done, need));
    // Older saves paid the tip as soon as an order was done.
    return { who: whole(e.who, CUSTOMERS.length - 1), potion: whole(e.potion, LAB_POTIONS.length - 1), need, done, tip: whole(e.tip, 100_000), paid: typeof e.paid === 'boolean' ? e.paid && done >= need : done >= need };
  });
  return { day: o.day as string, list };
}
function weekOf(raw: unknown): Shop['week'] {
  const w = raw as { id?: unknown; right?: unknown } | null | undefined;
  return w && isDay(w.id) ? { id: w.id as string, right: whole(w.right, 100_000) } : { id: '', right: 0 };
}
const countsOf = (v: unknown, n: number): number[] => Array.from({ length: n }, (_, i) => whole((Array.isArray(v) ? v : [])[i], 1_000_000));
const daysOf = (v: unknown, n: number): string[] =>
  Array.from({ length: n }, (_, i) => {
    const d = (Array.isArray(v) ? v : [])[i];
    return typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : '';
  });

const DECOR_IDS = new Set(DECOR.map((d) => d.id));
const FRONT_IDS = new Set(FRONTS.map((f) => f.id));

/** A saved shop's decorations, read safely: known ids only, no repeats, hidden only if owned, never more spent than earned. */
/** The most moonstones a saved shop keeps (was 1 million, too few once prices reached 5 million in all, 6 Dec 2026). */
const MAX_STONES = 1_000_000_000;

function decorOf(r: Record<string, unknown>): Pick<Shop, 'spent' | 'decor' | 'hidden' | 'fronts' | 'front'> {
  const ids = (v: unknown, known: Set<string>) => [...new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && known.has(x)) : [])];
  const decor = ids(r.decor, DECOR_IDS);
  const fronts = ids(r.fronts, FRONT_IDS).filter((id) => id !== 'workshop');
  const front = typeof r.front === 'string' && fronts.includes(r.front) ? r.front : 'workshop';
  const stones = whole(r.stones, MAX_STONES);
  return { spent: Math.min(stones + whole(r.bonusStones, MAX_STONES), whole(r.spent, MAX_STONES)), decor, hidden: ids(r.hidden, DECOR_IDS).filter((id) => decor.includes(id)), fronts, front };
}

/** Moonstones the pupil can spend now: earned minus spent. Spending never changes speed. */
export const stonesToSpend = (shop: Pick<Shop, 'stones' | 'spent'> & Partial<Pick<Shop, 'bonusStones'>>): number => Math.max(0, shop.stones + (shop.bonusStones ?? 0) - shop.spent);

/** Buys a decoration with moonstones. Null for an unknown id, one already owned, or one the pupil can't afford. */
export function buyDecor(shop: Shop, id: string): Shop | null {
  const d = DECOR.find((x) => x.id === id);
  if (!d || shop.decor.includes(id) || stonesToSpend(shop) < d.cost || !decorOnSale(d, shop.at)) return null;
  return { ...shop, owned: [...shop.owned], spent: shop.spent + d.cost, decor: [...shop.decor, id] };
}

/** Is a decoration on sale at `at` (ms)? Event ones only in their NZ months. */
export function decorOnSale(d: { months?: readonly number[] }, at: number): boolean {
  return !d.months || d.months.includes(nzMonth(at));
}

/** Buys a shop front with moonstones and moves into it. Null for an unknown id, the workshop, one owned, or one too dear. */
export function buyFront(shop: Shop, id: string): Shop | null {
  const f = FRONTS.find((x) => x.id === id);
  if (!f || f.cost <= 0 || shop.fronts.includes(id) || stonesToSpend(shop) < f.cost) return null;
  return { ...shop, owned: [...shop.owned], spent: shop.spent + f.cost, fronts: [...shop.fronts, id], front: id };
}

/** Moves into a shop front the pupil owns (the workshop is always owned). Null if it isn't owned. */
export function showFront(shop: Shop, id: string): Shop | null {
  if (id !== 'workshop' && !shop.fronts.includes(id)) return null;
  return { ...shop, owned: [...shop.owned], front: id };
}

/** Hides (on = true) or shows an owned decoration. Null if it isn't owned. */
export function hideDecor(shop: Shop, id: string, on: boolean): Shop | null {
  if (!shop.decor.includes(id)) return null;
  const hidden = shop.hidden.filter((x) => x !== id);
  return { ...shop, owned: [...shop.owned], hidden: on ? [...hidden, id] : hidden };
}

/** The price of the next one of a kind when you own `owned`: first cost × 1.15^owned. */
export const costOf = (kind: number, owned: number): number => MAKERS[kind].cost * COST_GROWTH ** owned;

/** The price of the next `n` together: first cost × 1.15^owned × (1.15^n − 1) / 0.15. */
export const bulkCost = (kind: number, owned: number, n: number): number =>
  n <= 0 ? 0 : (costOf(kind, owned) * (COST_GROWTH ** n - 1)) / (COST_GROWTH - 1);

/** The most of a kind `coins` can buy: floor(log(coins × 0.15 / next price + 1) / log 1.15), never past MAX_OWNED. */
export function maxAfford(kind: number, owned: number, coins: number): number {
  if (coins <= 0 || owned >= MAX_OWNED) return 0;
  let n = Math.floor(Math.log((coins * (COST_GROWTH - 1)) / costOf(kind, owned) + 1) / Math.log(COST_GROWTH));
  // Rounding can be one out either way: settle on the exact answer.
  while (n > 0 && bulkCost(kind, owned, n) > coins) n--;
  while (bulkCost(kind, owned, n + 1) <= coins) n++;
  return Math.min(n, MAX_OWNED - owned);
}

/** How many times a kind's coins double: once for each milestone its count has passed. */
export const doublings = (owned: number): number => MILESTONES.filter((m) => owned >= m).length;

/** How many Recipes a kind has unlocked when you own `owned` of it. */
export const recipesOpen = (owned: number): number => RECIPE_AT.filter((m) => owned >= m).length;

/** What a kind's Recipes multiply it by. */
export const recipeBoost = (kind: number, bought: number): number => RECIPE_X[kind] ** bought;

/** Rounds to 2 figures (prices a pupil reads: 610,000 not 606,834). */
const twoFigures = (n: number): number => {
  if (n < 100) return Math.round(n);
  const step = 10 ** (Math.floor(Math.log10(n)) - 1);
  return Math.round(n / step) * step;
};

/** The price of a kind's Recipe number `j` (0 = the first): RECIPE_COST × that kind's price at the unlock count. */
export const recipeCost = (kind: number, j: number): number => twoFigures(RECIPE_COST * costOf(kind, RECIPE_AT[j]));

/** The next Recipe for a kind: its number (0 = first), price, multiplier, the count that unlocks it and whether it has. Null after the last. */
export function nextRecipe(shop: Pick<Shop, 'owned' | 'recipes'>, kind: number) {
  const j = shop.recipes[kind] ?? 0;
  if (j >= RECIPE_AT.length) return null;
  return { j, cost: recipeCost(kind, j), times: RECIPE_X[kind], at: RECIPE_AT[j], open: shop.owned[kind] >= RECIPE_AT[j] };
}

/** The price of a kind's Crystal number `j` (0 = the first): CRYSTAL_COST × that kind's price at the unlock count. */
export const crystalCost = (kind: number, j: number): number => twoFigures(CRYSTAL_COST * costOf(kind, CRYSTAL_AT[j]));

/** What a kind's Crystals multiply it by (×2 for the first, ×4 in all for two, …). */
export const crystalBoost = (bought: number): number => 2 ** bought;

/** The next Crystal for a kind (null after the last, or before shop CRYSTAL_SHOPS): its number, price, the count that unlocks it and whether it has. */
export function nextCrystal(shop: Pick<Shop, 'owned' | 'crystals' | 'shops'> & CharmShop, kind: number) {
  const j = shop.crystals?.[kind] ?? 0;
  if (shop.shops < CRYSTAL_SHOPS || j >= CRYSTAL_AT.length) return null;
  // Crystal glow (sunstone spell): half as many makers unlock each one.
  const at = sunHas(shop, 'crystalglow') ? CRYSTAL_AT[j] / 2 : CRYSTAL_AT[j];
  return { j, name: CRYSTAL_NAMES[j], cost: crystalCost(kind, j), times: crystalBoost(j + 1), at, open: shop.owned[kind] >= at };
}

/** Buys a kind's next Crystal. Null if there is none left, it isn't unlocked yet, or it can't be afforded. */
export function buyCrystal(shop: Shop, kind: number): Shop | null {
  const up = nextCrystal(shop, kind);
  if (!up || !up.open || shop.coins < up.cost) return null;
  const crystals = [...shop.crystals];
  crystals[kind] += 1;
  return { ...shop, owned: [...shop.owned], crystals, coins: Math.max(0, shop.coins - up.cost) };
}

/** Buys a kind's next Recipe. Null if there is none left, it isn't unlocked yet, or it can't be afforded. */
export function buyRecipe(shop: Shop, kind: number): Shop | null {
  if (!Number.isInteger(kind) || kind < 0 || kind >= MAKERS.length) return null;
  const up = nextRecipe(shop, kind);
  if (!up || !up.open || up.cost > shop.coins * (1 + 1e-9)) return null;
  const recipes = [...shop.recipes];
  recipes[kind] += 1;
  return { ...shop, owned: [...shop.owned], recipes, coins: Math.max(0, shop.coins - up.cost) };
}

/** What moonstones multiply everything by. */
export const stoneBoost = (stones: number): number => 1 + STONE_BONUS * stones;

/** Coins a second one kind makes at full speed. */
export const kindSpeed = (shop: Pick<Shop, 'owned' | 'stones' | 'recipes'> & Partial<Pick<Shop, 'crystals'>> & CharmShop, kind: number): number =>
  MAKERS[kind].rate * (shop.owned[kind] ?? 0) * 2 ** doublings(shop.owned[kind] ?? 0) * recipeBoost(kind, shop.recipes[kind] ?? 0) * crystalBoost(shop.crystals?.[kind] ?? 0) * stoneBoost(shop.stones) *
  shopCharm(shop) * (NEW_MAKER_KINDS.includes(kind) ? 1 + charmSum(shop, 'newMakers') : 1);

/** A shop's Bubble Book counts, for its charms (missing = no charms). */
export type CharmShop = Partial<Pick<Shop, 'found' | 'shiny' | 'pets' | 'petXp' | 'lab' | 'sun'>>;

/** How many times a rare bubble counts for its charm: each find, and SHINY_FINDS for a shiny one. */
export const charmFinds = (shop: CharmShop, tier: number): number => (shop.found?.[tier] ?? 0) + (SHINY_FINDS - 1) * (shop.shiny?.[tier] ?? 0);

/** What all the charms of one kind add up to (a share, or seconds for rush and magic). */
export const charmSum = (shop: CharmShop, kind: CharmKind): number =>
  CHARMS.reduce((sum, c, tier) => (c.kind === kind ? sum + c.each * charmFinds(shop, tier) : sum), 0);

/** What the shop charms multiply every maker by. */
export const shopCharm = (shop: CharmShop): number => (1 + charmSum(shop, 'shop')) * petBoost(shop) * labBoost(shop) * sunBoost(shop);

/** Pets: each kind owned makes the whole shop PET_BONUS faster (James's Dragon egg, 6 Dec 2026 NZ). */
export const petBoost = (shop: CharmShop): number =>
  1 + PET_BONUS * (shop.pets ?? []).filter((n) => n > 0).length + PET_LEVEL_BONUS * PETS.reduce((sum, _, i) => sum + petLevel(shop, i), 0);
/** A pet's level (0 = just hatched, PET_LEVELS.length = grown), from the right answers it has had. 0 if not owned. */
export const petLevel = (shop: CharmShop, i: number): number =>
  (shop.pets?.[i] ?? 0) > 0 ? PET_LEVELS.filter((n) => (shop.petXp?.[i] ?? 0) >= n).length : 0;
/** Potion lab: each potion found makes the whole shop LAB_BONUS faster. */
export const labBoost = (shop: CharmShop): number => 1 + (sunHas(shop, 'labgenius') ? LAB_GENIUS_BONUS : LAB_BONUS) * (shop.lab ?? []).filter((n) => n > 0).length;
/** Sun fire: each level makes every maker SUNFIRE_EACH faster. */
export const sunLevel = (shop: CharmShop, id: string): number => shop.sun?.[SUN_UPGRADES.findIndex((u) => u.id === id)] ?? 0;
/** Has the pupil bought this sunstone spell? */
export const sunHas = (shop: CharmShop, id: string): boolean => sunLevel(shop, id) > 0;
export const sunBoost = (shop: CharmShop): number => 1 + SUNFIRE_EACH * sunLevel(shop, 'sunfire');
/** Sun gold: every prize (seconds-of-speed prizes and the wizard's) this many times as big. */
export const prizeBoost = (shop: CharmShop): number => 1 + SUNCOIN_EACH * sunLevel(shop, 'suncoin');

/** A saved Dragon egg, read safely. */
function eggOf(raw: unknown): Shop['egg'] {
  const e = raw as { day?: unknown; warm?: unknown } | null | undefined;
  return e && typeof e.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.day) && Number.isInteger(e.warm) ? { day: e.day, warm: Math.max(0, Math.min(1000, e.warm as number)) } : null;
}

/** How many times as often crazy, lucky or rare bubbles come (at most CHARM_CHANCE_MAX). */
export const chanceCharm = (shop: CharmShop, kind: 'crazy' | 'lucky' | 'rare'): number => Math.min(CHARM_CHANCE_MAX, 1 + charmSum(shop, kind));

/** Seconds of full speed a right answer gives: MAGIC_PER_RIGHT, and LONGBREW_SECONDS more for each Long brew level. */
export const magicPerRight = (shop: Partial<Pick<Shop, 'spells'>>): number => MAGIC_PER_RIGHT + LONGBREW_SECONDS * spellLevel(shop, 'longbrew');

/** Seconds of magic the bottle holds (the phoenix charm adds to MAGIC_CAP). */
export const magicCap = (shop: CharmShop): number => MAGIC_CAP + charmSum(shop, 'magic') + SUNMAGIC_SECONDS * sunLevel(shop, 'sunmagic');

/** Seconds a rush bubble brings (the moonbeam charm adds to RUSH_SECONDS). */
export const rushSeconds = (shop: CharmShop & Partial<Pick<Shop, 'spells'>>): number => RUSH_SECONDS + (LONGRUSH_EXTRA[spellLevel(shop, 'longrush')] ?? 0) + charmSum(shop, 'rush');
/** Star charm: how many times as often the bubbles rarer than 1 in 1,000 come. */
export const starBoost = (shop: Partial<Pick<Shop, 'spells'>>): number => STAR_BOOST[spellLevel(shop, 'star')] ?? 1;
/** Seconds of fast fingers (Quick hands adds QUICKHANDS_SECONDS a level). */
export const fastSeconds = (shop: Partial<Pick<Shop, 'spells'>>): number => FAST_SECONDS + QUICKHANDS_SECONDS * spellLevel(shop, 'quickhands');
/** Right answers to hatch a Dragon egg (Warm nest). */
export const eggWarmth = (shop: Partial<Pick<Shop, 'spells'>>): number => NEST_WARMTH[spellLevel(shop, 'nest')] ?? NEST_WARMTH[0];
/** A streak bubble every this many right in a row (Hot streak). */
export const streakEvery = (shop: Partial<Pick<Shop, 'spells'>>): number => STREAK_EVERY - spellLevel(shop, 'hotstreak');
/** How many times as often a special bubble comes: charms for crazy and lucky, Game master doubles game bubbles. */
export const specialBoost = (shop: CharmShop & Partial<Pick<Shop, 'spells'>>, kind: Special): number =>
  kind === 'crazy' || kind === 'lucky' ? chanceCharm(shop, kind) : GAME_BUBBLES.some((g) => g.id === kind) ? 1 + spellLevel(shop, 'gamemaster') : kind === 'rush' && sunHas(shop, 'rushmagnet') ? 2 : 1;
/** The first rare bubble Star charm helps (rarer than 1 in 1,000). */
export const STAR_FROM = RARE_BUBBLES.findIndex((b) => b.odds > 1000);

/** Coins a second the whole shop makes at full speed. */
export const speed = (shop: Pick<Shop, 'owned' | 'stones' | 'recipes'> & Partial<Pick<Shop, 'crystals'>> & CharmShop): number => MAKERS.reduce((sum, _, i) => sum + kindSpeed(shop, i), 0);

/** Seconds of coins a right answer brings now. */
export const burstSeconds = (brew: number): number => (brew > 0 ? QUICK_BREWS[Math.min(brew, QUICK_BREWS.length) - 1].seconds : BURST_SECONDS);

/** Coins a right answer brings now. */
export const burstOf = (shop: Pick<Shop, 'owned' | 'stones' | 'brew' | 'recipes'>): number =>
  Math.max(BURST_MIN * stoneBoost(shop.stones), burstSeconds(shop.brew) * speed(shop));

function earn(shop: Shop, coins: number): void {
  shop.coins += coins;
  shop.earned += coins;
  shop.allTime += coins;
  if (shop.earned > shop.best) shop.best = shop.earned;
}

/**
 * The shop worked out to `to` (ms): full speed while it has magic, then slow speed (1%) for at most 8 hours, then
 * nothing more until the next right answer. Time never goes backwards.
 *
 * `freeUntil` (ms): slow speed before then doesn't stop and doesn't use up the 8 hours. It is the end of a day the pupil
 * got all their right answers in: they can't answer again to wake the shop, so it keeps selling until bubbles are back
 * (James, 30 Nov 2026: his coins sat still at 97 with the day's 100 done).
 */
export function advance(shop: Shop, to: number, freeUntil = 0): Shop {
  // A rush in this time: worked out in three parts (before, the rush itself, after).
  const rs = Math.max(shop.at, shop.rushFrom);
  const re = Math.min(to, shop.rushUntil);
  if (re <= rs) return advancePlain(shop, to, freeUntil);
  return advancePlain(rushTo(advancePlain(shop, rs, freeUntil), re), to, freeUntil);
}

/** A rush from the shop's time to `to`: RUSH_TIMES full speed, magic or not (it uses up magic as full speed does). */
function rushTo(shop: Shop, to: number): Shop {
  const next = { ...shop, owned: [...shop.owned] };
  const seconds = Math.max(0, (to - shop.at) / 1000);
  next.at = Math.max(shop.at, to);
  earn(next, RUSH_TIMES * speed(next) * seconds);
  next.magic = Math.max(0, next.magic - seconds);
  return next;
}

/** A rush bubble popped at `now` (the shop worked out to now): RUSH_SECONDS of rush, or that much more of one running. */
export function popRush(shop: Shop, now: number): Shop {
  const running = shop.rushUntil > now;
  return { ...shop, owned: [...shop.owned], rushFrom: running ? shop.rushFrom : now, rushUntil: (running ? shop.rushUntil : now) + rushSeconds(shop) * 1000 };
}

/** Seconds of rush left at `now`. */
export const rushLeft = (shop: Pick<Shop, 'rushFrom' | 'rushUntil'>, now: number): number => (now >= shop.rushFrom && now < shop.rushUntil ? (shop.rushUntil - now) / 1000 : 0);

function advancePlain(shop: Shop, to: number, freeUntil = 0): Shop {
  const next = { ...shop, owned: [...shop.owned] };
  const seconds = Math.max(0, (to - shop.at) / 1000);
  next.at = Math.max(shop.at, to);
  if (seconds === 0) return next;
  const fast = Math.min(seconds, next.magic);
  // Slow speed starts when the magic runs out: first the part before `freeUntil` (not counted), then up to the 8 hours.
  const slowAll = seconds - fast;
  const free = Math.min(slowAll, Math.max(0, (freeUntil - shop.at) / 1000 - fast));
  const counted = slowAll - free;
  const slow = free + Math.min(counted, slowCap(next) - next.slowUsed);
  const perSecond = speed(next);
  earn(next, perSecond * (fast + slowSpeed(next) * Math.max(0, slow)));
  next.magic -= fast;
  if (counted > 0) next.slowUsed = Math.min(slowCap(next), next.slowUsed + counted);
  return next;
}

/** Has the shop stopped selling (no magic, its slow hours used up, and no full day keeping it open)? `shop` is worked out to now. */
export const shopStopped = (shop: Pick<Shop, 'magic' | 'slowUsed' | 'at'> & CharmShop, freeUntil = 0): boolean =>
  shop.magic <= 0 && shop.slowUsed >= slowCap(shop) && shop.at >= freeUntil;
/** Slow speed (no magic) and how long it lasts: Night shift (sunstone spell) makes both bigger. */
export const slowSpeed = (shop: CharmShop): number => (sunHas(shop, 'nightshift') ? NIGHT_SPEED : SLOW_SPEED);
export const slowCap = (shop: CharmShop): number => (sunHas(shop, 'nightshift') ? NIGHT_CAP : SLOW_CAP);

/** What one right answer does: a burst of coins and 15 seconds more magic (a too-quick one brings nothing but counts). */
export function rightAnswer(shop: Shop, quick = false): Shop {
  const next = { ...shop, owned: [...shop.owned], right: shop.right + 1 };
  if (quick) return next;
  earn(next, burstOf(next));
  next.magic = Math.min(magicCap(next), next.magic + magicPerRight(next));
  next.slowUsed = 0;
  return next;
}

/** Buys `n` of a kind. Null if it can't be afforded, or the kind isn't open yet (the one before must be owned). */
export function buyMakers(shop: Shop, kind: number, n: number): Shop | null {
  if (!Number.isInteger(kind) || kind < 0 || kind >= MAKERS.length || !Number.isInteger(n) || n < 1) return null;
  if (!kindOpen(shop, kind) || shop.owned[kind] + n > MAX_OWNED) return null;
  const price = bulkCost(kind, shop.owned[kind], n);
  if (price > shop.coins * (1 + 1e-9)) return null;
  const owned = [...shop.owned];
  owned[kind] += n;
  return { ...shop, owned, coins: Math.max(0, shop.coins - price), kinds: Math.max(shop.kinds, kind + 1) };
}

/** A kind can be bought once the kind before it is owned (the first always). */
export const kindOpen = (shop: Pick<Shop, 'owned'>, kind: number): boolean => kind === 0 || shop.owned[kind - 1] > 0;

/** The next Quick brew upgrade, or null when all are bought. */
export const nextBrew = (shop: Pick<Shop, 'brew'>) => QUICK_BREWS[shop.brew] ?? null;

/** Buys the next Quick brew upgrade. Null if there is none left or it can't be afforded. */
export function buyBrew(shop: Shop): Shop | null {
  const up = nextBrew(shop);
  if (!up || up.cost > shop.coins * (1 + 1e-9)) return null;
  return { ...shop, owned: [...shop.owned], coins: Math.max(0, shop.coins - up.cost), brew: shop.brew + 1 };
}

/** Moonstones in all for coins made ever: floor(cube root(all-time coins / 100,000)). */
export const stonesFor = (allTime: number): number => Math.floor(Math.cbrt(Math.max(0, allTime) / STONE_DIVISOR) + 1e-9);

/** Moonstones a new shop would add now. */
export const newShopGain = (shop: Pick<Shop, 'allTime' | 'stones'>): number => Math.max(0, stonesFor(shop.allTime) - shop.stones);

type ShopStones = Pick<Shop, 'allTime' | 'stones'> & Partial<Pick<Shop, 'shops'>>;

/** Fewest moonstones a new shop must add: 10, and as many as you have (so it doubles them), or from Shop
 * NEW_SHOP_EASY_FROM on half as many (so later shops don't each take 4 times as long). */
export const newShopNeed = (shop: Pick<Shop, 'stones'> & Partial<Pick<Shop, 'shops'>>): number =>
  Math.max(NEW_SHOP_MIN, Math.ceil(shop.stones * ((shop.shops ?? 0) + 1 >= NEW_SHOP_EASY_FROM ? NEW_SHOP_EASY_SHARE : 1)));

/** A new shop is allowed once it adds at least newShopNeed moonstones. */
export const canOpenNewShop = (shop: ShopStones): boolean => newShopGain(shop) >= newShopNeed(shop);

/** All-time coins needed before a new shop is allowed (for the "next new shop" bar). */
export function coinsForNewShop(shop: Pick<Shop, 'stones'> & Partial<Pick<Shop, 'shops'>>): number {
  const total = shop.stones + newShopNeed(shop);
  return total ** 3 * STONE_DIVISOR;
}

/** Starts again with more moonstones: coins, makers, Quick brews and Recipes go; moonstones, Crystals, kinds, right answers and best stay. Null if not allowed. */
export function openNewShop(shop: Shop): Shop | null {
  if (!canOpenNewShop(shop)) return null;
  return {
    ...shop,
    earned: 0,
    // Sunstone spells: Phoenix purse keeps some coins, Head start some makers, Sun memory the Recipes, Moon magnet more to spend.
    coins: sunHas(shop, 'phoenixpurse') ? Math.floor(shop.coins * PHOENIX_KEEP) : 0,
    owned: MAKERS.map((_, i) => (i < HEADSTART_KINDS ? HEADSTART[sunLevel(shop, 'headstart')] ?? 0 : 0)),
    brew: 0,
    recipes: sunHas(shop, 'sunmemory') ? [...shop.recipes] : MAKERS.map(() => 0),
    stones: shop.stones + newShopGain(shop),
    bonusStones: shop.bonusStones + (sunHas(shop, 'moonmagnet') ? Math.floor(newShopGain(shop) * MOON_MAGNET) : 0),
    shops: shop.shops + 1,
    sunstones: shop.sunstones + sunGain(shop),
  };
}

/** Sunstones the next new shop brings: from shop SUN_FROM on, the new shop's number − SUN_FROM + 1. */
export const sunGain = (shop: Pick<Shop, 'shops'>): number => Math.max(0, shop.shops + 1 - SUN_FROM + 1);

/** Buys the next level of a sun upgrade with sunstones. */
export function buySun(shop: Shop, id: string): Shop | null {
  const i = SUN_UPGRADES.findIndex((u) => u.id === id);
  if (i < 0) return null;
  const cost = SUN_UPGRADES[i].costs[shop.sun[i]];
  if (cost === undefined || shop.sunstones - shop.sunSpent < cost) return null;
  return { ...shop, owned: [...shop.owned], sunSpent: shop.sunSpent + cost, sun: shop.sun.map((n, j) => (j === i ? n + 1 : n)) };
}

/** What a potion-lab mix costs now: LAB_SECONDS of full speed (no prize boost). */
export const labCost = (shop: Pick<Shop, 'owned' | 'stones' | 'recipes'> & CharmShop): number =>
  Math.max(speed(shop) * LAB_SECONDS, (LAB_SECONDS / 7) * BURST_MIN * stoneBoost(shop.stones)) * (sunHas(shop, 'labgenius') ? 0.5 : 1);
/** The potion two ingredients make (LAB_POTIONS index), or -1. */
export const labPotion = (a: number, b: number): number => LAB_POTIONS.findIndex((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a));
/** Mixes two ingredients: pays labCost and finds the potion. Null if it's known already or too dear. */
export function mixPotion(shop: Shop, a: number, b: number): Shop | null {
  const i = labPotion(a, b);
  const cost = labCost(shop);
  if (i < 0 || shop.lab[i] > 0 || shop.coins < cost) return null;
  return { ...shop, owned: [...shop.owned], coins: shop.coins - cost, lab: shop.lab.map((n, j) => (j === i ? 1 : n)) };
}

/** Today's orders (made once a day from the pupil's secret): ORDERS_PER_DAY customers, some special. */
export function dayOrders(seed: string, day: string, shop: CharmShop = {}): NonNullable<Shop['orders']> {
  const busy = sunHas(shop, 'busyday');
  const list = Array.from({ length: busy ? ORDERS_MAX : ORDERS_PER_DAY }, (_, i) => {
    const special = drawFrom(`${seed}:order:${day}:${i}:special`) < 1 / SPECIAL_ORDER_ODDS;
    const pool = CUSTOMERS.map((c, j) => ({ c, j })).filter((x) => !!x.c.special === special);
    const who = pool[Math.floor(drawFrom(`${seed}:order:${day}:${i}:who`) * pool.length)].j;
    const need = ORDER_NEED[0] + Math.floor(drawFrom(`${seed}:order:${day}:${i}:need`) * (ORDER_NEED[1] - ORDER_NEED[0] + 1));
    const potion = Math.floor(drawFrom(`${seed}:order:${day}:${i}:potion`) * LAB_POTIONS.length);
    return { who, potion, need, done: 0, tip: need * ORDER_TIP_SECONDS * (special ? SPECIAL_TIP_TIMES : 1) * (busy ? BUSY_TIP : 1), paid: false };
  });
  return { day, list };
}

/** A finished order waiting for its tip to be collected (James, 14 Dec 2026 NZ: the pupil taps it). */
export const orderReady = (o: { need: number; done: number; paid: boolean }): boolean => o.done >= o.need && !o.paid;
/** Orders finished and not yet collected. */
export const ordersReady = (shop: Pick<Shop, 'orders'>): number => (shop.orders?.list ?? []).filter(orderReady).length;
/** Collects a finished order's tip: its seconds of full speed, as coins. Null if it isn't ready. */
export function collectOrder(shop: Shop, i: number): Shop | null {
  const o = shop.orders?.list[i];
  if (!shop.orders || !o || !orderReady(o)) return null;
  const paid = addCoins(shop, secondsPrize(shop, o.tip));
  return { ...paid, orders: { day: shop.orders.day, list: shop.orders.list.map((x, j) => (j === i ? { ...x, paid: true } : x)) } };
}

/** The school day before `day` (Friday for a Monday or weekend day), as YYYY-MM-DD. */
export function schoolDayBefore(day: string): string {
  const d = new Date(`${day}T12:00:00Z`);
  do d.setUTCDate(d.getUTCDate() - 1);
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6);
  return d.toISOString().slice(0, 10);
}
/** The Monday of `day`'s week (YYYY-MM-DD): the class cauldron's week. */
export function weekId(day: string): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/** Seconds a kind's next one takes to pay for itself at full speed. Infinity if it makes nothing. */
export function paybackSeconds(shop: Pick<Shop, 'owned' | 'stones' | 'recipes'>, kind: number): number {
  const before = kindSpeed(shop, kind);
  const owned = [...shop.owned];
  owned[kind] += 1;
  const gain = kindSpeed({ ...shop, owned }, kind) - before;
  return gain > 0 ? costOf(kind, shop.owned[kind]) / gain : Infinity;
}

/** One thing to buy or do next, for the next-step line. */
export type NextStep =
  | { kind: 'answer' }
  | { kind: 'buy'; maker: number; payback: number }
  | { kind: 'brew' }
  | { kind: 'recipe'; maker: number }
  | { kind: 'save'; maker: number; short: number }
  | { kind: 'new-shop'; gain: number };

/**
 * The next-step line (plan section 5, question 7). Never decides for the pupil; it says what pays back fastest:
 * a new shop when one is allowed, else the open thing that pays for itself fastest and can be bought now,
 * else what to save for and how much is still needed, else "answer to earn coins".
 */
export function nextStep(shop: Shop): NextStep {
  if (canOpenNewShop(shop)) return { kind: 'new-shop', gain: newShopGain(shop) };
  const options = MAKERS.map((_, i) => i).filter((i) => kindOpen(shop, i) && shop.owned[i] < MAX_OWNED);
  const brew = nextBrew(shop);
  if (brew && brew.cost <= shop.coins && speed(shop) * burstSeconds(shop.brew) >= BURST_MIN) return { kind: 'brew' };
  // Best = soonest paid back counting the wait to afford it (at full speed), so a much better kind a few seconds away
  // beats a cheap one you can buy now (James, 29 Nov 2026: it kept saying "Little cauldron" with herb gardens near).
  const rate = speed(shop);
  const wait = (i: number) => {
    const short = costOf(i, shop.owned[i]) - shop.coins;
    return short <= 0 ? 0 : rate > 0 ? short / rate : Infinity;
  };
  const score = (i: number) => wait(i) + paybackSeconds(shop, i);
  const best = [...options].sort((a, b) => score(a) - score(b) || paybackSeconds(shop, a) - paybackSeconds(shop, b));
  const top = best[0];
  // A Recipe that can be bought now wins when it pays for itself sooner than the best maker would (wait included).
  const recipe = MAKERS.map((_, i) => i)
    .map((i) => ({ i, up: nextRecipe(shop, i), gain: kindSpeed(shop, i) * (RECIPE_X[i] - 1) }))
    .filter((r) => r.up && r.up.open && r.up.cost <= shop.coins && r.gain > 0)
    .sort((a, b) => a.up!.cost / a.gain - b.up!.cost / b.gain)[0];
  if (recipe && (top === undefined || recipe.up!.cost / recipe.gain <= score(top))) return { kind: 'recipe', maker: recipe.i };
  if (top === undefined) return { kind: 'answer' };
  if (wait(top) === 0) return { kind: 'buy', maker: top, payback: paybackSeconds(shop, top) };
  return { kind: 'save', maker: top, short: costOf(top, shop.owned[top]) - shop.coins };
}

const NAMES: readonly [number, string][] = [
  [1e33, 'decillion'],
  [1e30, 'nonillion'],
  [1e27, 'octillion'],
  [1e24, 'septillion'],
  [1e21, 'sextillion'],
  [1e18, 'quintillion'],
  [1e15, 'quadrillion'],
  [1e12, 'trillion'],
  [1e9, 'billion'],
  [1e6, 'million'],
];

/** A number of coins in words a pupil reads: 950, 12,400, 3.4 million, 1.25 billion. */
export function coinWords(n: number): string {
  const v = Math.floor(Math.max(0, n));
  for (const [size, name] of NAMES) {
    if (v >= size) {
      const x = v / size;
      const digits = x >= 100 ? 0 : x >= 10 ? 1 : 2;
      return `${Number(x.toFixed(digits)).toLocaleString('en-NZ')} ${name}`;
    }
  }
  return v.toLocaleString('en-NZ');
}

/** A coins-a-second rate in words (shows tenths below 10). */
export const rateWords = (n: number): string => (n > 0 && n < 10 ? n.toFixed(1) : coinWords(n));

/** A length of time in words, for "pays for itself in about ...". */
export function timeWords(seconds: number): string {
  if (!Number.isFinite(seconds)) return 'a long time';
  if (seconds < 90) return `${Math.max(1, Math.round(seconds))} seconds`;
  if (seconds < 90 * 60) return `${Math.round(seconds / 60)} minutes`;
  if (seconds < 36 * 3600) return `${Math.round(seconds / 3600)} hours`;
  return `${Math.round(seconds / 86400)} days`;
}

/** Something the pupil did between two answers, sent with the next one. */
export type ShopAction =
  | { buy: number; n: number }
  | { brew: true }
  | { newShop: true }
  | { decor: string }
  | { hide: string; on: boolean }
  | { front: string }
  | { show: string }
  | { recipe: number }
  | { crystal: number }
  | { spell: string }
  | { mix: [number, number] }
  | { sun: string }
  | { collect: number };

/** At most this many actions travel with one request. */
export const MAX_ACTIONS = 60;

/** Reads the actions a request sent: null if any is odd or there are too many. */
export function parseActions(raw: unknown): ShopAction[] | null {
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.length > MAX_ACTIONS) return null;
  const out: ShopAction[] = [];
  for (const a of raw) {
    if (!a || typeof a !== 'object') return null;
    const r = a as Record<string, unknown>;
    if (r.brew === true) out.push({ brew: true });
    else if (r.newShop === true) out.push({ newShop: true });
    else if (typeof r.decor === 'string' && DECOR_IDS.has(r.decor)) out.push({ decor: r.decor });
    else if (typeof r.hide === 'string' && DECOR_IDS.has(r.hide) && typeof r.on === 'boolean') out.push({ hide: r.hide, on: r.on });
    else if (typeof r.front === 'string' && FRONT_IDS.has(r.front)) out.push({ front: r.front });
    else if (typeof r.show === 'string' && FRONT_IDS.has(r.show)) out.push({ show: r.show });
    else if (typeof r.spell === 'string' && SPELL_IDS.has(r.spell)) out.push({ spell: r.spell });
    else if (Array.isArray(r.mix) && r.mix.length === 2 && r.mix.every((x) => Number.isInteger(x) && x >= 0 && x < 6)) out.push({ mix: [r.mix[0] as number, r.mix[1] as number] });
    else if (typeof r.sun === 'string' && SUN_UPGRADES.some((u) => u.id === r.sun)) out.push({ sun: r.sun });
    else if (Number.isInteger(r.collect) && (r.collect as number) >= 0 && (r.collect as number) < ORDERS_MAX) out.push({ collect: r.collect as number });
    else if (Number.isInteger(r.recipe) && (r.recipe as number) >= 0 && (r.recipe as number) < MAKERS.length) out.push({ recipe: r.recipe as number });
    else if (Number.isInteger(r.crystal) && (r.crystal as number) >= 0 && (r.crystal as number) < MAKERS.length) out.push({ crystal: r.crystal as number });
    else if (Number.isInteger(r.buy) && Number.isInteger(r.n) && (r.n as number) >= 1 && (r.n as number) <= MAX_OWNED) {
      out.push({ buy: r.buy as number, n: r.n as number });
    } else return null;
  }
  return out;
}

/** Does one action. Null if it can't be done (too dear, not open, not allowed). */
export function applyAction(shop: Shop, action: ShopAction): Shop | null {
  if ('brew' in action) return buyBrew(shop);
  if ('newShop' in action) return openNewShop(shop);
  if ('decor' in action) return buyDecor(shop, action.decor);
  if ('hide' in action) return hideDecor(shop, action.hide, action.on);
  if ('front' in action) return buyFront(shop, action.front);
  if ('show' in action) return showFront(shop, action.show);
  if ('recipe' in action) return buyRecipe(shop, action.recipe);
  if ('crystal' in action) return buyCrystal(shop, action.crystal);
  if ('spell' in action) return buySpell(shop, action.spell);
  if ('mix' in action) return mixPotion(shop, action.mix[0], action.mix[1]);
  if ('sun' in action) return buySun(shop, action.sun);
  if ('collect' in action) return collectOrder(shop, action.collect);
  return buyMakers(shop, action.buy, action.n);
}

/** Does the actions in order, stopping at the first that can't be done. `done` is how many were. */
export function applyActions(shop: Shop, actions: readonly ShopAction[]): { shop: Shop; done: number } {
  let now = shop;
  for (let i = 0; i < actions.length; i++) {
    const next = applyAction(now, actions[i]);
    if (!next) return { shop: now, done: i };
    now = next;
  }
  return { shop: now, done: actions.length };
}

/** Is the wizard in the shop at `now`? (He comes every WIZARD_EVERY seconds from wizardAt and stays WIZARD_STAY.) */
/** Seconds between the wizard's visits (Wizard friend, a sunstone spell, halves it). */
export const wizardEvery = (shop: CharmShop): number => (sunHas(shop, 'wizardfriend') ? WIZARD_EVERY / 2 : WIZARD_EVERY);
export function wizardHere(shop: Shop, now: number): boolean {
  if (now < shop.wizardAt) return false;
  return ((now - shop.wizardAt) / 1000) % wizardEvery(shop) < WIZARD_STAY;
}

/** Seconds until the wizard leaves (0 if he isn't here). */
export function wizardLeft(shop: Shop, now: number): number {
  if (!wizardHere(shop, now)) return 0;
  return WIZARD_STAY - (((now - shop.wizardAt) / 1000) % wizardEvery(shop));
}

/** Coins the wizard's challenge brings: WIZARD_SECONDS of full speed (at least 30 bursts' worth, so day one feels it), more with the dragon-fire charm. */
export const wizardPrize = (shop: Shop): number =>
  Math.max(speed(shop) * WIZARD_SECONDS, 30 * BURST_MIN * stoneBoost(shop.stones)) * (1 + charmSum(shop, 'wizard')) * (GIFT_TIMES[spellLevel(shop, 'gift')] ?? 1) * prizeBoost(shop);

/** The wizard's challenge was answered at `now`: a right one brings his prize; either way he leaves and comes back later. */
export function wizardAnswer(shop: Shop, now: number, right: boolean): { shop: Shop; prize: number } {
  const prize = right ? wizardPrize(shop) : 0;
  const next = { ...shop, owned: [...shop.owned], wizardAt: now + wizardEvery(shop) * 1000 };
  if (prize) earn(next, prize);
  return { shop: next, prize };
}

/**
 * Rare bubbles (docs/plans/potion-bubbles/PLAN.md). `u` is a random number from 0 to 1: the rarest bubble whose odds it
 * beats, or -1 for none. So each bubble comes about 1 in its odds (a little less, as rarer ones take a slice).
 */
export function rollRare(u: number): number {
  if (!(u >= 0 && u < 1)) return -1;
  for (let i = RARE_BUBBLES.length - 1; i >= 0; i--) if (u < 1 / RARE_BUBBLES[i].odds) return i;
  return -1;
}

/** Coins a rare bubble's right answer brings on top of the burst: its seconds of full speed (at least one small burst per 7 seconds, like the wizard). */
export const rarePrize = (shop: Pick<Shop, 'owned' | 'stones' | 'recipes'>, tier: number, shiny = false): number => {
  const b = ALL_BUBBLES[tier];
  return b ? secondsPrize(shop, b.seconds) * (shiny ? SHINY_TIMES : 1) : 0;
};

/** This many seconds of full-speed coins (at least one small burst per 7 seconds, so day one feels it). */
const secondsPrize = (shop: Pick<Shop, 'owned' | 'stones' | 'recipes'> & CharmShop, seconds: number): number =>
  Math.max(speed(shop) * seconds, (seconds / 7) * BURST_MIN * stoneBoost(shop.stones)) * prizeBoost(shop);
export { secondsPrize };

/** The daily gift: GIFT_SECONDS of full speed for each school day in a row (at most GIFT_MAX). */
export const giftPrize = (shop: Pick<Shop, 'owned' | 'stones' | 'recipes'> & CharmShop, run: number): number =>
  secondsPrize(shop, Math.min(GIFT_MAX, Math.max(1, run)) * GIFT_SECONDS);

/** A streak bubble's prize: STREAK_SECONDS of full speed for each right answer in the streak (at most STREAK_MAX). */
export const streakPrize = (shop: Pick<Shop, 'owned' | 'stones' | 'recipes'>, size: number): number =>
  secondsPrize(shop, Math.min(STREAK_MAX, Math.max(0, size)) * STREAK_SECONDS);

/** Fast fingers: the coins for this many ordinary bubbles popped (at most FAST_MAX count). */
export const fastPrize = (shop: Pick<Shop, 'owned' | 'stones' | 'recipes'>, bubbles: number): number =>
  secondsPrize(shop, Math.min(FAST_MAX, Math.max(0, Math.floor(bubbles))) * FAST_EACH);

/** A game bubble's prize in coins for a score (clamped to the scores it has). The rival pays rivalPrize instead. */
export function gamePrize(shop: Shop, kind: GameBubble['id'], score: number): number {
  const g = GAME_BUBBLES.find((x) => x.id === kind);
  if (!g || !Number.isFinite(score)) return 0;
  if (kind === 'rival') return score >= 1 ? rivalPrize(shop) : 0;
  const i = Math.max(0, Math.min(g.prize.length - 1, Math.floor(score)));
  return secondsPrize(shop, g.prize[i] ?? 0);
}

/** Madam Grizzle's secret ingredient: your best maker works RIVAL_TIMES as fast for RIVAL_SECONDS, as coins now (Sun gold makes it bigger, like every prize). */
export const rivalPrize = (shop: Shop): number => {
  const best = Math.max(0, ...MAKERS.map((_, i) => kindSpeed(shop, i)));
  return (RIVAL_TIMES - 1) * RIVAL_SECONDS * best * prizeBoost(shop);
};

/** Coins straight into the shop (a streak bubble's or a lucky answer's prize). */
export function addCoins(shop: Shop, coins: number): Shop {
  const next = { ...shop, owned: [...shop.owned] };
  if (coins > 0) earn(next, coins);
  return next;
}

/** How many times a bubble (ALL_BUBBLES tier) is in the book, and the day it was first found ('' if never). */
export const timesFound = (shop: Pick<Shop, 'found' | 'seasonFound'>, tier: number): number =>
  tier < RARE_BUBBLES.length ? shop.found[tier] ?? 0 : shop.seasonFound[tier - RARE_BUBBLES.length] ?? 0;
export const firstFoundOn = (shop: Pick<Shop, 'foundOn' | 'seasonFoundOn'>, tier: number): string =>
  (tier < RARE_BUBBLES.length ? shop.foundOn[tier] : shop.seasonFoundOn[tier - RARE_BUBBLES.length]) ?? '';

/** A rare (or seasonal) bubble was popped: into the Bubble Book (first day kept), and its shiny count if it was shiny. */
export function findBubble(shop: Shop, tier: number, day: string, shiny = false): Shop {
  if (!ALL_BUBBLES[tier]) return shop;
  const next = { ...shop, owned: [...shop.owned] };
  const seasonal = tier >= RARE_BUBBLES.length;
  const i = seasonal ? tier - RARE_BUBBLES.length : tier;
  const found = [...(seasonal ? shop.seasonFound : shop.found)];
  const on = [...(seasonal ? shop.seasonFoundOn : shop.foundOn)];
  found[i] = (found[i] ?? 0) + 1;
  if (!on[i]) on[i] = day;
  if (seasonal) Object.assign(next, { seasonFound: found, seasonFoundOn: on });
  else Object.assign(next, { found, foundOn: on });
  if (shiny) {
    next.shiny = [...shop.shiny];
    next.shiny[tier] = (next.shiny[tier] ?? 0) + 1;
  }
  return next;
}

/** A rare bubble's right answer: its prize (SHINY_TIMES as much for a shiny one). */
export function rareAnswer(shop: Shop, tier: number, shiny = false): { shop: Shop; prize: number } {
  const prize = rarePrize(shop, tier, shiny);
  const next = { ...shop, owned: [...shop.owned] };
  if (prize) earn(next, prize);
  return { shop: next, prize };
}

/** How many different rare bubbles are in the book (the 17: seasonal ones are a page of their own). */
export const bookCount = (shop: Pick<Shop, 'found'>): number => shop.found.filter((n) => n > 0).length;

/** A number from 0 to 1 from text: FNV-1a hash, then two mulberry32 steps (the same text always gives the same number). */
export function drawFrom(text: string): number {
  let a = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) a = Math.imul(a ^ text.charCodeAt(i), 0x01000193);
  let t = 0;
  for (let step = 0; step < 2; step++) {
    a = (a + 0x6d2b79f5) | 0;
    t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  }
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/**
 * Rare chances sit on a fine grid, CRAZY_MAX of them in each RARE_EVERY seconds (625 ms apart). Normally only every
 * CRAZY_MAX-th one is open (one each 10 s); a crazy spell of x2 opens every 8th, and so on up to every one at x16.
 */
export const RARE_STEP_MS = (RARE_EVERY * 1000) / CRAZY_MAX;

/** A crazy spell: from `from` to `until` (ms, server time) every bubble comes `level` times as often. */
export interface CrazySpell {
  from: number;
  until: number;
  level: number;
}

/** How many times as often bubbles come at `t` (1 with no spell). */
export const crazyLevelAt = (spells: readonly CrazySpell[], t: number): number =>
  spells.reduce((most, s) => (t >= s.from && t < s.until ? Math.max(most, s.level) : most), 1);

/** The rare-bubble chance `k` (on the fine grid since 1970) for a pupil's secret seed: a tier, or -1 for none. `boost` (the crystal heart charm) makes every rare one come that many times as often. */
export function rareTier(seed: string, k: number, boost = 1, star = 1): number {
  if (!seed) return -1;
  // A seasonal bubble in its months comes first (its own roll, so the others' rolls are as they always were).
  if (SEASONAL_BUBBLES.length) {
    const month = nzMonth(k * RARE_STEP_MS);
    for (let j = 0; j < SEASONAL_BUBBLES.length; j++) {
      const b = SEASONAL_BUBBLES[j];
      if (b.months.includes(month) && drawFrom(`${seed}:${b.id}:${k}`) < 1 / b.odds) return RARE_BUBBLES.length + j;
    }
  }
  const d = drawFrom(`${seed}:${k}`);
  // Star charm: the very rare ones come `star` times as often (the commoner ones are rolled as always).
  const starred = star > 1 ? rollRare(d / (boost * star)) : -1;
  return starred >= STAR_FROM ? starred : rollRare(d / boost);
}

/** Is the rare bubble at chance `k` a shiny one? About 1 in SHINY_ODDS. */
export const shinyAt = (seed: string, k: number, odds = SHINY_ODDS): boolean => !!seed && drawFrom(`${seed}:shiny:${k}`) < 1 / odds;

const NZ_MONTH = new Intl.DateTimeFormat('en-NZ', { timeZone: 'Pacific/Auckland', month: 'numeric' });
let monthMemo = { hour: -1, month: 0 };
/** The NZ month (1 to 12) at a moment (ms). Worked out once per hour of time (months change on the hour in NZ). */
export function nzMonth(ms: number): number {
  const hour = Math.floor(ms / 3_600_000);
  if (hour !== monthMemo.hour) monthMemo = { hour, month: Number(NZ_MONTH.format(new Date(hour * 3_600_000))) };
  return monthMemo.month;
}

/** Which fine chance a time (ms) falls in. */
export const rareChance = (ms: number): number => Math.floor(ms / RARE_STEP_MS);

/** Is fine chance `k` open (a rare bubble could come then), given the crazy spells? */
export const rareOpen = (spells: readonly CrazySpell[], k: number): boolean => {
  const level = Math.min(CRAZY_MAX, crazyLevelAt(spells, k * RARE_STEP_MS));
  return k % Math.max(1, CRAZY_MAX / level) === 0;
};

/** The rare bubbles from `from` to `to` (ms): when each floats up (ms) and which it is. Chances up to `taken` are gone. */
export function rareSchedule(seed: string, from: number, to: number, taken: number, spells: readonly CrazySpell[] = [], boost = 1, odds = SHINY_ODDS, star = 1): { at: number; tier: number; shiny?: true }[] {
  const out: { at: number; tier: number; shiny?: true }[] = [];
  for (let k = Math.max(rareChance(from - LONGEST_STAY * 1000), taken + 1); k <= rareChance(to); k++) {
    if (!rareOpen(spells, k)) continue;
    const tier = rareTier(seed, k, boost, star);
    if (tier >= 0) out.push({ at: k * RARE_STEP_MS, tier, ...(shinyAt(seed, k, odds) ? { shiny: true as const } : {}) });
  }
  return out;
}

/** Which crazy-bubble chance a time (ms) falls in (one each RARE_EVERY seconds; crazy spells don't speed these up). */
export const crazyChance = (ms: number): number => Math.floor(ms / (RARE_EVERY * 1000));

/** The special bubbles popped with no question: crazy (more bubbles), lucky (answers pay double), rush (makers x3) and fast (fast fingers). */
export type Special = 'crazy' | 'lucky' | 'rush' | 'fast' | GameBubble['id'];
const SPECIAL_ODDS: Record<Special, number> = { crazy: CRAZY_ODDS, lucky: LUCKY_ODDS, rush: RUSH_ODDS, fast: FAST_ODDS, ...Object.fromEntries(GAME_BUBBLES.map((g) => [g.id, g.odds])) } as Record<Special, number>;

/** Does a special bubble of this kind float up at chance `k` (one each RARE_EVERY seconds) for this pupil's secret? */
export const specialAt = (seed: string, kind: Special, k: number, boost = 1): boolean => !!seed && drawFrom(`${seed}:${kind}:${k}`) < boost / SPECIAL_ODDS[kind];

/** When special bubbles of this kind float up from `from` to `to` (ms). Chances up to `taken` are gone. */
export function specialSchedule(seed: string, kind: Special, from: number, to: number, taken: number, boost = 1): number[] {
  const out: number[] = [];
  for (let k = Math.max(crazyChance(from - LONGEST_STAY * 1000), taken + 1); k <= crazyChance(to); k++) {
    if (specialAt(seed, kind, k, boost)) out.push(k * RARE_EVERY * 1000);
  }
  return out;
}

/** Does a crazy bubble float up at chance `k` for this pupil's secret? About 1 in CRAZY_ODDS. */
export const crazyAt = (seed: string, k: number): boolean => specialAt(seed, 'crazy', k);

/** When crazy bubbles float up from `from` to `to` (ms). Chances up to `taken` are gone. */
export const crazySchedule = (seed: string, from: number, to: number, taken: number, boost = 1): number[] => specialSchedule(seed, 'crazy', from, to, taken, boost);

/** A crazy bubble popped at `now`: twice as crazy as now (at most CRAZY_MAX) for CRAZY_SECONDS. Old spells drop off. */
export function popCrazy(spells: readonly CrazySpell[], now: number, seconds = CRAZY_SECONDS, start = CRAZY_TIMES): CrazySpell[] {
  const level = Math.min(CRAZY_MAX, Math.max(start, crazyLevelAt(spells, now) * CRAZY_TIMES));
  const keep = spells.filter((s) => s.until > now - (LONGEST_STAY + 2) * 1000).slice(-3);
  return [...keep, { from: now, until: now + seconds * 1000, level }];
}

/** Is the rare bubble that floated up at `at` (ms) still in the cauldron at `now`? (2 s spare for a slow network.) */
export const rareHere = (at: number, now: number, stay = RARE_STAY): boolean => now >= at && now - at <= (stay + 2) * 1000;

// ---------------------------------------------------------------------------------------------------------------------
// Spells (docs/plans/potion-spells/PLAN.md): bought with moonstones, kept for good.

const SPELL_IDS = new Set(SHOP_SPELLS.map((sp) => sp.id));

/** The level of a spell a shop has (0 = not bought). */
export const spellLevel = (shop: Partial<Pick<Shop, 'spells'>>, id: string): number => {
  const i = SHOP_SPELLS.findIndex((sp) => sp.id === id);
  return i < 0 ? 0 : shop.spells?.[i] ?? 0;
};

/** A spell's next level: its price, or null when it is all bought (or unknown). */
export function nextSpell(shop: Pick<Shop, 'spells'> & Partial<Pick<Shop, 'shops'>>, id: string): { level: number; cost: number; locked: boolean } | null {
  const sp = SHOP_SPELLS.find((x) => x.id === id);
  if (!sp) return null;
  const level = spellLevel(shop, id);
  // Extra ranks (past `open`) only from Shop SPELL_LATE_SHOP (James, 20 Dec 2026 NZ).
  const locked = sp.open !== undefined && level >= sp.open && (shop.shops ?? 0) + 1 < SPELL_LATE_SHOP;
  return level < sp.costs.length ? { level: level + 1, cost: sp.costs[level], locked } : null;
}

/** Buys a spell's next level with moonstones. Null for an unknown one, one all bought, or one too dear. */
export function buySpell(shop: Shop, id: string): Shop | null {
  const next = nextSpell(shop, id);
  if (!next || next.locked || stonesToSpend(shop) < next.cost) return null;
  const i = SHOP_SPELLS.findIndex((sp) => sp.id === id);
  const spells = [...shop.spells];
  spells[i] = next.level;
  return { ...shop, owned: [...shop.owned], spells, spent: shop.spent + next.cost };
}

/** Seconds every bubble (crazy, lucky, rush, rare) stays before it drifts off: longer with the slow-mo spell. */
export const bubbleStay = (shop: Partial<Pick<Shop, 'spells'>>): number => RARE_STAY + SLOWMO_SECONDS * spellLevel(shop, 'slowmo');

/** Seconds a rare bubble stays: a frozen one (frost spell, not yet in the book) waits FROST_STAY. */
export const rareStay = (shop: Pick<Shop, 'spells' | 'found' | 'seasonFound'>, tier: number): number =>
  spellLevel(shop, 'frost') > 0 && timesFound(shop, tier) === 0 ? Math.max(FROST_STAY[Math.min(FROST_STAY.length, spellLevel(shop, 'frost')) - 1], bubbleStay(shop)) : bubbleStay(shop);

/** Is the bubble net ready to catch a missed rare bubble at `gnow` (game time)? */
export const netReady = (shop: Pick<Shop, 'spells' | 'netAt'>, gnow: number): boolean =>
  spellLevel(shop, 'net') > 0 && (shop.netAt <= 0 || gnow - shop.netAt >= NET_EVERY[Math.min(NET_EVERY.length, spellLevel(shop, 'net')) - 1] * 1000);

/** Seconds a crazy spell lasts (crazy time spell). */
export const crazyStart = (shop: Partial<Pick<Shop, 'spells'>>): number => CRAZY_START[spellLevel(shop, 'crazytime')] ?? CRAZY_TIMES;

/** Seconds a crazy spell lasts (crazy time spell). */
export const crazySeconds = (shop: Partial<Pick<Shop, 'spells'>>): number => {
  const l = spellLevel(shop, 'crazytime');
  return l > 0 ? CRAZY_TIME[l - 1] : CRAZY_SECONDS;
};

/** Right answers a lucky bubble makes pay double (clover spell). */
export const luckyAnswers = (shop: Partial<Pick<Shop, 'spells'>>): number => {
  const l = spellLevel(shop, 'clover');
  return l > 0 ? CLOVER_ANSWERS[l - 1] : LUCKY_ANSWERS;
};

/** About 1 in this many rare bubbles is shiny (shine spell). */
export const shinyOdds = (shop: Partial<Pick<Shop, 'spells'>>): number => {
  const l = spellLevel(shop, 'shine');
  return l > 0 ? SHINE_ODDS[l - 1] : SHINY_ODDS;
};

/** Seconds between bubble bursts (0 = no burst spell). */
export const burstEvery = (shop: Partial<Pick<Shop, 'spells'>>): number => {
  const l = spellLevel(shop, 'burst');
  return l > 0 ? BURST_EVERY[l - 1] : 0;
};

/** Seconds until the next bubble burst is ready at `gnow` (0 = ready now; Infinity with no burst spell). */
export function burstWait(shop: Pick<Shop, 'spells' | 'burstAt'>, gnow: number): number {
  const every = burstEvery(shop);
  if (!every) return Infinity;
  return shop.burstAt <= 0 ? 0 : Math.max(0, (shop.burstAt + every * 1000 - gnow) / 1000);
}

/** Can the Wizard's call be used today? */
export const callReady = (shop: Pick<Shop, 'spells' | 'callDay'>, day: string): boolean => callsUsed(shop, day) < spellLevel(shop, 'call');

/** Wizard's calls used on `day`: callDay is the day of the first call, or the day with "#2" after it for the second (level 2). */
export const callsUsed = (shop: Pick<Shop, 'callDay'>, day: string): number => (shop.callDay === day ? 1 : shop.callDay === `${day}#2` ? 2 : 0);

/** The Wizard's call: the wizard comes now (and from now on every WIZARD_EVERY seconds). */
export const callWizard = (shop: Shop, now: number, day: string): Shop => ({ ...shop, owned: [...shop.owned], wizardAt: now, callDay: callsUsed(shop, day) === 0 ? day : `${day}#2` });

/** Streak shield: what is left of a streak after a wrong answer (0 with no shield; half, three quarters, nine tenths). */
export const shieldKeeps = (shop: Partial<Pick<Shop, 'spells'>>, streak: number): number => Math.floor(streak * (SHIELD_KEEP[spellLevel(shop, 'shield')] ?? 0));

/** Bubble sense: seconds the cauldron shimmers before a rare bubble (longer at level 3). */
export const senseSeconds = (shop: Partial<Pick<Shop, 'spells'>>): number => (spellLevel(shop, 'farsight') >= 3 ? SENSE_LONG_SECONDS : SENSE_SECONDS);

export { NET_SECONDS, LONGEST_STAY };
