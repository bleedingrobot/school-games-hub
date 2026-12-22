/**
 * A trader's ship and wallet, and the things they can do at a planet: trade, refuel, mend, shop, borrow, jump.
 * Every function takes the state and gives back a new one (or a reason it can't be done). Nothing is changed in place.
 */
import { hasCrew, type CrewMember } from './crew';
import {
  DISCOUNT_BP,
  GOODS,
  JUMPS_PER_DAY,
  LOAN_MAX,
  LOAN_REPAY_SHARE_PCT,
  LOAN_WEEKLY_PCT,
  LOAN_WEEK_DAYS,
  MAX_PODS,
  HANGAR_MAX,
  MOON_PRICE,
  PAINTS,
  POD_HOLDS,
  POD_MIN_TECH,
  POD_PRICE,
  SHIELDS,
  SHIPS,
  SHIPYARD_TECH,
  SHIP_NAME_PRICE,
  STRIPES,
  SPECIALS,
  specialTech,
  type SpecialId,
  START_CREDITS,
  TANKS,
  TRADE_IN_PCT,
  TRAILS,
  WEAPONS,
} from './config';
import { distance, startPlanet, type Galaxy } from './galaxy';
import { marketFor, type MarketLine } from './market';
import { checkTypedName } from './names';
import type { Pushes } from './schoolMarket';

export interface Loan {
  /** What was borrowed and not yet paid back. */
  principal: number;
  /** Everything owed, with the weekly 10% added. */
  owed: number;
  /** The day it was borrowed; each full week after adds interest. */
  since: number;
}

/** A ship's paint-shop looks (A.1). Missing parts: the ship's own paint, no stripe, a plain trail, no name. */
export interface ShipLooks {
  paint?: string;
  stripe?: string;
  trail?: string;
  name?: string;
}

/** A ship waiting in the Hangar (A.1), with everything that belongs to it. */
export interface StoredShip {
  ship: number;
  hull: number;
  fuel: number;
  weapons: number[];
  shields: number[];
  pods: number;
  tank?: number;
  specials?: SpecialId[];
  looks?: ShipLooks;
}

export interface Trader {
  day: number;
  location: number;
  credits: number;
  ship: number;
  /** How many of each good is in the hold. */
  cargo: number[];
  /**
   * What you paid for the goods now in the hold: total credits per good, -1 when not known. Missing in games saved
   * before it was kept. Only ever changed through `setCargo`, so it can't drift from `cargo`.
   */
  paid?: number[];
  fuel: number;
  hull: number;
  /** Indexes into WEAPONS and SHIELDS. */
  weapons: number[];
  shields: number[];
  pods: number;
  /** Fuel tank expanders fitted: 0 none, 1 = +5 ... 6 = +30 (TANKS). Missing in games saved before them. */
  tank?: number;
  loan: Loan;
  jumpsLeft: number;
  /** Counts jumps ever, so every jump has its own seed. */
  jumpNo: number;
  moon: boolean;
  /**
   * Holds taken by quest cargo (berries, robots ... see quests.ts): one each, free, and kept apart from `cargo`, so it can't
   * be sold, dumped, fined or taken by pirates. Missing in games saved before quests.
   */
  questCargo?: number;
  /** The market on this planet today, with stock going down as you buy. */
  market: MarketLine[];
  /** Gear-shop specials on board (F.5), one of each at most. Missing: none. They go with the ship to the escape pod. */
  specials?: SpecialId[];
  /** The flown ship's paint-shop looks (A.1). Missing: none. They go into the Hangar with the ship. */
  looks?: ShipLooks;
  /** Ships kept in the Hangar, not being flown (A.1). Missing: none. Kept when the flown ship is lost. */
  hangar?: StoredShip[];
  /** Crew hired at a bar (A.2, crew.ts). Missing: none. Paid each new day; they leave if the wage can't be paid. */
  crew?: CrewMember[];
  /** Queen Cutlass's laser, won by beating her (A.4): it never needs a slot. Missing: not won. */
  cutlass?: true;
  /** Kraken pearls kept (A.4). Sell one at any planet for KRAKEN_PEARL. Missing: none. */
  pearls?: number;
  /** The day the Cloaking device was last used (A.6): once a day. Missing: never. */
  cloakDay?: number;
}

