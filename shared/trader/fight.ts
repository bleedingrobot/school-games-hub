/**
 * A pirate fight: turn-based, 3 to 6 rounds, no timers. Each round the pupil chooses to charge the lasers (a maths
 * check: right = a full shot, wrong = half), raise the shields, or flee. It is a fight, not a test: a good ship can win
 * without a single right answer and a poor one can lose with all of them right.
 * The browser plays it; the server plays the same rounds again from the same seed to check.
 */
import { hasCrew, PILOT_FLEE } from './crew';
import type { WantedStyle } from './bounty';
import { seededRandom } from '../maths/serverQuestions';
import {
  FIGHT_ROUNDS,
  LASER_DAMAGE_MULT,
  PIRATE_DAMAGE_PCT,
  PIRATE_LOOT_PCT,
  PIRATE_TIERS,
  SHIELDS,
  SHIELD_UP_CUT_PCT,
  SHIPS,
  START_CREDITS,
  WANTED_BOUNTY_MULT,
  WRONG_SHOT_PCT,
} from './config';
import { nextShot, shotDamage } from './flight';
import { laserPower } from './lasers';
import { FLARE_LASER_PCT } from './events';
import { CUTLASS_HULL_PCT, CUTLASS_REWARD } from './bosses';
import { setCargo, type Trader } from './state';

export type FightAction = 'charge' | 'shield' | 'flee';
/** Gear-shop specials used in a fight (F.5). The Laser capacitor is never used up. */
export type FightItem = 'missile' | 'emp' | 'decoy';
/** 'knocked': a gentle loss in a quest fight (Commander Vex's pirates): the ship is knocked about, nothing is taken. */
export type FightOutcome = 'going' | 'won' | 'fled' | 'robbed' | 'destroyed' | 'knocked';

export interface Fight {
  seed: string;
  tier: number;
  round: number;
  pirateHull: number;
  pirateShield: number;
  /** The player's hull and the strength left in their shields. */
  hull: number;
  shield: number;
  outcome: FightOutcome;
  /** What happened in the last round, for the log. */
  log: string[];
  /** Laser power lent for this fight (Commander Vex's Navy laser). It is not a real weapon: it goes when the fight ends. */
  lent?: number;
  /** A quest fight: losing takes nothing and never wrecks the ship (outcome 'knocked'). */
  gentle?: boolean;
  /**
   * Banked laser charges (F.2), in the order they were gained: 100 for a right answer, WRONG_SHOT_PCT for a wrong one. The
   * turn-based fight spends them from the front; a dogfight's beams use them in order. Missing: none.
   */
  bank?: number[];
  /** The round of the last perfect shield block: one is allowed at most every other round. */
  perfectAt?: number;
  /** A right answer in the flee chase cut it short (F.4). */
  boost?: boolean;
  /** Gear-shop specials used in this fight (one each). */
  used?: FightItem[];
  /** A Decoy is out: it takes the pirate's next shot (turn-based). */
  decoy?: boolean;
  /** Rust-Beard's quest fight, in three phases (F.6). */
  boss?: 'rustbeard' | 'cutlass';
  /** A pirate from the bounty board (F.6): their id, for the bounty. */
  wanted?: string;
  /** A solar flare this week (A.7): lasers weaker (the shields were made stronger when the fight started). */
  flare?: boolean;
  /** A siege fight (A.7): the week of the siege, so a win counts towards breaking it. */
  siege?: number;
  /** A quest pirate that flies like a wanted one (the Sneaky Twins zigzag, quests 16-20). */
  style?: WantedStyle;
}

/** The ship's lasers together; a Fighter's perk makes them stronger (A.1). */
export { laserPower };
export const shieldPower = (t: Trader): number => t.shields.reduce((a, s) => a + SHIELDS[s].power, 0);

/** The lasers in this fight: the ship's own plus any lent for it. */
export const fightPower = (t: Trader, fight: Pick<Fight, 'lent' | 'flare'>): number => Math.floor(((laserPower(t) + (fight.lent ?? 0)) * (fight.flare ? FLARE_LASER_PCT : 100)) / 100);

/** A pirate armada's whole hull (A.3): kept here so fight.ts doesn't need flight.ts. */
const ARMADA_HULL = PIRATE_TIERS[0].hull * 2 + PIRATE_TIERS[1].hull;

