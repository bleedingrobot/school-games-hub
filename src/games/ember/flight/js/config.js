/**
 * Ember Rescue: every tuning number, the 5 lands, the 20 missions, the helicopters and the upgrades (docs/EMBER-PLAN.md).
 * Grown from Ember Rescue by Fitri Wulandari (MIT). No drawing here: the playthrough (scripts/ember-play.mjs) reads it too.
 *
 * Measures: x is -1 to 1 across the valley, alt is feet above the river, z is metres flown, speed is metres a second.
 */
export const TUNE = {
  cruise: 60,
  turbo: 96,
  bank: 0.92,
  climb: 330,
  low: 45,
  high: 860,
  fuelCruise: 1.0,
  fuelTurbo: 2.3,
  fuelHover: 0.7,
  drum: 34,
  hearts: 3,
  comboMax: 5,
  /** Winching: how far across and how high you may be. */
  ring: 0.2,
  winchLow: 150,
  winchHigh: 330,
  winchTime: 1.7,
  /** The helicopter slows by itself for a target when it is this near across, and no higher than this. */
  assist: 0.34,
  assistHigh: 470,
  /** Water. */
  scoopHigh: 190,
  scoopWide: 0.23,
  scoopTime: 0.6,
  splash: 0.17,
  splashZ: 26,
  /** Landing. */
  padWide: 0.16,
  /** Gold button: Hero Time. */
  heroTime: 15,
};

/** How far a target is ahead when it comes into view, before the mission's own `gap`. */
export const FIRST_GAP = 330;

export const LANDS = [
  { id: 'canyon', name: 'Red Canyon', emoji: '🏜️' },
  { id: 'pines', name: 'Pine Valley', emoji: '🌲' },
  { id: 'snow', name: 'Snowy Peaks', emoji: '🏔️' },
  { id: 'sea', name: 'Stormy Sea', emoji: '🌊' },
  { id: 'volcano', name: 'Ember Mountain', emoji: '🌋' },
];

/**
 * jobs: done one after the other.
 *   winch {n, who}   hover over the ring and winch them up. `sway`: the target drifts from side to side.
 *   fire {n, hp}     scoop water from the river, drop it on the fire. `sway`: a burning boat.
 *   drop {n}         drop a crate on the target.
 *   rings {n}        fly through n rings.
 *   land             touch down on the pad. `sway`: the pad is on a ship.
 *   blaze {hp, crater} one giant fire that needs hp drops; the crater of the volcano for the last mission.
 * perils: what is in the way, picked at random. rate: how many. wind: how hard it pushes. chase: an avalanche behind you.
 * goal: the third star: coins, time (seconds), combo, or bull (crates or water right in the middle).
 */