export type Result<T> = { ok: true; state: T; info?: number } | { ok: false; reason: string };

const no = (reason: string): { ok: false; reason: string } => ({ ok: false, reason });
const clone = (t: Trader): Trader => ({
  ...t,
  cargo: [...t.cargo],
  weapons: [...t.weapons],
  shields: [...t.shields],
  loan: { ...t.loan },
  market: t.market.map((m) => ({ ...m })),
  ...(t.hangar ? { hangar: t.hangar.map((h) => structuredClone(h)) } : {}),
  ...(t.looks ? { looks: { ...t.looks } } : {}),
  ...(t.crew ? { crew: t.crew.map((c) => ({ ...c })) } : {}),
});

/** What you paid per good in total (-1: not known, for goods carried since before this was kept). */
export const paidOf = (t: Trader): number[] => t.paid ?? t.cargo.map((q) => (q > 0 ? -1 : 0));

/** What you paid each for a good in the hold, rounded, or null when not known or none held. */
export function paidEach(t: Trader, good: number): number | null {
  const paid = paidOf(t)[good];
  return t.cargo[good] > 0 && paid >= 0 ? Math.round(paid / t.cargo[good]) : null;
}

/**
 * Set how many of a good are in the hold and keep `paid` in step: what's added costs `cost` in total; what goes takes
 * its average share of what was paid. Changes `t` in place (callers have already copied it), with a new `paid` array.
 */
export function setCargo(t: Trader, good: number, qty: number, cost = 0): void {
  const had = t.cargo[good];
  const paid = [...paidOf(t)];
  if (qty === 0) paid[good] = 0;
  else if (paid[good] >= 0 && qty > had) paid[good] += cost;
  else if (paid[good] >= 0 && qty < had) paid[good] -= Math.round((paid[good] * (had - qty)) / had);
  t.cargo[good] = qty;
  t.paid = paid;
}

export const holdsOf = (t: Trader): number => SHIPS[t.ship].holds + t.pods * POD_HOLDS;
export const usedHolds = (t: Trader): number => t.cargo.reduce((a, b) => a + b, 0) + (t.questCargo ?? 0);
export const freeHolds = (t: Trader): number => holdsOf(t) - usedHolds(t);
/** How many tank expander steps are fitted (0 to TANKS.length). */
export const tankStep = (t: Trader): number => Math.max(0, Math.min(TANKS.length, Math.floor(t.tank ?? 0)));
/** The most fuel this trader's tank holds: the ship's own tank plus any expander. */
export const tankOf = (t: Trader): number => SHIPS[t.ship].fuelTank + (tankStep(t) ? TANKS[tankStep(t) - 1].extra : 0);
export const fuelCost = (ship: number, units: number): number => Math.ceil((units * SHIPS[ship].fuelTenths) / 10);

/** A new trader at the start of a season. `pushes` is the school's market today (none in the simulator's solo games). */
export function newTrader(galaxy: Galaxy, day: number, pushes?: Pushes): Trader {
  const location = startPlanet(galaxy);
  return {
    day,
    location,
    credits: START_CREDITS,
    ship: 0,
    cargo: GOODS.map(() => 0),
    paid: GOODS.map(() => 0),
    fuel: SHIPS[0].fuelTank,
    hull: SHIPS[0].hull,
    weapons: [],
    shields: [],
    pods: 0,
    loan: { principal: 0, owed: 0, since: 0 },
    jumpsLeft: JUMPS_PER_DAY,
    jumpNo: 0,
    moon: false,
    market: marketFor(galaxy, location, day, pushes?.(location)),
  };
}

