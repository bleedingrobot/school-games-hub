// What a right maths answer does in a battle (hub commands, applied in step.js), and getting back up after a loss.
import { applyHeal } from './damage.js';
import { addStatus, removeCleansable } from './statuses.js';

export const POWER_SECONDS = 12;
const POWER_ATTACK = 1;
const HEAL_RATIO = 0.7;
const HEAL_GUARD = { value: 0.3, seconds: 5 };
const REVIVE_RATIO = 0.8;
const REVIVE_GUARD = { value: 0.4, seconds: 6 };

const standing = (work) => work.heroes.filter((hero) => hero.alive);

const boost = (hero, kind, value, seconds) => addStatus(hero, {
  kind, value, remaining: seconds, cleansable: false, sourceAtk: hero.atk, sourceId: hero.id,
});

// Every skill is ready and the team hits twice as hard.
export function fullPower(work) {
  return standing(work).map((hero) => {
    hero.cooldowns = hero.cooldowns.map(() => 0);
    boost(hero, 'atkUp', POWER_ATTACK, POWER_SECONDS);
    return { type: 'statusApplied', time: work.time, sourceId: hero.id, targetId: hero.id, kind: 'atkUp', value: POWER_ATTACK };
  });
}

export function teamHeal(work) {
  return standing(work).flatMap((hero) => {
    removeCleansable(hero);
    boost(hero, 'mitigate', HEAL_GUARD.value, HEAL_GUARD.seconds);
    return applyHeal(work, { sourceId: null, targetId: hero.id, amount: Math.round(hero.maxHp * HEAL_RATIO) });
  });
}

// A lost battle carries on: everyone is up again and the boss is as tired as it was. Returns a new state.
export function everybodyUp(state) {
  const heroes = state.heroes.map((hero) => {
    const up = { ...hero, alive: true, hp: Math.round(hero.maxHp * REVIVE_RATIO), shield: null, statuses: [], cooldowns: [0, 0] };
    return boost(up, 'mitigate', REVIVE_GUARD.value, REVIVE_GUARD.seconds);
  });
  const enemies = state.enemies.map((enemy) => (enemy.kind === 'minion' ? { ...enemy, alive: false, hp: 0 } : enemy));
  return { ...state, heroes, enemies, focusId: state.enemies[0].id, boss: { ...state.boss, cast: null }, outcome: null };
}