export const MISSIONS = [
  { land: 0, name: 'Rescue Ridge', brief: 'Three hikers are stuck on the rocks. Winch them up!', jobs: [{ kind: 'winch', n: 3, who: ['hiker'] }], perils: ['spire'], rate: 0.6, wind: 0, gap: 440, goal: { coins: 12 } },
  { land: 0, name: 'Ember Drop', brief: 'Scoop water from the river. Drop it on 4 fires.', jobs: [{ kind: 'fire', n: 4 }], perils: ['spire', 'birds'], rate: 0.6, wind: 0.05, gap: 480, goal: { coins: 20 } },
  { land: 0, name: 'Sheep on a Shelf', brief: 'Three sheep and three hikers went up. None of them can get down.', jobs: [{ kind: 'winch', n: 6, who: ['sheep', 'hiker'] }], perils: ['spire', 'arch', 'birds'], rate: 0.8, wind: 0.1, gap: 420, goal: { time: 66 } },
  { land: 0, name: 'Night Landing', brief: 'Find everyone in the dark, put out 2 fires, then land on the green lights.', night: true, jobs: [{ kind: 'winch', n: 4, who: ['hiker', 'dog'] }, { kind: 'fire', n: 2 }, { kind: 'land' }], perils: ['spire', 'birds', 'wire'], rate: 0.9, wind: 0.14, gap: 430, big: true, goal: { combo: 5 } },

  { land: 1, name: 'Hoop School', brief: 'Fly through 15 hoops, as fast as you can!', jobs: [{ kind: 'rings', n: 15 }], perils: ['spire', 'birds'], rate: 0.7, wind: 0.08, gap: 190, goal: { time: 46 } },
  { land: 1, name: 'Smoke in the Pines', brief: 'The forest is on fire in 7 places. Mind the smoke.', jobs: [{ kind: 'fire', n: 7 }], perils: ['smoke', 'spire', 'birds'], rate: 0.9, wind: 0.16, gap: 440, goal: { bull: 3 } },
  { land: 1, name: 'Lunch Drop', brief: 'Eight huts, no lunch. Drop a crate on each target.', jobs: [{ kind: 'drop', n: 8 }], perils: ['wire', 'birds', 'spire'], rate: 0.9, wind: 0.16, gap: 390, goal: { bull: 3 } },
  { land: 1, name: 'The Big Blaze', brief: 'One huge fire. It takes 8 buckets to put it out!', jobs: [{ kind: 'winch', n: 2, who: ['dog', 'hiker'] }, { kind: 'blaze', hp: 8 }], perils: ['smoke', 'spire', 'birds'], rate: 0.9, wind: 0.18, gap: 420, big: true, goal: { time: 70 } },

  { land: 2, name: 'Lost Skiers', brief: 'Seven skiers in the snow, and the wind is strong.', jobs: [{ kind: 'winch', n: 7, who: ['skier'] }], perils: ['spire', 'arch', 'birds'], rate: 0.95, wind: 0.24, gap: 410, goal: { coins: 24 } },
  { land: 2, name: 'Hot Soup', brief: 'Soup for 7 cold huts, then warm yourself up on the pad.', jobs: [{ kind: 'drop', n: 7 }, { kind: 'land' }], perils: ['wire', 'spire', 'gust'], rate: 1, wind: 0.24, gap: 390, goal: { bull: 3 } },
  { land: 2, name: 'Goats, Obviously', brief: 'Goats love a cliff. Until they don’t. Winch up 8.', jobs: [{ kind: 'winch', n: 8, who: ['goat'] }], perils: ['spire', 'arch', 'gust', 'wire'], rate: 1, wind: 0.26, gap: 400, goal: { time: 95 } },
  { land: 2, name: 'Avalanche!', brief: 'Snow is roaring down behind you. Every hoop gives you a push!', jobs: [{ kind: 'rings', n: 20 }, { kind: 'land' }], perils: ['spire', 'arch'], rate: 0.95, wind: 0.12, gap: 185, chase: true, big: true, goal: { coins: 20 } },

  { land: 3, name: 'Rafts Away', brief: 'Seven sailors on rafts. The rafts won’t sit still.', jobs: [{ kind: 'winch', n: 7, who: ['sailor'], sway: 0.16 }], perils: ['spire', 'birds', 'gust'], rate: 1, wind: 0.26, gap: 410, goal: { coins: 14 } },
  { land: 3, name: 'Boats on Fire', brief: 'Six boats are burning. At least there is lots of water!', jobs: [{ kind: 'fire', n: 6, sway: 0.14 }, { kind: 'winch', n: 2, who: ['cat'], sway: 0.14 }], perils: ['smoke', 'bolt', 'birds'], rate: 1, wind: 0.26, gap: 420, goal: { bull: 3 } },
  { land: 3, name: 'Lighthouse Lunch', brief: 'Drop 9 crates in a thunderstorm. Dodge the lightning.', night: true, jobs: [{ kind: 'drop', n: 9 }], perils: ['bolt', 'bolt', 'spire', 'gust'], rate: 1.05, wind: 0.3, gap: 400, goal: { time: 80 } },
  { land: 3, name: 'The Sinking Ferry', brief: 'Get 12 people off the ferry, then land on the ship.', night: true, jobs: [{ kind: 'winch', n: 12, who: ['sailor', 'dog', 'hiker'], sway: 0.12, crowd: 3 }, { kind: 'land', sway: 0.12 }], perils: ['bolt', 'spire', 'birds'], rate: 1.05, wind: 0.3, gap: 440, big: true, goal: { time: 95 } },

  { land: 4, name: 'Ash Cloud', brief: 'The mountain woke up grumpy. Fetch 8 scientists.', night: true, jobs: [{ kind: 'winch', n: 8, who: ['scientist'] }], perils: ['bomb', 'smoke', 'spire'], rate: 1.1, wind: 0.26, gap: 410, goal: { coins: 24 } },
  { land: 4, name: 'Lava Fires', brief: 'Put out 9 lava fires before they reach the village.', night: true, jobs: [{ kind: 'fire', n: 9 }], perils: ['bomb', 'spire', 'arch'], rate: 1.1, wind: 0.28, gap: 420, goal: { bull: 4 } },
  { land: 4, name: 'Everything at Once', brief: 'Goats, crates and fires. It is one of those days.', night: true, jobs: [{ kind: 'winch', n: 4, who: ['goat', 'sheep'] }, { kind: 'drop', n: 4 }, { kind: 'fire', n: 4 }, { kind: 'land' }], perils: ['bomb', 'spire', 'wire', 'gust'], rate: 1.15, wind: 0.3, gap: 400, goal: { coins: 45 } },
  { land: 4, name: 'Cool the Volcano', brief: 'Drop 10 buckets down the crater. Then fly home for tea.', night: true, jobs: [{ kind: 'winch', n: 3, who: ['scientist', 'cat'] }, { kind: 'blaze', hp: 10, crater: true }, { kind: 'land' }], perils: ['bomb', 'smoke', 'spire'], rate: 1.15, wind: 0.28, gap: 380, big: true, goal: { time: 130 } },
];