/** The first thing on a new day: jumps back to ten, prices re-read, and a week's interest on any loan. */
export function startDay(galaxy: Galaxy, t: Trader, day: number, pushes?: Pushes): Trader {
  const next = clone(t);
  next.day = day;
  next.jumpsLeft = JUMPS_PER_DAY;
  next.market = marketFor(galaxy, next.location, day, pushes?.(next.location));
  if (next.loan.principal > 0) {
    // One 10% charge for every week boundary crossed since the last day looked at, on what was borrowed (never on interest).
    const before = Math.floor((t.day - next.loan.since) / LOAN_WEEK_DAYS);
    const after = Math.floor((day - next.loan.since) / LOAN_WEEK_DAYS);
    const weeks = Math.max(0, after - before);
    next.loan.owed += weeks * Math.floor((next.loan.principal * LOAN_WEEKLY_PCT) / 100);
  }
  return next;
}

/**
 * What a sharp-trader discount of `bp` (hundredths of a percent) is worth on a whole line of a trade. Worked out on the
 * total and rounded up, so a right answer is always worth at least 1 credit and stays small on cheap goods.
 */
const sharpWorth = (total: number, bp: number): number => (bp > 0 ? Math.ceil((total * bp) / 10_000) : 0);

/** Buy some of a good here. `bp` takes a sharp-trader discount off the cost (hundredths of a percent). */
export function buy(t: Trader, good: number, qty: number, bp = 0): Result<Trader> {
  const line = t.market[good];
  if (!Number.isInteger(qty) || qty < 1) return no('Pick how many.');
  if (!line || line.buy <= 0) return no('This planet has none to sell.');
  if (qty > line.stock) return no('There are not that many.');
  if (qty > freeHolds(t)) return no('Your hold is full.');
  const total = Math.max(1, line.buy * qty - sharpWorth(line.buy * qty, bp));
  if (total > t.credits) return no('You cannot afford that.');
  const next = clone(t);
  next.credits -= total;
  setCargo(next, good, next.cargo[good] + qty, total);
  next.market[good].stock -= qty;
  return { ok: true, state: next, info: total };
}

/** Sell some of a good here. A share of the money goes to pay back any loan. `bp` is the crew's better price, `sharpBp` a sharp-trader bonus. */
export function sell(t: Trader, good: number, qty: number, bp = 0, sharpBp = 0): Result<Trader> {
  const line = t.market[good];
  if (!Number.isInteger(qty) || qty < 1) return no('Pick how many.');
  if (!line || line.sell <= 0) return no('This planet will not buy that.');
  if (qty > t.cargo[good]) return no('You do not have that many.');
  const total = priceWithDiscount(line.sell, bp) * qty + sharpWorth(line.sell * qty, sharpBp);
  const next = clone(t);
  setCargo(next, good, next.cargo[good] - qty);
  next.credits += total;
  if (next.loan.owed > 0) {
    const pay = Math.min(next.loan.owed, Math.floor((total * LOAN_REPAY_SHARE_PCT) / 100));
    next.credits -= pay;
    payOff(next, pay);
  }
  return { ok: true, state: next, info: total };
}

function payOff(t: Trader, pay: number): void {
  t.loan.owed -= pay;
  if (t.loan.owed <= 0) t.loan = { principal: 0, owed: 0, since: 0 };
  else t.loan.principal = Math.min(t.loan.principal, t.loan.owed);
}

/** A price a bit better or worse by `bp` hundredths of a percent. Never below 1 credit. */
export function priceWithDiscount(price: number, bp: number): number {
  return Math.max(1, Math.floor((price * (10_000 + bp)) / 10_000));
}

export const defaultDiscount = DISCOUNT_BP;

