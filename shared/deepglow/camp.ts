/**
 * Deepglow's camp: the Smith's upgrades (docs/DEEPGLOW-PLAN.md section 3), the hero pick, and the bag's equip / unequip /
 * salvage rules, all pure (Falcon Flight's gear.ts). The server works every change out; the preview uses the same functions.
 *
 * Exports (keep stable):
 *   Upgrade, UPGRADES (levels, prices, words), upgradeById(id), levelOf(camp, id), nextLevel(camp, id), priceOf(camp, id) -> gems | null
 *   CampState, emptyCamp(), fixCamp(raw), Loadout, startLoadout(hero), loadoutFrom(camp, bag) -> Loadout, statsOf(loadout) -> Stats
 *   Stats { maxHp, power, speed, luck, lanternR }
 *   Camp ({ gems, camp, bag }), CampRefusal, buyUpgrade(p, id), equipItem(p, itemId), unequip(p, slot), salvage(p, itemId), salvageAll(p), pickHero(p, hero)
 *     -> the same object with the change | CampRefusal { refused: 'unknown' | 'maxed' | 'gems' | 'not-owned' | 'equipped' | 'nothing' }
 *
 * The saved shape (contract): camp = { hero, heroesPicked, power 1..5, health 1..5, lantern 1..3, potions 0..3,
 * equipped: { weapon, armour, charm: item id | null } }. Potions are bought one at a time (60 gems, up to 3) and used up in a run.
 */
import { HEALTH_BY_LEVEL, LANTERN_R, POTION_CAP, POWER_PER_LEVEL, SPEED_CAP } from './config';
import { HEROES, isHeroId, type HeroId } from './heroes';
import { salvageValue, SLOTS, type Item, type Slot } from './loot';

export type Upgrade = 'power' | 'health' | 'lantern' | 'potion';

export interface UpgradeDef {
  id: Upgrade;
  name: string;
  /** Price of level 1, 2, … (the first is 0: the free starting level). Potion: the price of one. */
  prices: readonly number[];
  max: number;
  what: string;
}

export const UPGRADES: readonly UpgradeDef[] = [
  { id: 'power', name: 'Power', prices: [0, 120, 300, 600, 1000], max: 5, what: '+2 attack each level.' },
  { id: 'health', name: 'Health', prices: [0, 150, 350, 700, 1100], max: 5, what: 'More hearts: 100, 125, 150, 180, then 220.' },
  { id: 'lantern', name: 'Lantern', prices: [0, 250, 600], max: 3, what: 'A bigger circle of light, and gems fly to you from further.' },
  { id: 'potion', name: 'Potion', prices: [60], max: POTION_CAP, what: 'Drink it in a fight for +40% health. Used up. Hold up to 3.' },
];
export const upgradeById = (id: string): UpgradeDef | undefined => UPGRADES.find((u) => u.id === id);

export interface CampState {
  hero: HeroId;
  /** The hero was picked on the first go (the screens show the hero pick until then). */
  heroesPicked: boolean;
  power: number;
  health: number;
  lantern: number;
  potions: number;
  equipped: { weapon: string | null; armour: string | null; charm: string | null };
}

export const emptyCamp = (): CampState => ({
  hero: 'knight', heroesPicked: false, power: 1, health: 1, lantern: 1, potions: 0, equipped: { weapon: null, armour: null, charm: null },
});

const clampInt = (v: unknown, lo: number, hi: number, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : d);

/** A saved camp with every field in range. */
export function fixCamp(raw: Partial<CampState> | undefined): CampState {
  const e = emptyCamp();
  if (!raw || typeof raw !== 'object') return e;
  const eq = (raw.equipped ?? {}) as Partial<CampState['equipped']>;
  return {
    hero: isHeroId(raw.hero) ? raw.hero : e.hero,
    heroesPicked: raw.heroesPicked === true,
    power: clampInt(raw.power, 1, 5, 1),
    health: clampInt(raw.health, 1, 5, 1),
    lantern: clampInt(raw.lantern, 1, 3, 1),
    potions: clampInt(raw.potions, 0, POTION_CAP, 0),
    equipped: { weapon: eq.weapon ?? null, armour: eq.armour ?? null, charm: eq.charm ?? null },
  };
}

/** What a run starts with (fixed for the run, kept with it on the server). */
export interface Loadout {
  hero: HeroId;
  power: number;
  health: number;
  lantern: number;
  potions: number;
  /** The equipped items. */
  items: Item[];
}

export const startLoadout = (hero: HeroId = 'knight'): Loadout => ({ hero, power: 1, health: 1, lantern: 1, potions: 0, items: [] });

/** The run's loadout from the saved camp and bag (only equipped items that are in the bag). */
export function loadoutFrom(raw: CampState, bag: readonly Item[]): Loadout {
  const camp = fixCamp(raw);
  const items: Item[] = [];
  for (const slot of SLOTS) {
    const id = camp.equipped[slot];
    const item = id ? bag.find((i) => i.id === id && i.slot === slot) : undefined;
    if (item) items.push({ ...item });
  }
  return { hero: camp.hero, power: camp.power, health: camp.health, lantern: camp.lantern, potions: camp.potions, items };
}

