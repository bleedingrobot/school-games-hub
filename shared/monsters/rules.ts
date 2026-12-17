/**
 * The numbers behind battles: stats at a level, damage, exp and catching. Every tunable number
 * is in TUNING so the simulator (`npm run monsters:sim`) and a human can find them in one place.
 *
 * The exp curve (level³) and the idea that a catch is easier at low health are adapted from
 * Monster Tamer by Dev Share Academy (MIT, © 2024), https://github.com/devshareacademy/monster-tamer
 */
import { speciesOf, type Attack, type Species } from './monsterBook';
import { isAlienType, typeMultiplier, type TypeId } from './types';

export type AnswerResult = 'right' | 'quick-right' | 'wrong';

export const TUNING = {
  /** The highest level anything can be: Planet Numora's cap (alien world plan section 4). */
  maxLevel: 70,
  /** The level cap until a pupil has landed on Planet Numora (the cap a battle uses is BattleSetup.cap). */
  earthCap: 50,
  /** Cosmic forms (alien world plan section 4): a fully grown Earth monster grows once more at this level after landing. */
  cosmicLevel: 55,
  /** A Cosmic form's attack, defence and health are this many times bigger. */
  cosmicBoost: 1.15,
  /** Its Cosmic attack hits this much harder than its type's big attack. */
  cosmicPower: 15,
  /** Damage = power × (attack ÷ defence) × (level + 2) ÷ 7 × this × type × answer, so hits grow with the monster. */
  damageScale: 0.3,
  /** Wild monsters and trainers hit softer than a student's team (they ask no question). */
  foeDamageScale: 0.55,
  /** Each hit is between (1 - this) and 1 of its full size. */
  damageSpread: 0.15,
  answerMultiplier: { right: 1, 'quick-right': 1.5, wrong: 0.25 } as Record<AnswerResult, number>,
  /**
   * Wild battles ask one "Power up!" question at the start instead of one per attack (James, 6 Nov 2026):
   * every attack for the rest of that battle is times this. A wrong answer just means no extra.
   */
  powerUp: { right: 1.25, 'quick-right': 1.4, wrong: 1 } as Record<AnswerResult, number>,
  /** A stretch power up on Planet Numora (a question from the next rung up the ladder) boosts more. */
  stretchPowerUp: { right: 1.4, 'quick-right': 1.6, wrong: 1 } as Record<AnswerResult, number>,
  /** Exp a defeated monster gives = yield × its level ÷ 5, by its stage; trainers give more. */
  expCurve: 2.5,
  expYield: [14, 20, 27] as readonly number[],
  trainerExpBonus: 1.5,
  /** Catching: chance when the monster is at full health, and how much low health adds. */
  catchBase: 0.2,
  catchLowHealthBonus: 0.4,
  /** Times the chance, by answer. */
  catchAnswer: { right: 2.2, 'quick-right': 2.8, wrong: 0.6 } as Record<AnswerResult, number>,
  /** Grown monsters are harder to catch, by stage. */
  catchStage: [1, 0.8, 0.6] as readonly number[],
  catchMax: 0.95,
  /** Items. */
  potionHeal: 40,
  superPotionHeal: 120,
  /** Planet Numora's Moon berry (alien world plan AW.6). */
  moonBerryHeal: 60,
  /** A Star net is a plain ball on Earth monsters and twice as good on aliens (see catchChance). */
  ballPower: { ball: 1, 'great-ball': 1.6, 'star-net': 1 } as Record<string, number>,
  /** Chance a wild monster picks its best-looking attack instead of a random one. */
  wildSmartChance: 0.5,
  shinyChance: 1 / 64,
};

export interface Monster {
  species: string;
  level: number;
  exp: number;
  hp: number;
  shiny?: boolean;
  /** Grown into its Cosmic form on Planet Numora (stats ×1.15 and a Cosmic attack). */
  cosmic?: true;
}

/**
 * Total exp a monster has when it just reached this level (level 1 = 0). Monster Tamer uses level³;
 * we use level^2.5 so levels 30-40 don't take six times as many battles as levels 5-10.
 */
export const expForLevel = (level: number) => (level <= 1 ? 0 : Math.round(level ** TUNING.expCurve));

export function maxHp(species: Species, level: number): number {
  return Math.round((species.stats.hp * level) / 10) + level + 10;
}

const power = (base: number, level: number) => base * (level + 8);

/** A fresh monster at full health. `random` rolls whether it is a shiny. */
export function makeMonster(speciesId: string, level: number, random?: () => number): Monster {
  const species = speciesOf(speciesId);
  const lv = Math.min(Math.max(Math.round(level), 1), TUNING.maxLevel);
  const shiny = random ? random() < TUNING.shinyChance : false;
  return { species: speciesId, level: lv, exp: expForLevel(lv), hp: maxHp(species, lv), ...(shiny ? { shiny } : {}) };
}

export const maxHpOf = (m: Monster) => (m.cosmic ? Math.round(maxHp(speciesOf(m.species), m.level) * TUNING.cosmicBoost) : maxHp(speciesOf(m.species), m.level));

