/**
 * The monster types. Six Earth types, each once tied to a maths topic, and six alien types from Planet Numora
 * (docs/plans/monsters-alien-world/PLAN.md section 3). Each world has its own wheel ("A > B": A is strong against B):
 *  - Earth: Leaf > Water > Fire > Ice > Spark > Stone > Leaf
 *  - Alien: Goo > Plasma > Crystal > Gravity > Spore > Void > Goo
 * Between the worlds every attack is normal, except that each Earth type is strong against one alien "buddy" type.
 */
import type { TopicId } from '../maths/skillPacks';

export type EarthTypeId = 'leaf' | 'water' | 'fire' | 'ice' | 'spark' | 'stone';
export type AlienTypeId = 'goo' | 'plasma' | 'crystal' | 'gravity' | 'spore' | 'void';
export type TypeId = EarthTypeId | AlienTypeId;

/** The Earth wheel, in order: each type is strong against the one after it, and weak against the one before it. */
export const TYPES: readonly EarthTypeId[] = ['leaf', 'water', 'fire', 'ice', 'spark', 'stone'];
/** The alien wheel, the same way round. */
export const ALIEN_TYPES: readonly AlienTypeId[] = ['goo', 'plasma', 'crystal', 'gravity', 'spore', 'void'];
export const ALL_TYPES: readonly TypeId[] = [...TYPES, ...ALIEN_TYPES];

export const isAlienType = (t: TypeId): t is AlienTypeId => (ALIEN_TYPES as readonly string[]).includes(t);

export const TYPE_LABEL: Record<TypeId, string> = {
  leaf: 'Leaf', water: 'Water', fire: 'Fire', ice: 'Ice', spark: 'Spark', stone: 'Stone',
  goo: 'Goo', plasma: 'Plasma', crystal: 'Crystal', gravity: 'Gravity', spore: 'Spore', void: 'Void',
};

/** The topic a type's questions come from when the maths ladder can't be loaded (the old fallback). */
export const TYPE_TOPIC: Record<TypeId, TopicId> = {
  leaf: 'place-value',
  water: 'add-sub',
  fire: 'times-tables',
  ice: 'division',
  spark: 'fractions',
  stone: 'decimals',
  goo: 'add-sub',
  plasma: 'times-tables',
  crystal: 'place-value',
  gravity: 'division',
  spore: 'fractions',
  void: 'decimals',
};

/** EASY TO EDIT: the alien type each Earth type is strong against (James's "Earth meets alien" idea, 17 Dec 2026). */
export const BUDDY: Record<EarthTypeId, AlienTypeId> = {
  leaf: 'spore', water: 'plasma', fire: 'crystal', ice: 'goo', spark: 'void', stone: 'gravity',
};

export const STRONG_MULTIPLIER = 1.5;
export const WEAK_MULTIPLIER = 0.75;

const wheelOf = (t: TypeId): readonly TypeId[] => (isAlienType(t) ? ALIEN_TYPES : TYPES);

/** The type this one is strong against on its own world's wheel. */
export const strongAgainst = (t: TypeId): TypeId => {
  const w = wheelOf(t);
  return w[(w.indexOf(t) + 1) % w.length];
};
/** The type that is strong against this one on its own world's wheel. */
export const weakTo = (t: TypeId): TypeId => {
  const w = wheelOf(t);
  return w[(w.indexOf(t) + w.length - 1) % w.length];
};

/**
 * ×1.5 when the attacker is strong against the defender, ×0.75 when it is weak, otherwise ×1. Between the worlds
 * only the buddy rule counts (an Earth type on its buddy alien type is ×1.5); aliens hit Earth monsters normally.
 */
export function typeMultiplier(attack: TypeId, defender: TypeId): number {
  const a = isAlienType(attack);
  if (a !== isAlienType(defender)) return !a && BUDDY[attack as EarthTypeId] === defender ? STRONG_MULTIPLIER : 1;
  if (strongAgainst(attack) === defender) return STRONG_MULTIPLIER;
  if (weakTo(attack) === defender) return WEAK_MULTIPLIER;
  return 1;
}
