/**
 * The 20 shifts at Tony's Pizza, four in each area; the last one of each is a race against a rival. The hub's own
 * (the original has one delivery against 90 seconds). `time` is seconds on the clock; a rival's `speed` is metres a second.
 * After changing a number, run `node scripts/pizza-play.mjs`: it drives every shift with pretend pupils.
 *
 * Goals (the second star): left = seconds to spare, coins, bumps = at most this many, jump = metres in one jump,
 * drift = drift boosts, lead = pizzas ahead of the rival at the end.
 */
import { AREAS } from './areas.js';

export const PER_AREA = 4;
const list = [
  // ---- Block City
  { name: 'First Dash', emoji: '🍕', orders: 2, carry: 1, time: 75, goal: ['left', 30], say: 'Welcome to Tony’s Pizza! Grab a hot one and follow the arrows.' },
  { name: 'Sleepover Snacks', emoji: '🧸', orders: 3, carry: 1, time: 75, goal: ['coins', 25], say: 'Three sleepovers, three pizzas. Zoom before the movie starts!' },
  { name: 'Two at a Time', emoji: '📦', orders: 4, carry: 2, time: 75, goal: ['drift', 3], say: 'You can carry two pizzas now. Which house will you go to first?' },
  { name: 'Burger Bot', emoji: '🤖', orders: 4, carry: 2, rival: { speed: 9 }, goal: ['lead', 2], say: 'Beep boop. Burgers beat pizza. Race me if you dare!' },
  // ---- Sunny Beach
  { name: 'Surf Club Lunch', emoji: '🏄', orders: 4, carry: 2, time: 80, goal: ['left', 25], say: 'The surfers are starving! Watch out for slow, splashy puddles.' },
  { name: 'Sandcastle Party', emoji: '🏰', orders: 5, carry: 2, time: 100, goal: ['bumps', 3], say: 'It is the biggest sandcastle party ever. Try not to bump anything!' },
  { name: 'Ramp It Up', emoji: '🛹', orders: 5, carry: 3, time: 90, goal: ['jump', 20], say: 'Hit a ramp as fast as you can. Pizza tastes better with air!' },
  { name: 'Sushi Surfer', emoji: '🍣', orders: 5, carry: 3, rival: { speed: 10.5 }, goal: ['lead', 2], say: 'Cowabunga! My sushi rides the waves. Can your pizza keep up?' },
  // ---- Snowy Peak
  { name: 'Slippery Supper', emoji: '🧊', orders: 4, carry: 2, time: 75, goal: ['bumps', 3], say: 'The roads are icy today. Turn early and slide like a penguin.' },
  { name: 'Snow Day Treat', emoji: '☃️', orders: 5, carry: 2, time: 105, goal: ['coins', 35], say: 'School is shut and everyone wants pizza. Grab the coins on the way!' },
  { name: 'Hot Hot Hot', emoji: '🌶️', orders: 6, carry: 3, time: 95, goal: ['left', 25], say: 'Extra spicy pizzas for very cold people. Do not let them freeze!' },
  { name: 'Spaghetti Yeti', emoji: '🍝', orders: 5, carry: 2, rival: { speed: 10.5 }, goal: ['lead', 2], say: 'Yeti make spaghetti. Yeti slide very fast. You eat snow!' },
  // ---- Dino Valley
  { name: 'Dino Dinner', emoji: '🦕', orders: 5, carry: 2, time: 95, goal: ['coins', 35], say: 'Mind the big fellow on the road. He is friendly, but he is slow!' },
  { name: 'Egg Hunt Picnic', emoji: '🥚', orders: 6, carry: 3, time: 85, goal: ['drift', 6], say: 'Slide round the corners to charge up a drift boost. Three hungry families are waiting!' },
  { name: 'Volcano Special', emoji: '🌋', orders: 6, carry: 2, time: 110, goal: ['jump', 22], say: 'The volcano is only a little bit rumbly. The pizzas are extra toasty!' },
  { name: 'Taco Rex', emoji: '🦖', orders: 6, carry: 3, rival: { speed: 12 }, goal: ['lead', 2], say: 'Rrroar! Tiny arms, giant tacos. You will never catch me!' },
  // ---- Moon Base
  { name: 'Blast-off Brunch', emoji: '🚀', orders: 5, carry: 2, time: 110, goal: ['jump', 45], say: 'Things float a long way on the moon. Hold on to your cheese!' },
  { name: 'Crater Café', emoji: '🌑', orders: 6, carry: 2, time: 100, goal: ['bumps', 3], say: 'Moon people are fussy. No bumps, no squashed pizzas, please.' },
  { name: 'Star Party', emoji: '✨', orders: 7, carry: 3, time: 115, goal: ['left', 30], say: 'Seven parties under the stars. This is your biggest shift yet!' },
  { name: 'Captain Cheese', emoji: '🧀', orders: 7, carry: 3, rival: { speed: 13 }, goal: ['lead', 2], say: 'I am Captain Cheese, the fastest food in space. Prepare to be grated!' },
];

/** Every shift: i, area (0 to 4), boss (a rival race) and the numbers above. */
export const SHIFTS = list.map((s, i) => ({ ...s, i, area: Math.floor(i / PER_AREA), boss: !!s.rival, seed: 101 + i * 17 }));

/** Pizza Rush: how many can you deliver? The clock starts at `time` and every pizza adds seconds, fewer each time. */
export const RUSH = { time: 60, carry: 2, add: (n) => Math.max(8, 17 - n * 0.45) };

export const rushShift = (area) => ({ name: 'Pizza Rush', emoji: '🔥', orders: Infinity, carry: RUSH.carry, time: RUSH.time, area, rush: true, seed: 7 });
export const areaOf = (shift) => AREAS[shift.area];

export const GOAL_TEXT = {
  left: (n) => `Finish with ${n} seconds to spare`,
  coins: (n) => `Grab ${n} coins`,
  bumps: (n) => `Bump into no more than ${n} things`,
  jump: (n) => `Do a ${n} metre jump`,
  drift: (n) => `Do ${n} drift boosts`,
  lead: (n) => `Win by ${n} pizzas or more`,
};

/** After losses a shift gets a little easier each time: more time, or a slower rival. */
export function eased(shift, losses) {
  const n = Math.min(5, losses);
  if (!n) return shift;
  return shift.rival ? { ...shift, rival: { speed: shift.rival.speed * 0.93 ** n } } : { ...shift, time: Math.round(shift.time * (1 + 0.1 * n)) };
}