/** The pirate's full hull in this fight (an armada is three ships). */
export const pirateMaxHull = (fight: Pick<Fight, 'tier' | 'style' | 'boss'>): number =>
  fight.style === 'armada' ? ARMADA_HULL : fight.boss === 'cutlass' ? Math.round((PIRATE_TIERS[fight.tier].hull * CUTLASS_HULL_PCT) / 100) : PIRATE_TIERS[fight.tier].hull;

/** What beating this pirate pays: an armada pays for all three ships, a wanted pirate WANTED_BOUNTY_MULT times. */
export const pirateBounty = (fight: Pick<Fight, 'tier' | 'style' | 'wanted' | 'boss'>): number =>
  fight.boss === 'cutlass' ? CUTLASS_REWARD : fight.style === 'armada' ? PIRATE_TIERS[0].bounty * 2 + PIRATE_TIERS[1].bounty : PIRATE_TIERS[fight.tier].bounty * (fight.wanted ? WANTED_BOUNTY_MULT : 1);

export function startFight(t: Trader, tier: number, seed: string, quest?: { lent: number }, style?: WantedStyle): Fight {
  const pirate = PIRATE_TIERS[tier];
  const fight: Fight = { seed, tier, round: 0, pirateHull: style === 'armada' ? ARMADA_HULL : pirate.hull, pirateShield: pirate.shield, hull: t.hull, shield: shieldPower(t), outcome: 'going', log: [], ...(style ? { style } : {}) };
  return quest ? { ...fight, lent: quest.lent, gentle: true } : fight;
}

/**
 * Play one round. `right` says whether the maths check for a laser round was answered correctly; a banked charge, if
 * there is one, is spent instead. `perfect`: the shield was raised right on time (all of the shot blocked, at most every
 * other round).
 */
export function fightRound(t: Trader, fight: Fight, action: FightAction, right: boolean, perfect = false): Fight {
  if (fight.outcome !== 'going') return fight;
  const random = seededRandom(`trader-fight:${fight.seed}:${fight.round}`);
  const pirate = PIRATE_TIERS[fight.tier];
  const next: Fight = { ...fight, round: fight.round + 1, log: [] };

  if (action === 'flee') {
    if (Math.floor(random() * 100) < SHIPS[t.ship].fleePct + (hasCrew(t, 'pilot') ? PILOT_FLEE : 0)) {
      next.outcome = 'fled';
      next.log.push('You got away!');
      return next;
    }
    next.log.push('They cut you off.');
  }

  if (action === 'charge') {
    const power = fightPower(t, fight);
    if (power <= 0) {
      next.log.push('Your ship has no lasers.');
    } else {
      const full = power * LASER_DAMAGE_MULT;
      const banked = fight.bank?.length ? fight.bank[0] : null;
      if (banked !== null) next.bank = fight.bank!.slice(1);
      const pct = banked ?? (right ? 100 : WRONG_SHOT_PCT);
      const shot = Math.floor((full * pct) / 100);
      // Their shield soaks up the shot first.
      const soaked = Math.min(next.pirateShield, shot);
      next.pirateShield -= soaked;
      next.pirateHull -= shot - soaked;
      next.log.push(pct >= 100 ? (banked !== null ? 'A banked charge: full-power shot!' : 'Full-power shot!') : 'A weak shot. The lasers were not fully charged.');
      if (next.pirateHull <= 0) {
        next.pirateHull = 0;
        next.outcome = 'won';
        next.log.push('The pirates are beaten!');
        return next;
      }
    }
  }

  // Their shot back: 50 to 100 percent of their power, made big or triple as the pirate glowed (F.2), cut in half if you
  // raised the shields, all blocked by a perfect block or a Decoy.
  const shot = nextShot(fight);
  let hit = Math.floor((pirate.power * PIRATE_DAMAGE_PCT * (50 + Math.floor(random() * 51))) / 10_000);
  hit = shotDamage(shot, Math.max(1, hit));
  if (action === 'shield') hit = Math.floor((hit * (100 - SHIELD_UP_CUT_PCT)) / 100);
  if (action === 'shield' && perfect && (fight.perfectAt === undefined || fight.round - fight.perfectAt >= 2)) {
    hit = 0;
    next.perfectAt = fight.round;
    next.log.push('PERFECT BLOCK!');
  } else if (fight.decoy) {
    hit = 0;
    next.decoy = false;
    next.log.push('The Decoy took their shot!');
  }
  const soaked = Math.min(next.shield, hit);
  next.shield -= soaked;
  next.hull -= hit - soaked;
  if (hit > 0) next.log.push(shot === 'big' ? `A big shot! They hit you for ${hit}.` : shot === 'triple' ? `A triple shot! They hit you for ${hit}.` : `They hit you for ${hit}.`);
  if (next.hull <= 0 && fight.gentle) {
    next.hull = 0;
    next.outcome = 'knocked';
    next.log.push('They knocked your ship about, but they took nothing. The pirate ship is still there.');
    return next;
  }
  if (next.hull <= 0) {
    next.hull = 0;
    next.outcome = 'destroyed';
    next.log.push('Your ship is wrecked. The escape pod works!');
    return next;
  }
  if (next.round >= FIGHT_ROUNDS && fight.gentle) {
    next.outcome = 'knocked';
    next.log.push('The pirate ship dodged away. It is still there, so you can try again.');
  } else if (next.round >= FIGHT_ROUNDS) {
    next.outcome = 'robbed';
    next.log.push('The pirates grab some cargo and go.');
  }
  return next;
}

