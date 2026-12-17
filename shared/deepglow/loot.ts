// Ported from WYRDLOOM src/systems/loot.ts, data/items.json and data/affixes.json (MIT, (c) 2026 WYRDLOOM contributors; see shared/deepglow/WYRDLOOM-LICENSE.txt).
/**
 * Deepglow's loot roller: wyrdloom's drop pipeline cut down (no uniques, sockets or gems). A chest's item is rolled from the
 * run seed (made by the server) and the chest's index, so the server rolls the same item the browser shows:
 *   1. a rarity, weighted by floor (better deeper down; a boss floor's last chest is rare or better)
 *   2. a base for the slot and tier (tier by cave, sometimes one up)
 *   3. affixes by rarity (common 0, magic 1, rare 2, epic 2 with a bigger roll), wyrdloom's prefix + base + suffix name.
 *
 * Exports (keep stable):
 *   Slot, SLOTS, Rarity, RARITIES, Stat, Item, BASES, PREFIXES, SUFFIXES
 *   rollLoot(runSeed, chest, floorN, bossChest) -> Item, rarityWeights(floorN, bossChest), salvageValue(item), itemScore(item),
 *   isItem(v) (a saved item's shape is right)
 */
import { hashSeed, makeRng, weightedPick, type Rng } from './rng';

export type Slot = 'weapon' | 'armour' | 'charm';
export const SLOTS: readonly Slot[] = ['weapon', 'armour', 'charm'];
export type Rarity = 'common' | 'magic' | 'rare' | 'epic';
export const RARITIES: readonly Rarity[] = ['common', 'magic', 'rare', 'epic'];
export type Stat = 'power' | 'health' | 'speed' | 'luck';

export interface Item {
  /** `${runSeed}:${chest}`: unique per pupil (a seed is used once). */
  id: string;
  slot: Slot;
  rarity: Rarity;
  tier: number;
  name: string;
  /** Attack added, hearts added, walking speed (percent), more gems (percent). */
  power: number;
  health: number;
  speed: number;
  luck: number;
}

/** Bases by slot and tier 1..4 (wyrdloom's items.json, plus a fourth glowing tier and charms in place of rings). */
export const BASES: Record<Slot, ReadonlyArray<{ name: string; stat: Stat; value: number }>> = {
  weapon: [
    { name: 'Rusty Dagger', stat: 'power', value: 3 },
    { name: 'Iron Sword', stat: 'power', value: 6 },
    { name: 'Steel Blade', stat: 'power', value: 10 },
    { name: 'Glow Blade', stat: 'power', value: 15 },
  ],
  armour: [
    { name: 'Padded Tunic', stat: 'health', value: 10 },
    { name: 'Chain Vest', stat: 'health', value: 22 },
    { name: 'Plate Coat', stat: 'health', value: 36 },
    { name: 'Crystal Mail', stat: 'health', value: 55 },
  ],
  charm: [
    { name: 'Tin Charm', stat: 'luck', value: 5 },
    { name: 'Silver Charm', stat: 'luck', value: 8 },
    { name: 'Gold Charm', stat: 'luck', value: 12 },
    { name: 'Glow Charm', stat: 'luck', value: 16 },
  ],
};

interface AffixDef {
  name: string;
  slots: readonly Slot[];
  stat: Stat;
  min: number;
  max: number;
}

/** Kid-friendly affixes (wyrdloom's affixes.json renamed). Values grow by tier: × (1 + 0.3 · (tier − 1)). */
export const PREFIXES: readonly AffixDef[] = [
  { name: 'Sharp', slots: ['weapon'], stat: 'power', min: 2, max: 4 },
  { name: 'Mighty', slots: ['weapon', 'charm'], stat: 'power', min: 3, max: 5 },
  { name: 'Sturdy', slots: ['armour', 'charm'], stat: 'health', min: 8, max: 14 },
  { name: 'Brave', slots: ['armour'], stat: 'health', min: 10, max: 16 },
  { name: 'Sparkly', slots: ['weapon', 'armour', 'charm'], stat: 'luck', min: 5, max: 10 },
  { name: 'Speedy', slots: ['armour', 'charm'], stat: 'speed', min: 4, max: 8 },
];
export const SUFFIXES: readonly AffixDef[] = [
  { name: 'of the Bear', slots: ['weapon', 'armour', 'charm'], stat: 'health', min: 6, max: 12 },
  { name: 'of the Glow', slots: ['weapon', 'charm'], stat: 'power', min: 2, max: 4 },
  { name: 'of Speed', slots: ['weapon', 'armour', 'charm'], stat: 'speed', min: 4, max: 8 },
  { name: 'of Luck', slots: ['weapon', 'armour', 'charm'], stat: 'luck', min: 6, max: 12 },
  { name: 'of the Owl', slots: ['armour', 'charm'], stat: 'luck', min: 4, max: 8 },
];