/** The Long Shift opens after this mission. */
export const SHIFT_AFTER = 3;

/** Helicopters. The first is free; the others open after a mission and need a right answer. */
export const HELIS = [
  { id: 'ruby', name: 'Ruby', perk: 'A brave all-rounder', after: 0, body: 0xe8402c, stripe: 0xffd23e, tail: 0xffd23e },
  { id: 'bumble', name: 'Bumble', perk: 'Turns faster', after: 2, body: 0xffc21f, stripe: 0x2b2430, tail: 0x2b2430, bank: 1.22 },
  { id: 'kereru', name: 'Kererū', perk: 'Fuel lasts longer', after: 4, body: 0x1f9a78, stripe: 0xffffff, tail: 0x7a4fc0, fuel: 0.7 },
  { id: 'frosty', name: 'Frosty', perk: 'Wind can’t push it', after: 8, body: 0xe9f6ff, stripe: 0x3da5e8, tail: 0x3da5e8, wind: 0.25 },
  { id: 'shark', name: 'Big Shark', perk: 'One more heart', after: 12, body: 0x5f7f99, stripe: 0xffffff, tail: 0x44607a, hearts: 1 },
  { id: 'dragon', name: 'Dragon', perk: 'Carries 2 more buckets', after: 16, body: 0x7b3fd1, stripe: 0xffb52e, tail: 0xff6a2e, bucket: 2 },
];

/** Things coins buy. They stay for good. */
export const UPGRADES = [
  { id: 'engine', name: 'Engine', emoji: '⚙️', what: 'A faster turbo', costs: [40, 90, 160, 260, 400] },
  { id: 'tank', name: 'Fuel tank', emoji: '⛽', what: 'Fuel lasts longer', costs: [40, 90, 160, 260, 400] },
  { id: 'winch', name: 'Winch', emoji: '🪝', what: 'Winches people up faster', costs: [50, 110, 190, 300, 450] },
  { id: 'bucket', name: 'Bucket', emoji: '🪣', what: 'A bigger splash. Levels 3 and 5 carry one more.', costs: [50, 110, 190, 300, 450] },
  { id: 'magnet', name: 'Coin magnet', emoji: '🧲', what: 'Pulls coins in from further away', costs: [30, 70, 130, 220, 350] },
  { id: 'armour', name: 'Tough shell', emoji: '🛡️', what: 'One more heart', costs: [150, 450] },
];

/** What a helicopter and its upgrades come to. */
export function fit(heliId, up = {}) {
  const h = HELIS.find((x) => x.id === heliId) || HELIS[0];
  const lv = (id) => up[id] || 0;
  return {
    id: h.id,
    bank: h.bank || 1,
    turbo: 1 + lv('engine') * 0.07,
    fuel: (h.fuel || 1) * (1 - lv('tank') * 0.08),
    wind: h.wind || 1,
    hearts: TUNE.hearts + (h.hearts || 0) + lv('armour'),
    winch: 1 - lv('winch') * 0.09,
    splash: 1 + lv('bucket') * 0.07,
    bucket: 1 + (h.bucket || 0) + (lv('bucket') >= 3 ? 1 : 0) + (lv('bucket') >= 5 ? 1 : 0),
    magnet: 0.15 + lv('magnet') * 0.05,
  };
}

/** The third star, in words. */
export function goalText(goal) {
  if (goal.coins) return `Catch ${goal.coins} coins`;
  if (goal.time) return `Finish in ${goal.time} seconds`;
  if (goal.combo) return `Reach combo ×${goal.combo}`;
  return `${goal.bull} bullseyes, right in the middle`;
}

export function goalMet(goal, f) {
  if (goal.coins) return f.coins >= goal.coins;
  if (goal.time) return f.time <= goal.time;
  if (goal.combo) return f.topCombo >= goal.combo;
  return f.bulls >= goal.bull;
}
