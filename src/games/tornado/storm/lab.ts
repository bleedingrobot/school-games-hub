// Games Hub: the Storm Lab: six upgrades bought with coins.
export const UPGRADES = [
  { k: "reach", name: "Long arms", icon: "🧲", what: "Reach things further away." },
  { k: "speed", name: "Fast feet", icon: "💨", what: "Move faster." },
  { k: "start", name: "Head start", icon: "🌱", what: "Start each storm bigger." },
  { k: "surge", name: "Long Surge", icon: "⚡", what: "Your Surge lasts longer." },
  { k: "charge", name: "Quick charge", icon: "🔋", what: "Your Surge fills up faster." },
  { k: "time", name: "More time", icon: "⏱️", what: "Extra seconds in every storm." },
] as const;
export type UpgradeId = (typeof UPGRADES)[number]["k"];
export type Levels = Record<UpgradeId, number>;
export const COST = [100, 200, 350, 550, 800];
export const MAX_LEVEL = COST.length;
export const noUpgrades = (): Levels => ({ reach: 0, speed: 0, start: 0, surge: 0, charge: 0, time: 0 });

/** What the twister gets from its lab. */
export interface Mods { reach: number; speed: number; start: number; surge: number; charge: number; time: number; grow: number }
export const plainMods = (): Mods => ({ reach: 1, speed: 1, start: 0, surge: 0, charge: 1, time: 0, grow: 1 });
export const modsOf = (l: Levels): Mods => ({ reach: 1 + l.reach * 0.06, speed: 1 + l.speed * 0.06, start: l.start * 0.05, surge: l.surge * 0.6, charge: 1 + l.charge * 0.18, time: l.time * 5, grow: 1 });
