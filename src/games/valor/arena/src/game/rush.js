// Boss Rush: the bosses a pupil has beaten, one after another and each a bit stronger. The team keeps its health between
// bosses, with a rest in between. Endless.
import { BOSSES } from '../data/bosses.js';
import { levelScale, scaledCopy } from './difficulty.js';

export const RUSH_OPENS_AT = 3;
/** The first boss of a rush is this strong next to the same boss on the map, and each one after is a bit more. */
export const RUSH_START = { hp: 0.32, atk: 0.75 };
export const RUSH_STEP = { hp: 0.045, atk: 0.09 };
export const RUSH_REST = 0.35;
export const RUSH_WAKE = 0.5;
const RUSH_XP = 25;

export const beatenBosses = (save) => BOSSES.filter((boss) => save.bosses[boss.id]?.cleared);
export const rushOpen = (save) => beatenBosses(save).length >= RUSH_OPENS_AT;

// The order: each time round, every beaten boss once, shuffled, never the same one twice in a row.
export function nextRushBoss(save, run, random = Math.random) {
  const all = beatenBosses(save).map((boss) => boss.id);
  const pool = run.bag.length > 0 ? run.bag : all;
  const choices = pool.filter((id) => id !== run.bossId);
  const from = choices.length > 0 ? choices : pool;
  const bossId = from[Math.floor(random() * from.length)];
  return { bossId, bag: pool.filter((id) => id !== bossId) };
}

export function startRush(save, partyIds, formationId, random) {
  const run = { n: 0, bossId: null, bag: [], hp: {}, revived: false, partyIds, formationId };
  return { ...run, ...nextRushBoss(save, run, random) };
}

export function rushBossDef(bossDef, teamLevel, n) {
  const level = teamLevel < bossDef.recommendedLevel ? 1 : levelScale(teamLevel, bossDef.recommendedLevel);
  return scaledCopy(bossDef, {
    hp: level * (RUSH_START.hp + RUSH_STEP.hp * n),
    atk: level * (RUSH_START.atk + RUSH_STEP.atk * n),
  });
}

/** The team's health for the next boss, by hero: 1 is full. */
export function restTeam(state) {
  return Object.fromEntries(state.heroes.map((hero) => [
    hero.id, hero.alive ? Math.min(1, hero.hp / hero.maxHp + RUSH_REST) : RUSH_WAKE,
  ]));
}

export const rushXp = (save, beaten) => beaten * (RUSH_XP + save.teamLevel * 4);