/** Fill the tank (or put in some fuel). */
export function refuel(t: Trader, units: number): Result<Trader> {
  const room = tankOf(t) - t.fuel;
  const add = Math.min(units, room);
  if (add < 1) return no('The tank is full.');
  const cost = fuelCost(t.ship, add);
  if (cost > t.credits) return no('You cannot afford that much fuel.');
  const next = clone(t);
  next.credits -= cost;
  next.fuel += add;
  return { ok: true, state: next, info: cost };
}

/** What mending this many hull points costs. An Engineer in the crew halves it (A.2), rounded up. */
export const repairPrice = (t: Pick<Trader, 'ship' | 'crew'>, points: number): number => (hasCrew(t, 'engineer') ? Math.ceil((points * SHIPS[t.ship].repairCost) / 2) : points * SHIPS[t.ship].repairCost);

/** Mend the hull. */
export function repair(t: Trader, points: number): Result<Trader> {
  const room = SHIPS[t.ship].hull - t.hull;
  const add = Math.min(points, room);
  if (add < 1) return no('The hull is already sound.');
  const cost = repairPrice(t, add);
  if (cost > t.credits) return no('You cannot afford that.');
  const next = clone(t);
  next.credits -= cost;
  next.hull += add;
  return { ok: true, state: next, info: cost };
}

export const hasShipyard = (galaxy: Galaxy, t: Trader): boolean => galaxy.planets[t.location].tech >= SHIPYARD_TECH;

/** What a ship is worth when you hand it in. */
export const tradeInValue = (t: Trader): number => Math.floor((SHIPS[t.ship].price * TRADE_IN_PCT) / 100) + gearValue(t);
const gearValue = (t: Trader): number =>
  Math.floor(
    ((t.weapons.reduce((a, w) => a + WEAPONS[w].price, 0) + t.shields.reduce((a, s) => a + SHIELDS[s].price, 0) + t.pods * POD_PRICE + TANKS.slice(0, tankStep(t)).reduce((a, k) => a + k.price, 0)) * TRADE_IN_PCT) / 100,
  );

/** The flown ship as it would sit in the Hangar. */
export const storedOf = (t: Trader): StoredShip => ({
  ship: t.ship,
  hull: t.hull,
  fuel: t.fuel,
  weapons: [...t.weapons],
  shields: [...t.shields],
  pods: t.pods,
  ...(t.tank ? { tank: t.tank } : {}),
  ...(t.specials?.length ? { specials: [...t.specials] } : {}),
  ...(t.looks ? { looks: { ...t.looks } } : {}),
});

/** What a ship in the Hangar is worth when sold. */
export const storedValue = (s: StoredShip): number => tradeInValue({ ship: s.ship, weapons: s.weapons, shields: s.shields, pods: s.pods, tank: s.tank } as Trader);

/** Every ship kind this trader owns: the one flown and the Hangar's. */
export const ownedShips = (t: Trader): number[] => [t.ship, ...(t.hangar ?? []).map((h) => h.ship)];

/**
 * Change ships. Trade in (the old ship and its gear are taken in part payment; gear that doesn't fit is sold) or, with
 * `keep`, pay the full price and keep the old ship in the Hangar (A.1). The cargo must fit either way. A ship kind already
 * in the Hangar is swapped to, not bought again.
 */
