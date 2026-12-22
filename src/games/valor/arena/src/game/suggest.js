// "Pick for me": a team that can answer everything this boss does, from the heroes the pupil has.
import { HEROES } from '../data/heroes.js';
import { PARTY_SIZE, battleHeroDef, orderParty, partyCoverage, usableLastParty } from './party.js';

export const bossNeeds = (bossDef) => [...new Set([...bossDef.info.required, ...bossDef.abilities.flatMap((a) => a.responds)])];

const answers = (def, need) => def.skills.some((skill) => skill.responds.includes(need));

export function suggestParty(save, bossDef) {
  const { mitigation } = bossDef.base;
  const owned = HEROES.filter((hero) => save.heroes[hero.id]?.unlocked).map((hero) => battleHeroDef(save, hero.id));
  const needs = bossNeeds(bossDef);
  const picked = [];
  const power = (def) => (def.base.atk / def.base.attackInterval) * (1 - (mitigation[def.base.damageType] ?? 0));
  const levels = (def) => save.heroes[def.id].skillLevels[0] + save.heroes[def.id].skillLevels[1];
  const score = (def) => power(def) + levels(def) * 3 + needs.filter((need) => answers(def, need)).length * 8;
  const best = (list) => list.filter((def) => !picked.includes(def)).sort((a, b) => score(b) - score(a))[0];
  const take = (def) => { if (def && picked.length < PARTY_SIZE) picked.push(def); };
  take(best(owned.filter((def) => def.role === 'tank')));
  take(best(owned.filter((def) => def.role === 'support')));
  for (const need of needs) {
    if (!picked.some((def) => answers(def, need))) take(best(owned.filter((def) => answers(def, need) && def.role !== 'tank' && def.role !== 'support')) ?? best(owned.filter((def) => answers(def, need))));
  }
  while (picked.length < PARTY_SIZE) take(best(owned.filter((def) => def.role !== 'tank' && def.role !== 'support')) ?? best(owned));
  return orderParty(picked.map((def) => def.id));
}

// The team a battle starts with: the last one used if it can answer what matters, else a suggested one.
export function readyParty(save, bossDef) {
  const last = usableLastParty(save);
  return last && partyCoverage(last, bossDef, save).missingRequired.length === 0 ? last : suggestParty(save, bossDef);
}
