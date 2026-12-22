/** What space coins buy (six upgrades of five levels) and what stars and a right answer win (saucers, beams and the duck's hats). No page needed. */
export const MAX_LEVEL = 5;
const steps = (k) => [400, 900, 1700, 2900, 4500].map((c) => Math.round((c * k) / 50) * 50);
export const UPGRADES = [
  { k: 'beam', name: 'WIDER BEAM', emoji: '🔦', fx: 'Catches more at once', cost: steps(1.2) },
  { k: 'lift', name: 'LIFT POWER', emoji: '💪', fx: 'Pulls things up faster', cost: steps(1.1) },
  { k: 'engine', name: 'ENGINE', emoji: '🚀', fx: 'Flies faster', cost: steps(0.9) },
  { k: 'brake', name: 'BRAKES', emoji: '🛑', fx: 'Stops quicker', cost: steps(0.7) },
  { k: 'grip', name: 'STICKY BEAM', emoji: '🍯', fx: 'Heavy things hang on longer', cost: steps(0.7) },
  { k: 'clock', name: 'EXTRA TIME', emoji: '⏱️', fx: '2 more seconds each mission', cost: steps(1) },
];
export const noUpgrades = () => ({ beam: 0, lift: 0, engine: 0, brake: 0, grip: 0, clock: 0 });
export const statsFor = (up) => ({ beam: 4.7 + 0.42 * up.beam, lift: 1 + 0.15 * up.lift, push: 25 * (1 + 0.07 * up.engine), brake: 1.5 + 0.45 * up.brake, grip: 1 + 0.8 * up.grip });
export const extraTime = (up) => up.clock * 2;

/** The first of each is free; the other 14 are won. */
export const SHIPS = [
  { id: 'classic', name: 'Classic', stars: 0 }, { id: 'donut', name: 'Donut', stars: 4 }, { id: 'burger', name: 'Burger', stars: 13 }, { id: 'teapot', name: 'Teapot', stars: 23 }, { id: 'melon', name: 'Melon', stars: 34 }, { id: 'gold', name: 'Golden', stars: 50 },
];
export const BEAMS = [
  { id: 'mint', name: 'Mint', color: 0x7dffcf, stars: 0 }, { id: 'pink', name: 'Bubblegum', color: 0xff8ad8, stars: 2 }, { id: 'sky', name: 'Sky', color: 0x7ac8ff, stars: 10 }, { id: 'lemon', name: 'Lemon', color: 0xffe45a, stars: 19 }, { id: 'violet', name: 'Violet', color: 0xb48aff, stars: 30 }, { id: 'rainbow', name: 'Rainbow', color: 0xffffff, stars: 45 },
];
export const HATS = [
  { id: 'none', name: 'No hat', emoji: '🦆', stars: 0 }, { id: 'party', name: 'Party hat', emoji: '🥳', stars: 7 }, { id: 'cowboy', name: 'Cowboy hat', emoji: '🤠', stars: 16 }, { id: 'wizard', name: 'Wizard hat', emoji: '🧙', stars: 27 }, { id: 'crown', name: 'Crown', emoji: '👑', stars: 40 },
];
export const LOOKS = { ships: SHIPS, beams: BEAMS, hats: HATS };

/** Space coins for a go: a share of the score, less for a mission done before or a Sky Rush. */
export const coinsFor = (score, how, pass) => Math.round(((120 + Math.min(score, 60000) / 30) * (how === 'again' ? 0.7 : how === 'rush' ? 0.4 : pass ? 1 : 0.6)) / 5) * 5;