export function buyShip(galaxy: Galaxy, t: Trader, ship: number, keep = false): Result<Trader> {
  const rule = SHIPS[ship];
  if (!rule || ship === t.ship) return no('Pick a different ship.');
  if ((t.hangar ?? []).some((h) => h.ship === ship)) return no('That ship is already in your Hangar. Swap to it there.');
  if (!hasShipyard(galaxy, t) || galaxy.planets[t.location].tech < rule.minTech) return no('This planet does not sell that ship.');
  if (usedHolds(t) > rule.holds) return no('Your cargo will not fit. Sell some first.');
  if (rule.alien) return no('This planet does not sell that ship.');
  if (SHIPS[t.ship].alien && !keep) return no('The captured alien ship can\'t be traded in. Buy the new ship and keep this one.');
  if (keep && (t.hangar ?? []).length >= HANGAR_MAX) return no('Your Hangar is full. Sell a ship from it first.');
  const cost = keep ? rule.price : rule.price - tradeInValue(t);
  if (cost > t.credits) return no('You cannot afford that.');
  const next = clone(t);
  if (keep) next.hangar = [...(next.hangar ?? []), storedOf(t)];
  next.credits -= cost;
  delete next.looks;
  delete next.specials;
  next.ship = ship;
  next.hull = rule.hull;
  next.weapons = [];
  next.shields = [];
  next.pods = 0;
  next.tank = 0;
  // A kept ship keeps its own fuel, so the new one comes with a full tank; a trade-in pours the old fuel across.
  next.fuel = keep ? rule.fuelTank : Math.min(next.fuel, rule.fuelTank);
  return { ok: true, state: next, info: cost };
}

/** Fly a ship from the Hangar instead (A.1): free at any shipyard, if the cargo fits. The flown ship goes into its place. */
export function swapShip(galaxy: Galaxy, t: Trader, index: number): Result<Trader> {
  const stored = (t.hangar ?? [])[index];
  if (!stored || !SHIPS[stored.ship]) return no('Pick a ship from your Hangar.');
  if (!hasShipyard(galaxy, t)) return no('Ships are swapped at shipyards.');
  const rule = SHIPS[stored.ship];
  if (usedHolds(t) > rule.holds + stored.pods * POD_HOLDS) return no(`Your cargo will not fit in the ${rule.name}. Sell ${usedHolds(t) - rule.holds - stored.pods * POD_HOLDS} first.`);
  const next = clone(t);
  const hangar = [...(next.hangar ?? [])];
  hangar[index] = storedOf(t);
  next.hangar = hangar;
  next.ship = stored.ship;
  next.hull = Math.max(1, Math.min(rule.hull, stored.hull));
  next.fuel = Math.max(0, Math.min(stored.fuel, rule.fuelTank + (stored.tank ? TANKS[Math.min(TANKS.length, stored.tank) - 1].extra : 0)));
  next.weapons = stored.weapons.slice(0, rule.weaponSlots);
  next.shields = stored.shields.slice(0, rule.shieldSlots);
  next.pods = stored.pods;
  next.tank = stored.tank ?? 0;
  if (stored.specials?.length) next.specials = [...stored.specials];
  else delete next.specials;
  if (stored.looks) next.looks = { ...stored.looks };
  else delete next.looks;
  return { ok: true, state: next, info: 0 };
}

/** Sell a ship from the Hangar (A.1) for what it would trade in for. */
export function sellStored(galaxy: Galaxy, t: Trader, index: number): Result<Trader> {
  const stored = (t.hangar ?? [])[index];
  if (!stored) return no('Pick a ship from your Hangar.');
  if (SHIPS[stored.ship]?.alien) return no('The captured alien ship can\'t be sold. It stays in your Hangar.');
  if (!hasShipyard(galaxy, t)) return no('Ships are sold at shipyards.');
  const value = storedValue(stored);
  const next = clone(t);
  next.hangar = (next.hangar ?? []).filter((_, i) => i !== index);
  if (!next.hangar.length) delete next.hangar;
  next.credits += value;
  return { ok: true, state: next, info: value };
}

export type LookPart = 'paint' | 'stripe' | 'trail' | 'name';

