/**
 * The 20 patrols, four in each of five places, each on its own road (`seed`, world.js); the fourth in each place ends with a boss cat.
 * `rounds`: how many. `mix`: the cats that come, with how often. `new`: the cat met for the first time. `strong`: how big the rounds are.
 * After changing these run `node scripts/pom-play.mjs`: three pretend pupils play them all.
 */
import { CATS } from './cats.js';

export const PLACES = [
  { id: 'jungle', name: 'Den Jungle', emoji: '🌴' },
  { id: 'autumn', name: 'Golden Woods', emoji: '🍂' },
  { id: 'blossom', name: 'Blossom Valley', emoji: '🌸' },
  { id: 'snow', name: 'Snowy Pines', emoji: '❄️' },
  { id: 'moon', name: 'Moonlight Marsh', emoji: '🌙' },
];
const P = (place, seed, name, rounds, strong, bones, mix, say, more = {}) => ({ place, seed, name, rounds, strong, bones, mix, say, ...more });
export const PATROLS = [
  P(0, 74, 'First Watch', 5, 1, 450, { tabby: 1 }, 'Cats are after our biscuits! Put a Barker beside the road.', { meet: 'tabby' }),
  P(0, 8, 'Zoom Zoom', 6, 1.15, 500, { tabby: 3, zoom: 2 }, 'Here come the Zoom Cats. Zoomie loves a race!', { meet: 'zoom' }),
  P(0, 23, 'Two Bridges', 7, 1.35, 550, { tabby: 3, zoom: 2 }, 'Snowball can slow them all down.'),
  P(0, 57, 'The Lion Knight', 7, 1.5, 600, { tabby: 4, zoom: 2, chonk: 1 }, 'You there, pups! Hand over the biscuits!', { boss: 'roarsworth', meet: 'chonk' }),
  P(1, 49, 'Falling Leaves', 7, 1.7, 600, { tabby: 3, zoom: 2, chonk: 2 }, 'Fetch has joined us. She can hit cats from miles away!'),
  P(1, 61, 'Who Goes There?', 7, 1.8, 650, { tabby: 3, zoom: 2, chonk: 1, shadow: 2 }, 'Shadow Cats! Only Fetch and clever noses can find them.', { meet: 'shadow' }),
  P(1, 6, 'Biscuit Day', 8, 2.0, 600, { tabby: 3, zoom: 2, chonk: 2, shadow: 1 }, 'Baker makes more bones after every round. Yum!'),
  P(1, 89, 'The Fast One', 8, 2.1, 700, { tabby: 2, zoom: 4, shadow: 1 }, 'You will never catch me! Nobody ever does!', { boss: 'swipe' }),
  P(2, 65, 'Bubble Trouble', 8, 2.3, 650, { tabby: 3, zoom: 2, chonk: 1, bubble: 3 }, 'Pop those bubbles with lots of quick little bumps.', { meet: 'bubble' }),
  P(2, 53, 'Big Paws', 8, 2.5, 850, { tabby: 5, zoom: 2, chonk: 2, bubble: 1 }, 'Big Paws is here. Put him where the road bends!'),
  P(2, 28, 'Petal Parade', 9, 2.6, 700, { tabby: 3, zoom: 2, chonk: 1, bubble: 2, shadow: 2 }, 'A long parade of cats. Keep your eyes open!'),
  P(2, 47, 'Tea with the Duchess', 8, 2.7, 750, { tabby: 3, chonk: 2, bubble: 2, zoom: 1 }, 'Biscuits with my tea, please. All of them.', { boss: 'duchess' }),
  P(3, 80, 'First Snow', 9, 2.9, 750, { tabby: 2, zoom: 3, chonk: 2, bubble: 2 }, 'Brrr! Wrap up warm, Rangers.'),
  P(3, 93, 'The Nurse is In', 9, 3.0, 750, { tabby: 3, chonk: 2, nurse: 2, zoom: 1 }, 'Nurse Cats make the others better. Send them home first!', { meet: 'nurse' }),
  P(3, 56, 'Long Way Down', 9, 3.2, 750, { zoom: 3, chonk: 2, shadow: 2, nurse: 1, tabby: 2 }, 'The longest road of all. Plenty of room for Poms!'),
  P(3, 64, 'Frostpaw', 9, 3.3, 800, { tabby: 3, bubble: 2, zoom: 2, nurse: 1 }, 'Sit. Stay. Freeze!', { boss: 'frostpaw' }),
  P(4, 78, 'Moonrise', 9, 3.6, 800, { tabby: 2, shadow: 3, zoom: 2, chonk: 2 }, 'It is dark, and the shadows are moving.'),
  P(4, 21, 'Bubbles at Midnight', 10, 3.8, 800, { bubble: 3, shadow: 2, chonk: 2, nurse: 1, zoom: 1 }, 'Everything at once tonight. Take your time and plan!'),
  P(4, 73, 'The Last Biscuit', 10, 4.0, 850, { tabby: 2, zoom: 2, chonk: 3, nurse: 2, shadow: 2, bubble: 2 }, 'One tin of biscuits left. We guard it together!'),
  P(4, 22, 'Emperor Midnight', 10, 4.2, 900, { tabby: 2, zoom: 2, chonk: 2, shadow: 2, bubble: 1, nurse: 1 }, 'I am the night. And I am hungry.', { boss: 'midnight' }),
].map((p, i) => ({ i, ...p }));