export interface Stats {
  maxHp: number;
  power: number;
  /** Percent faster walking (capped at SPEED_CAP). */
  speed: number;
  /** Percent more gems. */
  luck: number;
  lanternR: number;
}

export function statsOf(loadout: Loadout): Stats {
  const hero = HEROES[isHeroId(loadout.hero) ? loadout.hero : 'knight'];
  const lvl = (v: number, max: number) => Math.max(1, Math.min(max, Math.floor(v || 1)));
  let power = hero.power + POWER_PER_LEVEL * (lvl(loadout.power, 5) - 1);
  let maxHp = HEALTH_BY_LEVEL[lvl(loadout.health, 5) - 1] + hero.hpBonus;
  let speed = 0;
  let luck = 0;
  for (const i of loadout.items ?? []) {
    power += i.power;
    maxHp += i.health;
    speed += i.speed;
    luck += i.luck;
  }
  return { maxHp, power, speed: Math.min(SPEED_CAP, speed), luck, lanternR: LANTERN_R[lvl(loadout.lantern, 3) - 1] };
}

export function levelOf(camp: CampState, id: Upgrade): number {
  return id === 'potion' ? camp.potions : camp[id];
}
/** The level a purchase would bring (null: already at the top; a potion: one more in stock). */
export function nextLevel(camp: CampState, id: Upgrade): number | null {
  const def = upgradeById(id);
  if (!def) return null;
  const now = levelOf(camp, id);
  return now < def.max ? now + 1 : null;
}
export function priceOf(camp: CampState, id: Upgrade): number | null {
  const def = upgradeById(id);
  const next = nextLevel(camp, id);
  if (!def || next === null) return null;
  return id === 'potion' ? def.prices[0] : def.prices[next - 1];
}

/** Anything with gems to spend, a camp and a bag (Progress is one). */
export interface Camp {
  gems: number;
  camp: CampState;
  bag: Item[];
}
export type CampRefusal = { refused: 'unknown' | 'maxed' | 'gems' | 'not-owned' | 'equipped' | 'nothing' };

export function buyUpgrade<P extends Camp>(p: P, id: string): P | CampRefusal {
  const def = upgradeById(id);
  if (!def) return { refused: 'unknown' };
  const camp = fixCamp(p.camp);
  const price = priceOf(camp, def.id);
  if (price === null) return { refused: 'maxed' };
  if (p.gems < price) return { refused: 'gems' };
  if (def.id === 'potion') camp.potions += 1;
  else camp[def.id] += 1;
  return { ...p, gems: p.gems - price, camp };
}

export function equipItem<P extends Camp>(p: P, itemId: string): P | CampRefusal {
  const item = p.bag.find((i) => i.id === itemId);
  if (!item) return { refused: 'not-owned' };
  const camp = fixCamp(p.camp);
  camp.equipped = { ...camp.equipped, [item.slot]: item.id };
  return { ...p, camp };
}

export function unequip<P extends Camp>(p: P, slot: string): P | CampRefusal {
  if (!(SLOTS as readonly string[]).includes(slot)) return { refused: 'unknown' };
  const camp = fixCamp(p.camp);
  camp.equipped = { ...camp.equipped, [slot as Slot]: null };
  return { ...p, camp };
}

/** Salvages an item in the bag for gems (5 / 15 / 40 / 100 by rarity). Never an equipped one. */
export function salvage<P extends Camp>(p: P, itemId: string): P | CampRefusal {
  const item = p.bag.find((i) => i.id === itemId);
  if (!item) return { refused: 'not-owned' };
  const camp = fixCamp(p.camp);
  if (SLOTS.some((s) => camp.equipped[s] === item.id)) return { refused: 'equipped' };
  return { ...p, gems: p.gems + salvageValue(item), bag: p.bag.filter((i) => i.id !== itemId) };
}

/** Salvages every bag item that isn't worn, in one go ('nothing' if all of them are worn). */
export function salvageAll<P extends Camp>(p: P): P | CampRefusal {
  const camp = fixCamp(p.camp);
  const worn = new Set(SLOTS.map((s) => camp.equipped[s]).filter((id): id is string => !!id));
  const spare = p.bag.filter((i) => !worn.has(i.id));
  if (spare.length === 0) return { refused: 'nothing' };
  return { ...p, gems: p.gems + spare.reduce((t, i) => t + salvageValue(i), 0), bag: p.bag.filter((i) => worn.has(i.id)) };
}

/** Picks (or swaps to) a hero: free, any time at camp. */
export function pickHero<P extends Camp>(p: P, hero: string): P | CampRefusal {
  if (!isHeroId(hero)) return { refused: 'unknown' };
  const camp = fixCamp(p.camp);
  return { ...p, camp: { ...camp, hero, heroesPicked: true } };
}