/** The paint shop (A.1): change one look on the flown ship. Any shipyard. Taking a look off is free. */
export function paintShip(galaxy: Galaxy, t: Trader, part: LookPart, value: string): Result<Trader> {
  if (!hasShipyard(galaxy, t)) return no('The paint shop is at shipyards.');
  let price = 0;
  let keep: string | undefined = value;
  if (part === 'paint') {
    const p = PAINTS.find((x) => x.id === value);
    if (!p && value !== '') return no('That could not be read.');
    price = p?.price ?? 0;
    if (!p) keep = undefined;
  } else if (part === 'stripe' || part === 'trail') {
    const list: readonly { id: string; price: number }[] = part === 'stripe' ? STRIPES : TRAILS;
    const p = list.find((x) => x.id === value);
    if (!p) return no('That could not be read.');
    price = p.price;
    if (p.price === 0) keep = undefined;
  } else if (part === 'name') {
    if (value === '') {
      keep = undefined;
    } else {
      const c = checkTypedName(value);
      if (!c.ok) return no(c.say);
      keep = c.name;
      price = SHIP_NAME_PRICE;
    }
  } else return no('That could not be read.');
  if ((t.looks?.[part] ?? undefined) === keep) return no('Your ship already looks like that.');
  if (price > t.credits) return no('You cannot afford that.');
  const next = clone(t);
  next.credits -= price;
  const looks: ShipLooks = { ...(next.looks ?? {}) };
  if (keep === undefined) delete looks[part];
  else looks[part] = keep;
  if (Object.keys(looks).length) next.looks = looks;
  else delete next.looks;
  return { ok: true, state: next, info: price };
}

export function buyWeapon(galaxy: Galaxy, t: Trader, weapon: number): Result<Trader> {
  const rule = WEAPONS[weapon];
  if (!rule || !hasShipyard(galaxy, t) || galaxy.planets[t.location].tech < rule.minTech) return no('This planet does not sell that.');
  if (t.weapons.length >= SHIPS[t.ship].weaponSlots) return no('There is no room for another laser.');
  if (rule.price > t.credits) return no('You cannot afford that.');
  const next = clone(t);
  next.credits -= rule.price;
  next.weapons.push(weapon);
  return { ok: true, state: next, info: rule.price };
}

export function buyShield(galaxy: Galaxy, t: Trader, shield: number): Result<Trader> {
  const rule = SHIELDS[shield];
  if (!rule || !hasShipyard(galaxy, t) || galaxy.planets[t.location].tech < rule.minTech) return no('This planet does not sell that.');
  if (t.shields.length >= SHIPS[t.ship].shieldSlots) return no('There is no room for another shield.');
  if (rule.price > t.credits) return no('You cannot afford that.');
  const next = clone(t);
  next.credits -= rule.price;
  next.shields.push(shield);
  return { ok: true, state: next, info: rule.price };
}

export function buyPod(galaxy: Galaxy, t: Trader): Result<Trader> {
  if (!hasShipyard(galaxy, t) || galaxy.planets[t.location].tech < POD_MIN_TECH) return no('This planet does not sell that.');
  if (t.pods >= MAX_PODS) return no('You cannot fit more cargo pods.');
  if (POD_PRICE > t.credits) return no('You cannot afford that.');
  const next = clone(t);
  next.credits -= POD_PRICE;
  next.pods += 1;
  return { ok: true, state: next, info: POD_PRICE };
}

/** Fit the next fuel tank expander (they go in order: +5, then +10 ...). The new room starts empty. */
export function buyTank(galaxy: Galaxy, t: Trader): Result<Trader> {
  const step = tankStep(t);
  const rule = TANKS[step];
  if (!rule) return no('Your tank is as big as it gets.');
  if (!hasShipyard(galaxy, t) || galaxy.planets[t.location].tech < rule.minTech) return no('This planet does not sell that.');
  if (rule.price > t.credits) return no('You cannot afford that.');
  const next = clone(t);
  next.credits -= rule.price;
  next.tank = step + 1;
  return { ok: true, state: next, info: rule.price };
}