/**
 * A Gear-shop special, used in the turn-based fight (F.5). It takes no round: a Lock-on missile hits for half a full shot
 * (it can't miss), an EMP pulse knocks their shield to 0, a Decoy takes their next shot. Null if it can't be used.
 */
export function useItem(t: Trader, fight: Fight, item: FightItem): Fight | null {
  if (fight.outcome !== 'going' || !(t.specials ?? []).includes(item) || (fight.used ?? []).includes(item)) return null;
  const next: Fight = { ...fight, used: [...(fight.used ?? []), item], log: [] };
  if (item === 'missile') {
    const power = fightPower(t, fight);
    if (power <= 0) return null;
    const shot = Math.floor((power * LASER_DAMAGE_MULT) / 2);
    const soaked = Math.min(next.pirateShield, shot);
    next.pirateShield -= soaked;
    next.pirateHull = Math.max(0, next.pirateHull - (shot - soaked));
    next.log.push(`Lock-on missile! It hit for ${shot}.`);
    if (next.pirateHull <= 0) {
      next.outcome = 'won';
      next.log.push('The pirates are beaten!');
    }
  } else if (item === 'emp') {
    next.pirateShield = 0;
    next.log.push('EMP pulse! Their shield is down.');
  } else {
    next.decoy = true;
    next.log.push('Decoy out! It will take their next shot.');
  }
  return next;
}

/** Gear-shop specials used in a fight are gone afterwards (the Laser capacitor is kept). */
export const afterItems = (t: Trader, fight: Fight): Trader =>
  fight.used?.length ? { ...t, specials: (t.specials ?? []).filter((s) => !(fight.used as string[]).includes(s)) } : t;

/**
 * After a fight: bounty for a win, cargo lost for a robbery, a new Flea after a wreck (money kept, nothing lost forever).
 * A gentle quest loss ('knocked') only leaves the hull knocked about.
 */
export function settleFight(t: Trader, fight: Fight): Trader {
  const state: Trader = { ...afterItems(t, fight), cargo: [...t.cargo], weapons: [...t.weapons], shields: [...t.shields], hull: Math.max(1, fight.hull) };
  switch (fight.outcome) {
    case 'won':
      // A wanted pirate from the bounty board pays WANTED_BOUNTY_MULT times their tier's bounty (F.6).
      state.credits += pirateBounty(fight);
      break;
    case 'robbed':
      state.cargo.forEach((q, good) => setCargo(state, good, q - Math.floor((q * PIRATE_LOOT_PCT) / 100)));
      break;
    case 'destroyed': {
      // Escape pod: the cargo, ship and gear are lost, the credits are kept, and a Flea is waiting.
      state.cargo.forEach((_, good) => setCargo(state, good, 0));
      state.ship = 0;
      state.hull = SHIPS[0].hull;
      state.weapons = [];
      state.shields = [];
      state.pods = 0;
      state.tank = 0;
      delete state.specials;
      delete state.looks;
      state.fuel = SHIPS[0].fuelTank;
      state.credits = Math.max(state.credits, START_CREDITS);
      break;
    }
    default:
      break;
  }
  return state;
}
