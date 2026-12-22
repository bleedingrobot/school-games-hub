/**
 * The dock: what shells buy (five upgrades of five levels), the boats and outfits won with cup stars and a right answer, and what it all does
 * to a boat. The boats are Wave Riders' own nine; the original's went from 14 to 110 km/h, so here they are close enough to race each
 * other, and each has its own feel. No page needed.
 */
import { HULLS } from './game/BoatPhysics.js';
import { SUB_HULL } from './game/Submarine.js';

export const MAX_LEVEL = 5;
const steps = (k) => [80, 170, 300, 460, 650].map((c) => Math.round(c * k / 5) * 5);
export const UPGRADES = [
  { k: 'engine', name: 'ENGINE', emoji: '⚙️', fx: 'Faster, and quicker to get going', cost: steps(1.2) },
  { k: 'helm', name: 'STEERING', emoji: '🧭', fx: 'Tighter turns and less sliding', cost: steps(1) },
  { k: 'tank', name: 'BOOST TANK', emoji: '🚀', fx: 'Your boost lasts longer', cost: steps(1) },
  { k: 'hull', name: 'HULL', emoji: '🛟', fx: 'Barrels, bumps and splashes slow you less', cost: steps(0.7) },
  { k: 'magnet', name: 'SHELL MAGNET', emoji: '🧲', fx: 'Pulls in shells from further away', cost: steps(0.7) },
];
export const noUpgrades = () => ({ engine: 0, helm: 0, tank: 0, hull: 0, magnet: 0 });
const even = (n) => Object.fromEntries(Object.keys(noUpgrades()).map((k) => [k, n]));

/** top: m/s. accel: m/s each second. turn: radians a second. grip: how fast sideways sliding stops. tough: how little knocks slow it. */
const FEEL = {
  speedboat: { top: 27, accel: 11, turn: 0.98, grip: 3.2, tough: 0.3 },
  rowboat: { top: 26.6, accel: 14, turn: 1.25, grip: 3.4, tough: 0.1 },
  jetski: { top: 27.4, accel: 13, turn: 1.3, grip: 3.2, tough: 0.1 },
  fishing: { top: 27.4, accel: 11, turn: 1.0, grip: 3.8, tough: 0.55 },
  sailboat: { top: 28.2, accel: 9.5, turn: 1.0, grip: 4.2, tough: 0.35 },
  pontoon: { top: 28, accel: 12, turn: 1.02, grip: 3.6, tough: 0.6 },
  airboat: { top: 29.2, accel: 12.5, turn: 1.25, grip: 2.0, tough: 0.2 },
  tug: { top: 28.6, accel: 10, turn: 1.0, grip: 4.2, tough: 0.9 },
  towboat: { top: 29.6, accel: 11.5, turn: 1.04, grip: 3.4, tough: 0.5 },
};
/** The submarine everyone drives on the Deep Run. */
const SUB = { top: 16.5, accel: 8, turn: 0.95, grip: 1.2, tough: 0.4 };