/** A Gear-shop special (F.5): one of each at a time, at a shipyard of tech SPECIAL_MIN_TECH or more. */
export function buySpecial(galaxy: Galaxy, t: Trader, id: string): Result<Trader> {
  const rule = SPECIALS.find((s) => s.id === id);
  if (!rule) return no('That could not be read.');
  if (!hasShipyard(galaxy, t) || galaxy.planets[t.location].tech < specialTech(rule.id)) return no('This planet does not sell that.');
  if ((t.specials ?? []).includes(rule.id)) return no('You already have one.');
  if (rule.price > t.credits) return no('You cannot afford that.');
  const next = clone(t);
  next.credits -= rule.price;
  next.specials = [...(t.specials ?? []), rule.id];
  return { ok: true, state: next, info: rule.price };
}

/** The moon. Bought at any shipyard with money in hand; you keep your ship. */
export function buyMoon(galaxy: Galaxy, t: Trader): Result<Trader> {
  if (t.moon) return no('You already own a moon.');
  if (!hasShipyard(galaxy, t)) return no('Moons are sold at shipyards.');
  if (t.credits < MOON_PRICE) return no('You need more money.');
  const next = clone(t);
  next.moon = true;
  next.credits -= MOON_PRICE;
  return { ok: true, state: next, info: MOON_PRICE };
}

/** Borrow from the bank. */
export function borrow(t: Trader, amount: number): Result<Trader> {
  if (!Number.isInteger(amount) || amount < 1) return no('Pick an amount.');
  if (t.loan.principal + amount > LOAN_MAX) return no(`You can borrow up to ${LOAN_MAX} credits.`);
  const next = clone(t);
  if (next.loan.principal === 0) next.loan.since = t.day;
  next.loan.principal += amount;
  next.loan.owed += amount;
  next.credits += amount;
  return { ok: true, state: next, info: amount };
}

/** Pay some back from your credits. */
export function repay(t: Trader, amount: number): Result<Trader> {
  if (t.loan.owed <= 0) return no('You do not owe anything.');
  const pay = Math.min(amount, t.loan.owed, t.credits);
  if (pay < 1) return no('You have nothing to pay with.');
  const next = clone(t);
  next.credits -= pay;
  payOff(next, pay);
  return { ok: true, state: next, info: pay };
}

/** What a trader is worth: money, ship, gear and cargo at today's local prices, less any loan. */
export function netWorth(_galaxy: Galaxy, t: Trader): number {
  const cargo = t.cargo.reduce((sum, qty, good) => sum + qty * (t.market[good]?.sell ?? 0), 0);
  return t.credits + tradeInValue(t) + (t.hangar ?? []).reduce((a, h) => a + storedValue(h), 0) + cargo - t.loan.owed;
}

/** What a jump to a planet needs. */
export function fuelNeeded(galaxy: Galaxy, t: Trader, to: number): number {
  return distance(galaxy.planets[t.location], galaxy.planets[to]);
}

/** The planets this ship can reach right now. */
export function reachable(galaxy: Galaxy, t: Trader): number[] {
  return galaxy.planets.filter((p) => p.id !== t.location && fuelNeeded(galaxy, t, p.id) <= t.fuel).map((p) => p.id);
}

/** Go to another planet. Its prices are read now, with the school's push, and fixed for the visit. The encounter (if any) is rolled by `encounterFor` and settled before trading. */
export function travel(galaxy: Galaxy, t: Trader, to: number, pushes?: Pushes): Result<Trader> {
  if (!galaxy.planets[to] || to === t.location) return no('Pick another planet.');
  if (t.jumpsLeft < 1) return no('No jumps left today.');
  const need = fuelNeeded(galaxy, t, to);
  if (need > t.fuel) return no('Not enough fuel.');
  const next = clone(t);
  next.fuel -= need;
  next.jumpsLeft -= 1;
  next.jumpNo += 1;
  next.location = to;
  next.market = marketFor(galaxy, to, t.day, pushes?.(to));
  return { ok: true, state: next, info: need };
}
