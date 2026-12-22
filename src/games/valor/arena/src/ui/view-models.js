// Pure view-models for the map, party, and hero screens. No DOM, no mutation.
import { t } from '../i18n/index.js';
import { BOSSES } from '../data/bosses.js';
import { COMBO_BY_ID, activeCombosForParty, combosForHero, isComboUnlocked } from '../data/combos.js';
import { FORMATION_BY_ID } from '../data/formations.js';
import { HEROES, HERO_BY_ID } from '../data/heroes.js';
import { RESPONSE_LABEL } from '../data/vocab.js';
import { DIFFICULTY_HARD } from '../data/hard.js';
import { normalizeDifficulty } from '../game/difficulty.js';
import { SKILL_MAX_LEVEL, SKILL_UPGRADE_COST } from '../data/progression.js';
import { waitsForTomorrow } from '../game/daily.js';
import { assistsOffered, inspireStacksFor, isBossUnlocked, isHardUnlocked } from '../game/progression.js';
import { resolveSkill } from '../engine/skills.js';

const FEATURE_SKILL_UPGRADE = 'skillUpgrade';
const STAR_SLOTS = [0, 1, 2];
const PERCENT = 100;
const MINUS = '−';

// Name of the boss whose first clear grants `value` under rewards[key] (e.g. 'unlockHero').
export function bossNameUnlocking(key, value) {
  const grants = (v) => (Array.isArray(v) ? v.includes(value) : v === value);
  const boss = BOSSES.find((b) => grants(b.rewards[key]));
  return boss ? boss.name : '';
}

export function mapNodes(save) {
  return BOSSES.map((boss) => {
    const record = save.bosses[boss.id];
    let status = 'locked';
    if (record?.cleared) status = 'cleared';
    else if (isBossUnlocked(save, boss.id)) status = waitsForTomorrow(save, boss.id) ? 'tomorrow' : 'open';
    return {
      bossId: boss.id,
      chapter: boss.chapter,
      stage: boss.stage,
      name: boss.name,
      status,
      stars: STAR_SLOTS.map((i) => Boolean(record?.stars[i])),
      recommendedLevel: boss.recommendedLevel,
      hardUnlocked: isHardUnlocked(save, boss.id),
      hardStars: STAR_SLOTS.map((i) => Boolean(record?.hard?.stars[i])),
    };
  });
}

export function assistOptions(save, bossId, difficulty) {
  if (normalizeDifficulty(difficulty) === DIFFICULTY_HARD) return { offered: false, inspireStacks: 0 };
  const lossStreak = save.bosses[bossId]?.lossStreak ?? 0;
  return { offered: assistsOffered(lossStreak), inspireStacks: inspireStacksFor(lossStreak) };
}

function blockedFor(save, record, level, cost) {
  if (!record?.unlocked) return t('vm.notJoined');
  if (!save.features[FEATURE_SKILL_UPGRADE]) return t('vm.unlockAfter', { boss: bossNameUnlocking('unlockFeature', FEATURE_SKILL_UPGRADE) });
  if (level >= SKILL_MAX_LEVEL) return t('vm.maxLevel');
  if (save.skillPoints < cost) return t('vm.noPoints');
  return '';
}

const signed = (n) => (n < 0 ? `${MINUS}${-n}` : `+${n}`);

// What the next level gives, read straight from the upgrade entry (empty at max level).
export function nextLevelText(skill, level) {
  const upgrade = level >= SKILL_MAX_LEVEL ? null : skill.upgrades[level - 1];
  if (!upgrade) return '';
  const parts = [];
  if (upgrade.powerScale !== undefined) parts.push(t('vm.next.power', { n: Math.round((upgrade.powerScale - 1) * PERCENT) }));
  if (upgrade.cooldownDelta) parts.push(t('vm.next.cooldown', { delta: signed(upgrade.cooldownDelta) }));
  if (upgrade.durationDelta) parts.push(t('vm.next.duration', { delta: signed(upgrade.durationDelta) }));
  return parts.join(t('list.sep'));
}

export function skillRows(save, heroDef) {
  const record = save.heroes[heroDef.id];
  return heroDef.skills.map((skill, skillIndex) => {
    const level = record?.skillLevels[skillIndex] ?? 1;
    const cost = level >= SKILL_MAX_LEVEL ? null : SKILL_UPGRADE_COST[level + 1];
    const blockedText = blockedFor(save, record, level, cost);
    return {
      skillIndex,
      name: skill.name,
      desc: skill.desc,
      tags: skill.responds.map((r) => RESPONSE_LABEL[r]).filter(Boolean),
      level,
      cooldown: resolveSkill(skill, level).cooldown,
      canUpgrade: blockedText === '',
      cost,
      blockedText,
      nextText: nextLevelText(skill, level),
    };
  });
}

function comboItem(combo, unlockedIds) {
  if (!isComboUnlocked(combo, unlockedIds)) {
    return { locked: true, text: t('vm.combo.locked', { name: combo.name, boss: bossNameUnlocking('unlockCombos', combo.id) }) };
  }
  const names = combo.heroes.map((id) => HERO_BY_ID[id]?.name ?? id).join(t('vm.combo.join'));
  return { locked: false, text: t('vm.combo.open', { name: combo.name, names, desc: combo.desc }) };
}

// 組隊畫面「已啟動的連攜」:湊齊但鎖住的守護連攜顯示在哪裡解鎖。沒有湊齊任何連攜時回傳 null
export function activeComboModel(partyIds, unlockedIds = []) {
  const items = activeCombosForParty(partyIds).map((c) => comboItem(c, unlockedIds));
  if (items.length === 0) return null;
  return { title: t(items.some((i) => !i.locked) ? 'vm.comboActive' : 'vm.comboLocked'), items };
}

// 名單上的連攜標籤:只算已解鎖的連攜;只有鎖住的連攜時顯示鎖頭
export function rosterComboTagModel(heroId, selected, unlockedIds = []) {
  const combos = combosForHero(heroId);
  if (combos.length === 0) return null;
  const open = combos.filter((c) => isComboUnlocked(c, unlockedIds));
  if (open.length === 0) return { text: t('vm.tag.locked'), cls: 'roster-combo-tag is-locked' };
  const partnerPicked = open.some((c) => c.heroes.some((id) => id !== heroId && selected.includes(id)));
  if (partnerPicked && !selected.includes(heroId)) return { text: t('vm.tag.ready'), cls: 'roster-combo-tag is-pair-ready' };
  return { text: t('vm.tag.combo'), cls: 'roster-combo-tag' };
}

export function comboUnlockLines(summary) {
  const ids = summary?.unlocks?.combos ?? [];
  if (ids.length === 0) return [];
  const names = ids.map((id) => COMBO_BY_ID[id]?.name ?? id);
  return [t('vm.newCombos', { names: names.join(t('list.sep')) })];
}

export function formationUnlockLines(summary) {
  const ids = summary?.unlocks?.formations ?? [];
  if (ids.length === 0) return [];
  const names = ids.map((id) => FORMATION_BY_ID[id]?.name ?? id);
  const lines = [t('vm.newFormations', { names: names.join(t('list.sep')) })];
  if (summary.firstFormationUnlock) lines.push(t('vm.formationFirst'));
  return lines;
}