/** Boats after the first are won with stars and a right answer. */
export const BOATS = [
  { id: 'speedboat', name: 'Speedboat', emoji: '🚤', stars: 0, colors: 6, desc: 'Good at everything' },
  { id: 'rowboat', name: 'Rocket Rowboat', emoji: '🚣', stars: 3, colors: 4, desc: 'Row, row, row, WHOOSH!' },
  { id: 'jetski', name: 'Jet Ski', emoji: '🏄', stars: 7, colors: 4, desc: 'Turns on a wave' },
  { id: 'fishing', name: 'Fishing Boat', emoji: '🎣', stars: 13, colors: 4, desc: 'Steady as a rock' },
  { id: 'sailboat', name: 'Sailboat', emoji: '⛵', stars: 19, colors: 2, desc: 'Holds on in every corner' },
  { id: 'pontoon', name: 'Party Pontoon', emoji: '🎉', stars: 26, colors: 4, desc: 'Hard to knock about' },
  { id: 'airboat', name: 'Airboat', emoji: '🌀', stars: 33, colors: 4, desc: 'Super fast, super slidey' },
  { id: 'tug', name: 'Turbo Tug', emoji: '🚢', stars: 41, colors: 3, desc: 'Barrels just bounce off' },
  { id: 'towboat', name: 'Thunder Boat', emoji: '⛴️', stars: 49, colors: 2, desc: 'The fastest boat of all' },
];
export const boatById = (id) => BOATS.find((b) => b.id === id) ?? BOATS[0];
/** What the crew wear: a life vest and a helmet. Three to start with, nine to win. */
export const OUTFITS = [
  { id: 'classic', name: 'Lifeguard', vest: 0xff7a3d, helmet: 0xd84c48, stars: 0 }, { id: 'ocean', name: 'Ocean', vest: 0x2f7de0, helmet: 0xa9d9fb, stars: 0 }, { id: 'lime', name: 'Lime', vest: 0x7ddc3a, helmet: 0xffffff, stars: 0 },
  { id: 'candy', name: 'Candy', vest: 0xff6ab8, helmet: 0xffc8e4, stars: 1 }, { id: 'bee', name: 'Bumblebee', vest: 0xffc81e, helmet: 0x26262c, stars: 5 }, { id: 'kowhai', name: 'Kōwhai', vest: 0xf5b700, helmet: 0x2e8a3a, stars: 10 },
  { id: 'grape', name: 'Grape', vest: 0x8a4ce8, helmet: 0x5a2a9a, stars: 16 }, { id: 'pounamu', name: 'Pounamu', vest: 0x0a8a5a, helmet: 0x0f5c40, stars: 22 }, { id: 'pirate', name: 'Pirate', vest: 0x2a2a30, helmet: 0xc0202a, stars: 29 },
  { id: 'coral', name: 'Coral Reef', vest: 0xff5f5a, helmet: 0x1cc8c0, stars: 37 }, { id: 'snow', name: 'Snowstorm', vest: 0xf4f8ff, helmet: 0x7ecbff, stars: 45 }, { id: 'gold', name: 'Champion Gold', vest: 0xffb81a, helmet: 0xffd84a, stars: 53 },
];
export const outfitById = (id) => OUTFITS.find((o) => o.id === id) ?? OUTFITS[0];

/** A rival's upgrades in race i of 20: none to start, about four levels of each by the end. */
export const rivalUpgrades = (i) => { const n = i * 0.21; return { engine: Math.floor(n), helm: Math.floor(n * 0.9), tank: Math.floor(n * 0.8), hull: Math.floor(n * 0.6), magnet: 0 }; };

export function statsFor(boat, up, sub = false) {
  const f = sub ? SUB : FEEL[boat];
  return {
    top: f.top * (1 + 0.026 * up.engine), accel: f.accel * (1 + 0.07 * up.engine), turn: f.turn * (1 + 0.035 * up.helm), grip: f.grip * (1 + 0.07 * up.helm),
    tank: 2.6 + 0.55 * up.tank, tough: Math.min(0.95, f.tough + 0.1 * up.hull), reach: 4.2 + 1.5 * up.magnet,
  };
}
/** The time trial's boat: the same for everyone, so the best laps on the board are fair. */
export const TRIAL_BOAT = 'speedboat';
export const trialStats = (sub) => statsFor(TRIAL_BOAT, even(1), sub);

/** The hull the boat's own physics needs, made to go and turn as `stats` says. */
export function hullFor(boat, stats, sub = false) {
  if (sub) return { ...SUB_HULL, maxSpeed: stats.top, surfaceSpeed: stats.top * 0.85, thrust: SUB_HULL.mass * stats.accel * 1.4, maxYaw: stats.turn, maxPitch: 0.5, boostPower: 0.32 };
  const h = HULLS[boat], area = h.length * h.width;
  return { ...h, sail: false, maxSpeed: stats.top, thrust: h.mass * stats.accel, dragLong: 0.4 * stats.accel * h.mass / (40 * area * stats.top ** 2), helm: stats.turn, maxYaw: stats.turn * 1.15, grip: stats.grip, planing: Math.max(0.5, h.planing), boostPower: 0.36 };
}

/** Shells for a place: a cup race pays more in later cups; racing one again pays 60%, a Quick race 45%. */
export function prizeFor(place, cup, how) {
  return Math.round([50, 35, 25, 12][place - 1] * (1 + 0.25 * cup) * (how === 'again' ? 0.6 : how === 'quick' ? 0.45 : 1));
}