/** Can this monster grow into its Cosmic form now? A final-form Earth monster at the Cosmic level, with the Planet Numora cap. */
export const canGoCosmic = (m: Monster, cap: number) => {
  const sp = speciesOf(m.species);
  return !m.cosmic && cap > TUNING.earthCap && sp.final && !isAlienType(sp.type) && sp.rarity !== 'ultra' && m.level >= TUNING.cosmicLevel;
};

/** A monster's attacks: its species' attacks, and a Cosmic form's own big Cosmic attack. */
export function attacksOf(m: Monster): Attack[] {
  const sp = speciesOf(m.species);
  if (!m.cosmic) return sp.attacks;
  const big = sp.attacks[sp.attacks.length - 1];
  return [...sp.attacks, { name: `Cosmic ${big.name}`, power: big.power + TUNING.cosmicPower, anim: big.anim, ...(big.type ? { type: big.type } : {}) }];
}

const cosmicStat = (m: Monster, n: number) => (m.cosmic ? n * TUNING.cosmicBoost : n);

export type Effect = 'strong' | 'weak' | 'normal';

export interface DamageResult {
  damage: number;
  effect: Effect;
}

/**
 * Damage from one attack. `answer` is the student's result for their own attacks; foes pass
 * undefined (they ask no question) and hit a bit softer. `roll` is a 0-1 random number.
 * `attackType` is the attack's own type for an ultra rare (it has two); otherwise the attacker's.
 * A defender with two types is judged by its first.
 */
export function damageFor(attacker: Monster, attackPower: number, defender: Monster, answer: AnswerResult | undefined, roll: number, attackType?: TypeId, boost = 1): DamageResult {
  const a = speciesOf(attacker.species);
  const d = speciesOf(defender.species);
  const typeMult = typeMultiplier(attackType ?? a.type, d.type);
  const answerMult = answer ? TUNING.answerMultiplier[answer] : 1;
  const side = answer ? 1 : TUNING.foeDamageScale;
  const spread = 1 - roll * TUNING.damageSpread;
  const raw = attackPower * (power(cosmicStat(attacker, a.stats.atk), attacker.level) / power(cosmicStat(defender, d.stats.def), defender.level)) * TUNING.damageScale * ((attacker.level + 2) / 7) * side * typeMult * answerMult * boost * spread;
  return { damage: Math.max(1, Math.floor(raw)), effect: typeMult > 1 ? 'strong' : typeMult < 1 ? 'weak' : 'normal' };
}

/** Exp for beating a monster, before it is shared out. */
export function expYield(foe: Monster, trainer: boolean): number {
  const stage = speciesOf(foe.species).stage;
  return Math.max(1, Math.floor(((TUNING.expYield[stage - 1] * foe.level) / 5) * (trainer ? TUNING.trainerExpBonus : 1)));
}

/** The chance a ball works: easier at low health, much easier after a right answer. */
export function catchChance(wild: Monster, answer: AnswerResult, ball: string): number {
  const sp = speciesOf(wild.species);
  const stage = sp.stage;
  const hpLeft = wild.hp / maxHpOf(wild);
  const base = TUNING.catchBase + TUNING.catchLowHealthBonus * (1 - hpLeft);
  const net = ball === 'star-net' && isAlienType(sp.type) ? 2 : 1;
  const chance = base * TUNING.catchAnswer[answer] * TUNING.catchStage[stage - 1] * (TUNING.ballPower[ball] ?? 1) * net;
  return Math.min(TUNING.catchMax, Math.max(0, chance));
}

/**
 * Puts exp on a monster and levels it up (and grows it) as far as it goes.
 * Returns what happened, for the screens.
 */
export function gainExp(m: Monster, amount: number, cap: number = TUNING.earthCap): { monster: Monster; levelUps: number[]; evolvedTo: string[]; cosmic?: true } {
  const out: Monster = { ...m, exp: m.exp + amount };
  const levelUps: number[] = [];
  const evolvedTo: string[] = [];
  while (out.level < Math.min(cap, TUNING.maxLevel) && out.exp >= expForLevel(out.level + 1)) {
    const before = maxHpOf(out);
    out.level += 1;
    levelUps.push(out.level);
    let sp = speciesOf(out.species);
    if (sp.evolvesTo && sp.evolveAt !== undefined && out.level >= sp.evolveAt) {
      out.species = sp.evolvesTo;
      evolvedTo.push(sp.evolvesTo);
      sp = speciesOf(out.species);
    }
    // A fainted monster stays fainted; otherwise the extra health comes in already full.
    if (out.hp > 0) out.hp += maxHpOf(out) - before;
  }
  // Cosmic form: as it gains exp with the planet cap (a monster already at 55 or more grows with its next win).
  if (amount > 0 && canGoCosmic(out, cap)) {
    const before = maxHpOf(out);
    out.cosmic = true;
    if (out.hp > 0) out.hp += maxHpOf(out) - before;
    return { monster: out, levelUps, evolvedTo, cosmic: true };
  }
  return { monster: out, levelUps, evolvedTo };
}
