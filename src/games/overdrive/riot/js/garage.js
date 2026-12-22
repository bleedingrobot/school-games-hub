/**
 * The garage: what prize money buys (six upgrades of five levels), the cars and paints won with league stars and a right answer, and what it all
 * does to a car. From Overdrive Riot by 0xInsiderhq (MIT), with more levels, cars and paints. No page needed.
 */
import { MODELS } from './drive.js';

export const MAX_LEVEL = 5;
const steps = (k) => [1800, 4000, 7500, 13000, 20000].map((c) => Math.round(c * k / 100) * 100);
export const UPGRADES = [
  { k: 'engine', name: 'ENGINE', emoji: '⚙️', fx: Array(5).fill('Faster, and quicker off the line'), cost: steps(1.2) },
  { k: 'tires', name: 'TYRES', emoji: '🛞', fx: Array(5).fill('More grip in the corners'), cost: steps(1) },
  { k: 'armor', name: 'ARMOUR', emoji: '🛡️', fx: Array(5).fill('Takes more bumps'), cost: steps(0.8) },
  { k: 'weapon', name: 'BLASTER', emoji: '🚀', fx: ['Two bolts at once', 'Homing rockets', 'Two rockets at once', '+2 shots a lap', '+2 shots a lap'], cost: steps(1.1) },
  { k: 'nitro', name: 'NITRO', emoji: '🔥', fx: ['+1 nitro a lap', 'Longer nitro', '+1 nitro a lap', 'Longer nitro', '+1 nitro a lap'], cost: steps(0.8) },
  { k: 'mines', name: 'MINES', emoji: '💣', fx: ['+1 mine a lap', 'Bigger bang', '+1 mine a lap', 'Bigger bang', '+2 mines a lap'], cost: steps(0.6) },
];
export const noUpgrades = () => ({ engine: 0, tires: 0, armor: 0, weapon: 0, nitro: 0, mines: 0 });
const even = (n) => Object.fromEntries(Object.keys(noUpgrades()).map((k) => [k, n]));

/** A rival's upgrades in race i of 20: none to start, about four levels of each by the end. */
export const rivalUpgrades = (i) => { const n = i * 0.21; return { engine: Math.floor(n), tires: Math.floor(n * 0.9), armor: Math.floor(n), weapon: Math.min(3, Math.floor(n * 0.8)), nitro: Math.floor(n * 0.8), mines: Math.floor(n * 0.6) }; };

export function statsFor(model, up) {
  const b = MODELS[model], w = up.weapon;
  return {
    top: b.top * (1 + 0.035 * up.engine), accel: b.accel * (1 + 0.08 * up.engine), grip: b.grip * (1 + 0.07 * up.tires), turn: b.turn * (1 + 0.03 * up.tires),
    hp: Math.round(b.hp + 22 * up.armor), weapon: Math.min(3, w), fire: (w >= 2 ? 4 : 8) + (w >= 3 ? 1 : 0) + Math.max(0, w - 3) * 2,
    mine: 3 + [0, 1, 1, 2, 2, 4][up.mines], mineDmg: 34 + 14 * Math.floor(up.mines / 2),
    nitro: 2 + Math.ceil(up.nitro / 2) + (model === 'rocket' ? 1 : 0), nitroTime: 1.3 + 0.35 * Math.floor(up.nitro / 2),
  };
}
/** The time trial's car: the same for everyone, so the best laps on the board are fair. */
export const TRIAL_CAR = { model: 'buggy', stats: { ...statsFor('buggy', even(1)), fire: 0, mine: 0 } };

export function bossStats(stats, boss) {
  const s = { ...stats, hp: Math.round(stats.hp * 1.35) };
  if (boss === 'mines' || boss === 'all') s.mine += 3;
  if (boss === 'rockets' || boss === 'all') { s.weapon = Math.max(2, s.weapon); s.fire = Math.max(5, s.fire); }
  if (boss === 'nitro' || boss === 'all') s.nitro += 3;
  return s;
}

/** Cars after the first are won with stars and a right answer. */
export const CARS = [
  { id: 'buggy', stars: 0 }, { id: 'truck', stars: 3 }, { id: 'wedge', stars: 8 }, { id: 'monster', stars: 17 }, { id: 'hover', stars: 29 }, { id: 'rocket', stars: 44 },
].map((c) => ({ ...c, name: MODELS[c.id].name, desc: MODELS[c.id].desc }));
/** Three paints to start with, nine to win. */
export const PAINTS = [
  { id: 'sky', name: 'Sky Blue', color: 0x1ec8ff, stars: 0 }, { id: 'lime', name: 'Lime', color: 0x7dff3a, stars: 0 }, { id: 'orange', name: 'Orange', color: 0xff7a1a, stars: 0 },
  { id: 'pink', name: 'Hot Pink', color: 0xff2bd6, stars: 1 }, { id: 'white', name: 'Snow', color: 0xf2f2f2, stars: 5 }, { id: 'kowhai', name: 'Kōwhai', color: 0xffc400, stars: 11 },
  { id: 'greenstone', name: 'Pounamu', color: 0x0a8a5a, stars: 14 }, { id: 'midnight', name: 'Midnight', color: 0x2a2f7a, stars: 21 }, { id: 'chrome', name: 'Chrome', color: 0xdfe6ee, finish: 'metal', stars: 25 },
  { id: 'neon', name: 'Neon Glow', color: 0x18e8d0, finish: 'glow', stars: 34 }, { id: 'lava', name: 'Lava Glow', color: 0xff4a10, finish: 'glow', stars: 39 }, { id: 'gold', name: 'Champion Gold', color: 0xffb81a, finish: 'metal', stars: 52 },
];
export const paintById = (id) => PAINTS.find((p) => p.id === id) ?? PAINTS[0];

/** Prize money: a league race pays more in later cups; racing one again pays 60%, a Quick race 45%. */
export const KO_CASH = 250;
export const COIN_CASH = 100;
export function prizeFor(place, cup, how) {
  return Math.round([3000, 2000, 1300, 700][place - 1] * (1 + 0.25 * cup) * (how === 'again' ? 0.6 : how === 'quick' ? 0.45 : 1) / 50) * 50;
}