const SALVAGE: Record<Rarity, number> = { common: 5, magic: 15, rare: 40, epic: 100 };
export const salvageValue = (item: Pick<Item, 'rarity'>): number => SALVAGE[item.rarity] ?? 0;

/** Rarity weights (common, magic, rare, epic) for a chest on floor n; a boss floor's last chest is rare or better. */
export function rarityWeights(floorN: number, bossChest: boolean): ReadonlyArray<readonly [Rarity, number]> {
  const n = Math.max(1, floorN);
  if (bossChest) return [['rare', 70 - 2 * n], ['epic', 30 + 2 * n]];
  return [['common', Math.max(8, 56 - 4 * n)], ['magic', 34], ['rare', 8 + 2 * n], ['epic', 2 + n]];
}

/** The chest's item. Same run seed and chest: the same item, every time. */
export function rollLoot(runSeed: string, chest: number, floorN: number, bossChest: boolean): Item {
  const rng = makeRng(hashSeed(`deepglow-loot:${runSeed}:${chest}`));
  const rarity = weightedPick(rng, rarityWeights(floorN, bossChest));
  const cave = Math.max(1, Math.min(3, Math.ceil(floorN / 4)));
  const bump = rng.next() < (bossChest ? 0.6 : 0.3) ? 1 : 0;
  const tier = Math.max(1, Math.min(4, (floorN <= 2 ? 1 : cave) + bump));
  const slot = SLOTS[rng.int(SLOTS.length)];
  const base = BASES[slot][tier - 1];
  const item: Item = { id: `${runSeed}:${chest}`, slot, rarity, tier, name: base.name, power: 0, health: 0, speed: 0, luck: 0 };
  item[base.stat] += base.value;
  const big = rarity === 'epic' ? 1.5 : 1;
  let prefix: AffixDef | null = null;
  let suffix: AffixDef | null = null;
  if (rarity === 'magic') {
    if (rng.next() < 0.5) prefix = pickAffix(rng, PREFIXES, slot);
    else suffix = pickAffix(rng, SUFFIXES, slot);
  } else if (rarity === 'rare' || rarity === 'epic') {
    prefix = pickAffix(rng, PREFIXES, slot);
    suffix = pickAffix(rng, SUFFIXES, slot);
  }
  for (const a of [prefix, suffix]) {
    if (!a) continue;
    const roll = a.min + rng.int(a.max - a.min + 1);
    item[a.stat] += Math.round(roll * (1 + 0.3 * (tier - 1)) * big);
  }
  item.name = `${prefix ? `${prefix.name} ` : ''}${base.name}${suffix ? ` ${suffix.name}` : ''}`;
  return item;
}

function pickAffix(rng: Rng, list: readonly AffixDef[], slot: Slot): AffixDef {
  return rng.pick(list.filter((a) => a.slots.includes(slot)));
}

/** A rough worth for "is this better?" (the next-step line and the bag's overflow). */
export const itemScore = (i: Pick<Item, 'power' | 'health' | 'speed' | 'luck'>): number => i.power * 3 + i.health + i.speed * 1.5 + i.luck * 0.8;

/** A saved or sent item has the right shape. */
export function isItem(v: unknown): v is Item {
  if (!v || typeof v !== 'object') return false;
  const i = v as Record<string, unknown>;
  return typeof i.id === 'string' && (SLOTS as readonly unknown[]).includes(i.slot) && (RARITIES as readonly unknown[]).includes(i.rarity)
    && typeof i.name === 'string' && [i.tier, i.power, i.health, i.speed, i.luck].every((n) => typeof n === 'number' && Number.isFinite(n));
}
