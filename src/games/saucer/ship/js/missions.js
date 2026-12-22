/** The Mothership's 20 missions: four in each place, the last one against a rival captain. Tuned with scripts/saucer-play.mjs. No page needed. */
import { KINDS } from './things.js';

export const RIVALS = {
  honk: { name: 'Baron Honk', trick: 'slow', skill: 0.45, stats: { beam: 4.2, lift: 0.85, push: 17, brake: 2, grip: 1 }, say: 'Honk! That farm is mine. Hands off my cows, little duck!' },
  bandit: { name: 'Bandit', trick: 'sneak', skill: 0.55, stats: { beam: 4.4, lift: 0.95, push: 20, brake: 2, grip: 1.5 }, say: 'Finders keepers! I will be right behind you.' },
  claws: { name: 'Captain Claws', trick: 'bump', skill: 0.6, stats: { beam: 4.6, lift: 1, push: 22, brake: 2, grip: 2 }, say: 'Snip, snap! Get in my way and I will bump you out of it.' },
  flipper: { name: 'Professor Flipper', trick: 'wide', skill: 0.62, stats: { beam: 6, lift: 1.1, push: 21, brake: 2, grip: 2 }, say: 'Behold my extra large beam! It is simply science.' },
  zog: { name: 'Emperor Zog', trick: 'all', skill: 0.8, stats: { beam: 5.6, lift: 1.25, push: 25, brake: 2.4, grip: 3 }, say: 'I am Emperor Zog. The moon, the cheese and the cows are all mine!' },
};
export const TRICKS = { slow: 'A bit slow', sneak: 'Steals what you are after', bump: 'Bumps you', wide: 'A huge beam', all: 'Good at everything' };

const score = (name, target, star, o = {}) => ({ name, type: 'score', target, star, ...o });
const list = (name, want, seconds, quick, o = {}) => ({ name, type: 'list', list: want, seconds, quick, ...o });
const rival = (name, key, by, o = {}) => ({ name, type: 'rival', rival: key, by, ...o });
/** What the Mothership says before each mission (a rival speaks for themselves). */
const ORDERS = [
  'Welcome aboard, Captain Quack! Snatch anything you like for the Space Zoo. Stop still, and your beam switches on by itself.',
  'The Space Zoo wants pumpkin soup. Snatch everything on my list!',
  'The cows want a trip to space. Big things take longer, so hover until they are in.',
  null,
  'Welcome to Quacksville! It is full of gnomes, cats and ice cream trucks. Fill the hold!',
  'The zoo cats are lonely. Bring them some friends. Stay out of the bright light, because it jams your beam!',
  'I am hungry! Snatch what you can while the town is asleep. Watch out for the lights.',
  null,
  'Welcome to Splash Bay! Bring me crabs, castles and maybe a lighthouse.',
  'I am building a beach in space. Get everything on my list!',
  'The sun is going down. Swipe all you can, and mind the lights.',
  null,
  'Welcome to Mount Brrr! Wrap up warm, and snatch some snowmen.',
  'Snow is hard to find in space. Bring me everything on my list!',
  'The lights are out looking for you. Be quick, be sneaky!',
  null,
  'Welcome to Moon Base! They have robots, rockets and moon cows. I want them all.',
  'The moon really is made of cheese. Bring me the things on my list!',
  'One small beam for a duck, one giant leap for the Space Zoo. Go!',
  null,
];
/** sky: 'day', 'dusk' or 'night'. torches: lights that jam the beam. */
export const MISSIONS = [
  score('First Snatch', 4000, 12000), list('Pumpkin Soup', { pumpkin: 26, chicken: 8, cow: 3 }, 75, 20), score('Moo-ving Day', 8000, 18000, { sky: 'dusk' }), rival('Baron Honk', 'honk', 6000),
  score('Hello, Quacksville', 10000, 23000), list('Cat Nap', { cat: 10, duck: 6, trampoline: 3 }, 80, 20, { torches: 1 }), score('Late Night Snack', 11000, 26000, { sky: 'night', torches: 2 }), rival('Bandit', 'bandit', 7000, { sky: 'dusk' }),
  score('Beach Day', 14000, 32000), list('Bucket List', { sandcastle: 7, crab: 11, surfboard: 5, seal: 3 }, 85, 20), score('Sunset Swipe', 15000, 35000, { sky: 'dusk', torches: 2 }), rival('Captain Claws', 'claws', 8000),
  score('Brrr-illiant', 17000, 38000), list('Snow Business', { penguin: 14, snowman: 7, sled: 4, igloo: 1 }, 85, 20, { sky: 'dusk', torches: 1 }), score('Lights on the Snow', 18000, 40000, { sky: 'night', torches: 3 }), rival('Professor Flipper', 'flipper', 8000, { sky: 'night' }),
  score('Moonwalk', 20000, 43000), list('Take Me to Your Cheese', { cheese: 18, alien: 8, mooncow: 5, capsule: 2 }, 90, 20, { torches: 2 }), score('One Giant Leap', 22000, 46000, { torches: 3 }), rival('Emperor Zog', 'zog', 10000, { torches: 1 }),
].map((m, i) => ({ seconds: 60, sky: 'day', torches: 0, ...m, i, place: Math.floor(i / 4), boss: m.rival ?? null, say: ORDERS[i] ?? RIVALS[m.rival].say, seed: i + 1 }));

/** Each time a mission is missed it gets a little easier next time. */
export const easeFor = (losses) => Math.max(0.55, 1 - 0.08 * losses);
export function goalOf(m, losses = 0) {
  const k = easeFor(losses), tidy = (n) => Math.round((n * k) / 100) * 100;
  if (m.type === 'score') return { type: 'score', target: tidy(m.target), star: m.star };
  if (m.type === 'list') return { type: 'list', list: Object.fromEntries(Object.entries(m.list).map(([kind, n]) => [kind, Math.max(1, Math.round(n * k))])), quick: m.quick };
  return { type: 'rival', by: m.by };
}
export function rivalOf(m, losses = 0) {
  if (!m.rival) return null;
  const r = RIVALS[m.rival], k = Math.max(0.6, 1 - 0.07 * losses);
  return { key: m.rival, trick: r.trick, skill: r.skill * k, stats: { ...r.stats, push: r.stats.push * (0.5 + 0.5 * k), lift: r.stats.lift * k } };
}
/** Torches go one by one as well. */
export const torchesFor = (m, losses = 0) => Math.max(0, m.torches - Math.floor(losses / 2));
/** "9 pumpkins and 3 chickens" is shown as pictures; this is for reading out. */
export const plural = (kind, n) => { const { name } = KINDS[kind]; return `${n} ${n === 1 ? name : name === 'sheep' || name === 'moon cheese' ? name : name.endsWith('x') ? `${name}es` : `${name}s`}`; };
