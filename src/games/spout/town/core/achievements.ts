import { ABILITIES, MAPS } from '../config/balance';
import { OBJECT_TYPES } from '../config/objects';
import { completedSets } from './economy';
import type { SaveData } from './save';

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  icon: string;
  check: (s: SaveData) => boolean;
  /** Skin unlocked alongside the +2% cash bonus. */
  skin?: string;
}

/** Built any of these prop types (the save's Town Book counts keep Snack Hole's `gulpedia` key). */
const ate = (s: SaveData, ...ids: string[]) => ids.some((id) => (s.gulpedia[id] ?? 0) > 0);
const discovered = (s: SaveData) => Object.keys(s.gulpedia).length;

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'firstBite', name: 'First Brick', desc: 'Build your first thing.', icon: '🧱', check: (s) => s.stats.totalEaten >= 1 },
  { id: 'eat100', name: 'Builder', desc: 'Build 100 things.', icon: '🔨', check: (s) => s.stats.totalEaten >= 100 },
  { id: 'eat1000', name: 'Busy Builder', desc: 'Build 1,000 things.', icon: '🏗️', check: (s) => s.stats.totalEaten >= 1000, skin: 'mint' },
  { id: 'eat10k', name: 'Town Maker', desc: 'Build 10,000 things.', icon: '🏘️', check: (s) => s.stats.totalEaten >= 10000 },
  { id: 'eat100k', name: 'City Maker', desc: 'Build 100,000 things.', icon: '🌆', check: (s) => s.stats.totalEaten >= 100000 },
  { id: 'car', name: 'Car Park', desc: 'Build a car.', icon: '🚗', check: (s) => ate(s, 'car', 'taxi') },
  { id: 'house', name: 'Home Sweet Home', desc: 'Build a house.', icon: '🏠', check: (s) => ate(s, 'house', 'house2') },
  { id: 'bus', name: 'All Aboard', desc: 'Build a city bus.', icon: '🚌', check: (s) => ate(s, 'bus') },
  { id: 'skyscraper', name: 'Skyline', desc: 'Build a skyscraper.', icon: '🏙️', check: (s) => ate(s, 'skyscraper', 'glasstower') },
  { id: 'megatower', name: 'Tallest Tower', desc: 'Build the Mega Tower.', icon: '🗼', check: (s) => ate(s, 'megatower') },
  { id: 'cow', name: 'Moo-ve In', desc: 'Build a cow.', icon: '🐄', check: (s) => ate(s, 'cow') },
  { id: 'cargoship', name: 'Ship Shape', desc: 'Build a cargo ship.', icon: '🚢', check: (s) => ate(s, 'cargoship') },
  { id: 'jumbo', name: 'Cleared for Take-off', desc: 'Build a jumbo jet.', icon: '✈️', check: (s) => ate(s, 'jumbo') },
  { id: 'cheese', name: 'Made of Cheese', desc: 'Build moon cheese.', icon: '🧀', check: (s) => ate(s, 'cheese') },
  { id: 'ufo', name: 'Close Encounter', desc: 'Build a UFO.', icon: '🛸', check: (s) => ate(s, 'ufo') },
  { id: 'combo25', name: 'Combo Starter', desc: 'Reach a x25 combo.', icon: '🔥', check: (s) => s.stats.bestCombo >= 25 },
  { id: 'combo50', name: 'Combo Crew', desc: 'Reach a x50 combo.', icon: '🔥', check: (s) => s.stats.bestCombo >= 50, skin: 'sunset' },
  { id: 'combo150', name: 'Combo Legend', desc: 'Reach a x150 combo.', icon: '☄️', check: (s) => s.stats.bestCombo >= 150 },
  { id: 'combo500', name: 'Unstoppable', desc: 'Reach a x500 combo.', icon: '💫', check: (s) => s.stats.bestCombo >= 500 },
  { id: 'size10', name: 'Growing Up', desc: 'Reach size 10 in a round.', icon: '📏', check: (s) => s.stats.bestLevel >= 10 },
  { id: 'size20', name: 'Big Spout', desc: 'Reach size 20 in a round.', icon: '📐', check: (s) => s.stats.bestLevel >= 20 },
  { id: 'size30', name: 'Super Spout', desc: 'Reach size 30 in a round.', icon: '🌀', check: (s) => s.stats.bestLevel >= 30 },
  { id: 'round1k', name: 'Pocket Money', desc: 'Earn $1K in one round.', icon: '💵', check: (s) => s.stats.bestRoundCash >= 1e3 },
  { id: 'round100k', name: 'Payday', desc: 'Earn $100K in one round.', icon: '💰', check: (s) => s.stats.bestRoundCash >= 1e5 },
  { id: 'round10m', name: 'Jackpot', desc: 'Earn $10M in one round.', icon: '🤑', check: (s) => s.stats.bestRoundCash >= 1e7 },
  { id: 'rich', name: 'Millionaire', desc: 'Earn $1M in total.', icon: '🏦', check: (s) => s.lifetimeCash >= 1e6 },
  { id: 'billion', name: 'Billionaire', desc: 'Earn $1B in total.', icon: '💎', check: (s) => s.lifetimeCash >= 1e9 },
  { id: 'map100', name: 'Whole Town', desc: 'Build 100% of any map.', icon: '🏘️', check: (s) => Object.values(s.map100).some(Boolean) },
  { id: 'allmaps', name: 'World Tour', desc: 'Unlock every map.', icon: '🗺️', check: (s) => MAPS.every((m) => s.maps[m.id]) },
  { id: 'helper', name: 'Little Helper', desc: 'Get a little spout.', icon: '👶', check: (s) => s.helpers >= 1 },
  { id: 'helpers4', name: 'Spout Family', desc: 'Own 4 little spouts.', icon: '👨‍👩‍👧‍👦', check: (s) => s.helpers >= 4 },
  { id: 'abilities', name: 'Power Up', desc: 'Unlock all abilities.', icon: '⚡', check: (s) => ABILITIES.every((a) => s.abilities[a.id] > 0) },
  { id: 'gulp50', name: 'Collector', desc: 'Fill in 50 Town Book pages.', icon: '📖', check: (s) => discovered(s) >= 50 },
  { id: 'gulpAll', name: 'Encyclopedic', desc: 'Fill in every Town Book page.', icon: '📚', check: (s) => discovered(s) >= OBJECT_TYPES.length },
  { id: 'sets3', name: 'Set Builder', desc: 'Complete 3 Town Book sets.', icon: '🧩', check: (s) => completedSets(s).length >= 3 },
  { id: 'prestige1', name: 'Big Bang', desc: 'Make your first Big Bang.', icon: '💥', check: (s) => s.stats.prestiges >= 1 },
  { id: 'prestige3', name: 'Bright Star', desc: 'Make 3 Big Bangs.', icon: '🌠', check: (s) => s.stats.prestiges >= 3, skin: 'void' },
  { id: 'prestige10', name: 'Star Factory', desc: 'Make 10 Big Bangs.', icon: '✨', check: (s) => s.stats.prestiges >= 10 },
  { id: 'tier1', name: 'Bigger Universe', desc: 'Reach Big Bang tier 1.', icon: '🌌', check: (s) => s.tier >= 1, skin: 'nebula' },
  { id: 'tier3', name: 'Cosmic Builder', desc: 'Reach Big Bang tier 3.', icon: '🌠', check: (s) => s.tier >= 3, skin: 'aurora' },
  { id: 'tier5', name: 'Star Builder', desc: 'Reach Big Bang tier 5.', icon: '☀️', check: (s) => s.tier >= 5, skin: 'supernova' },
  { id: 'tier10', name: 'Whole New Universe', desc: 'Reach Big Bang tier 10.', icon: '🌟', check: (s) => s.tier >= 10, skin: 'quasar' },
];

const KNOWN = new Set(ACHIEVEMENTS.map((a) => a.id));

/**
 * Grants any newly met achievements; returns them so the UI can celebrate. Unknown ids (from an
 * edited or imported save) are dropped first, since each entry pays +2% cash.
 */
export function checkAchievements(save: SaveData): AchievementDef[] {
  if (save.achievements.some((id) => !KNOWN.has(id))) save.achievements = save.achievements.filter((id) => KNOWN.has(id));
  const got: AchievementDef[] = [];
  for (const a of ACHIEVEMENTS) {
    if (save.achievements.includes(a.id)) continue;
    if (a.check(save)) {
      save.achievements.push(a.id);
      if (a.skin && !save.skins.includes(a.skin)) save.skins.push(a.skin);
      got.push(a);
    }
  }
  return got;
}