/** Roads for the Long Patrol, one a place. */
export const LONG_SEEDS = [52, 5, 59, 67, 98];

const rng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** How much of a round each cat fills. */
const WEIGHT = { tabby: 10, zoom: 13, chonk: 46, shadow: 19, bubble: 32, nurse: 34 };

/** The cats of a round: [{ cat, n, gap }] groups that come one after another. Round 1 is `r` 1. */
export function roundOf(mix, seed, r, strong) {
  const rnd = rng(seed * 1000 + r * 7), kinds = Object.keys(mix).filter((k) => r >= (k === 'tabby' ? 1 : k === 'zoom' ? 1 : 2));
  const total = kinds.reduce((n, k) => n + mix[k], 0), pick = () => { let x = rnd() * total; for (const k of kinds) if ((x -= mix[k]) <= 0) return k; return kinds[0]; };
  let budget = 46 * strong * (0.62 + 0.24 * r) * (r % 3 === 0 ? 1.12 : 1);
  const groups = [], parts = r === 1 ? 1 : r < 4 ? 2 : 3 + (r > 9 ? 1 : 0);
  for (let i = 0; i < parts; i++) {
    const cat = i === 0 && kinds.length > 2 && r > 2 ? kinds[(r + seed) % kinds.length] : pick(), share = budget / (parts - i), n = Math.max(1, Math.min(cat === 'nurse' ? 4 : 26, Math.round(share / WEIGHT[cat])));
    budget -= n * WEIGHT[cat];
    groups.push({ cat, n, gap: Math.max(0.32, (cat === 'chonk' ? 1.7 : cat === 'zoom' ? 0.75 : 1) - 0.02 * r - (n > 14 ? 0.2 : 0)) });
  }
  return groups;
}
/** Cats get tougher as rounds go on. */
export const toughness = (r, strong) => (1 + 0.055 * (r - 1)) * (0.82 + 0.18 * strong);

/** What a patrol is made of, eased after losses (each one takes a bit off, up to a third). */
export function patrolRounds(p, losses = 0) {
  const ease = Math.max(0.66, 1 - 0.09 * losses), top = Math.max(1, p.strong * ease);
  return Array.from({ length: p.rounds }, (_, k) => {
    // The first rounds are gentle in every patrol, so there is time to build a pack.
    const r = k + 1, strong = top * (0.5 + 0.5 / top + (0.5 - 0.5 / top) * Math.min(1, k / (p.rounds - 2))), groups = roundOf(p.mix, p.seed, r, strong), last = r === p.rounds;
    if (last && p.boss) groups.splice(1, groups.length, { cat: p.boss, n: 1, gap: 2 }, { cat: 'tabby', n: 6, gap: 1.2 });
    return { groups, tough: toughness(r, strong), bossTough: ease };
  });
}
/** A Long Patrol's rounds never end: a boss every fifth, and always a bit more. */
export function longRound(r, seed) {
  const kinds = { tabby: 3, zoom: 2, ...(r > 2 && { chonk: 2 }), ...(r > 5 && { shadow: 2 }), ...(r > 6 && { bubble: 2 }), ...(r > 8 && { nurse: 1 }) };
  const strong = (1 + 0.14 * r) * 1.2 ** Math.max(0, r - 10), groups = roundOf(kinds, seed, r, strong * 0.9);
  if (r % 5 === 0) groups.push({ cat: ['roarsworth', 'swipe', 'duchess', 'frostpaw', 'midnight'][(r / 5 - 1) % 5], n: 1, gap: 2 });
  return { groups, tough: toughness(r, strong), bossTough: 0.45 + 0.06 * r + 0.005 * r * r };
}
export const catsIn = (round) => { const out = {}; for (const g of round.groups) out[g.cat] = (out[g.cat] ?? 0) + g.n; return out; };
export const pomsFor = (i, list) => list.filter((p) => p.from <= i);
export { CATS };
