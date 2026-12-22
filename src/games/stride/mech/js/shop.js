/** What cogs buy (six mech parts of five levels) and what stars and a right answer win (paints, visors and hats). No page needed. */
export const MAX_LEVEL = 5;
const steps = (k) => [300, 650, 1200, 2000, 3100].map((c) => Math.round((c * k) / 50) * 50);
export const UPGRADES = [
  { k: 'armor', name: 'ARMOUR', emoji: '🛡️', fx: 'Take more hits', cost: steps(1.1) },
  { k: 'laser', name: 'LASER', emoji: '🔆', fx: 'Zap robots faster', cost: steps(1.2) },
  { k: 'cool', name: 'COOLING', emoji: '❄️', fx: 'Fire longer before it gets hot', cost: steps(0.8) },
  { k: 'rockets', name: 'ROCKETS', emoji: '🚀', fx: 'Carry more, and they hit harder', cost: steps(1) },
  { k: 'legs', name: 'LEGS', emoji: '🦿', fx: 'Stride faster', cost: steps(0.8) },
  { k: 'lock', name: 'LOCK-ON', emoji: '🎯', fx: 'Lock on quicker, from further', cost: steps(0.7) },
];
export const noUpgrades = () => ({ armor: 0, laser: 0, cool: 0, rockets: 0, legs: 0, lock: 0 });
export const statsFor = (up) => ({
  armor: 200 + 30 * up.armor, laser: 12 * (1 + 0.13 * up.laser), cool: 13 + 2 * up.cool, rockets: 24 + 6 * up.rockets, rocketHit: 14 * (1 + 0.12 * up.rockets),
  speed: 17 * (1 + 0.06 * up.legs), lock: 0.75 - 0.1 * up.lock, reach: 190 + 22 * up.lock,
});

/** The first of each is free; the other 14 are won. */
export const PAINTS = [
  { id: 'blue', name: 'Hero Blue', c: ['#2f7fd6', '#1c3f78', '#ffd23f'], stars: 0 }, { id: 'lime', name: 'Lizard', c: ['#5cc24a', '#1f5a34', '#fff08a'], stars: 3 }, { id: 'tiger', name: 'Tiger', c: ['#ff8a1f', '#3a2a24', '#fff2d8'], stars: 11 },
  { id: 'berry', name: 'Berry', c: ['#c04ae0', '#4c2280', '#7dffea'], stars: 21 }, { id: 'arctic', name: 'Arctic', c: ['#eef6ff', '#6a8ab8', '#ff5a7a'], stars: 33 }, { id: 'gold', name: 'Golden', c: ['#ffc928', '#a8650a', '#ffffff'], stars: 52 },
];
export const LASERS = [
  { id: 'mint', name: 'Mint', color: 0x5dffb0, stars: 0 }, { id: 'pink', name: 'Hot pink', color: 0xff6ad0, stars: 1 }, { id: 'sky', name: 'Ice', color: 0x6ad0ff, stars: 8 }, { id: 'lemon', name: 'Lemon', color: 0xffe83a, stars: 18 }, { id: 'violet', name: 'Violet', color: 0xb07aff, stars: 29 }, { id: 'rainbow', name: 'Rainbow', color: 0xffffff, stars: 46 },
];
export const HATS = [
  { id: 'none', name: 'No hat', emoji: '🤖', stars: 0 }, { id: 'party', name: 'Party hat', emoji: '🥳', stars: 5 }, { id: 'viking', name: 'Viking', emoji: '🐂', stars: 15 }, { id: 'propeller', name: 'Propeller', emoji: '🚁', stars: 25 }, { id: 'crown', name: 'Crown', emoji: '👑', stars: 40 },
];
export const LOOKS = { paints: PAINTS, lasers: LASERS, hats: HATS };

/** Cogs at the end of a mission, on top of what the robots dropped. Less for one done before. */
export const bonusFor = (how, pass, n = 0) => Math.round((!pass ? 40 : how === 'again' ? 90 : 170 + 9 * n) / 5) * 5;
