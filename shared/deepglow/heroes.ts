// Ported from WYRDLOOM src/systems/skills.ts and src/systems/class.ts (MIT, (c) 2026 WYRDLOOM contributors; see shared/deepglow/WYRDLOOM-LICENSE.txt).
/**
 * Deepglow's three heroes (wyrdloom's three classes made friendly) and their two skills each. Wyrdloom's skills are data +
 * lookup with a `kind` that picks the executor; here the engine (engine.ts useSkill) runs each kind. Skill words for the
 * screens live in src/games/deepglow/words.ts.
 *
 * Exports (keep stable):
 *   HeroId, HERO_IDS, SkillKind, SkillDef, HeroDef, HEROES, heroById(id), isHeroId(v), NOVA_SLOW, BASH_STUN_S, HEAL_SHARE
 *
 *   knight:   sword, close up. spin (hits everything within 1.6), dash (jumps up to 3 tiles toward the nearest critter and hits it)
 *   mage:     ice bolts from range 4.5. nova (hits everything within 2.5 and slows it 3 s), blink (3 tiles away from the nearest critter)
 *   guardian: hammer and shield, more health. bash (big hit + 2 s stun on the nearest within 1.6), heal (+30% health)
 */

export type HeroId = 'knight' | 'mage' | 'guardian';
export const HERO_IDS: readonly HeroId[] = ['knight', 'mage', 'guardian'];

export type SkillKind = 'spin' | 'dash' | 'nova' | 'blink' | 'bash' | 'heal';

export interface SkillDef {
  id: SkillKind;
  name: string;
  cooldownS: number;
  kind: SkillKind;
  /** Reach in tiles (spin/nova radius, dash/blink distance, bash reach); 0 for heal. */
  reach: number;
  /** Damage as a multiple of the hero's power (0: none). */
  power: number;
}

export interface HeroDef {
  id: HeroId;
  name: string;
  /** Added to the hearts from the Health level. */
  hpBonus: number;
  /** Attack (before Power levels and loot). */
  power: number;
  /** Attack reach (tiles) and seconds between attacks. */
  range: number;
  cooldownS: number;
  /** Mage: attacks are ice bolts that fly (tiles a second). */
  projectile: boolean;
  boltSpeed: number;
  skills: readonly [SkillDef, SkillDef];
}

export const HEROES: Record<HeroId, HeroDef> = {
  knight: {
    id: 'knight', name: 'Knight', hpBonus: 0, power: 7, range: 1.3, cooldownS: 0.55, projectile: false, boltSpeed: 0,
    skills: [
      { id: 'spin', name: 'Spin', cooldownS: 5, kind: 'spin', reach: 1.6, power: 1.5 },
      { id: 'dash', name: 'Dash', cooldownS: 6, kind: 'dash', reach: 3, power: 2 },
    ],
  },
  mage: {
    id: 'mage', name: 'Frost Mage', hpBonus: -10, power: 6, range: 4.5, cooldownS: 0.7, projectile: true, boltSpeed: 10,
    skills: [
      { id: 'nova', name: 'Frost Nova', cooldownS: 7, kind: 'nova', reach: 2.5, power: 1.2 },
      { id: 'blink', name: 'Blink', cooldownS: 6, kind: 'blink', reach: 3, power: 0 },
    ],
  },
  guardian: {
    id: 'guardian', name: 'Guardian', hpBonus: 30, power: 8, range: 1.3, cooldownS: 0.85, projectile: false, boltSpeed: 0,
    skills: [
      { id: 'bash', name: 'Shield Bash', cooldownS: 6, kind: 'bash', reach: 1.6, power: 2.5 },
      { id: 'heal', name: 'Glow Heal', cooldownS: 12, kind: 'heal', reach: 0, power: 0 },
    ],
  },
};

export const isHeroId = (v: unknown): v is HeroId => v === 'knight' || v === 'mage' || v === 'guardian';
export const heroById = (id: string): HeroDef | undefined => (isHeroId(id) ? HEROES[id] : undefined);

/** Nova slows for this long (seconds) to this share of speed; bash stuns for this long; heal gives this share of max health. */
export const NOVA_SLOW = { seconds: 3, factor: 0.5 } as const;
export const BASH_STUN_S = 2;
export const HEAL_SHARE = 0.3;
