/**
 * Bumper Car Battle: the 8 rinks, 32 battles, bosses, drivers, garage and power-ups. Rules are in engine.js.
 * Lengths are in "units": a car is 0.75 round, a rink 8 to 11 round. Times are seconds.
 */
export const LAST = 32;
export const ENDLESS_FROM = 3;
export const COLOURS = ['#ff3b3b', '#ff9a1f', '#ffd21f', '#8ee02a', '#16b85a', '#12c9b8', '#3d6bff', '#9a52ff', '#ee4dff', '#ff5aa8'];

/** drag: how fast a car slows by itself (low: slippery). accel: how hard the wheels grip. */
export const WORLDS = [
  { name: 'Duck Pond', water: '#2fb7f4', rim: ['#e8283c', '#ffffff'], tile: ['#fbf5df', '#efe1b4'], ice: 0, drag: 1.6, accel: 18, tip: 'Bump the others into the water!' },
  { name: 'Frosty Rink', water: '#2f6fb8', rim: ['#3d8be0', '#ffffff'], tile: ['#e8f6ff', '#cfe8fa'], drag: 0.72, accel: 11, tip: 'Slippery! Turn early and go gently.' },
  { name: 'Pinball Pier', water: '#22a7a0', rim: ['#ff8a1f', '#ffffff'], tile: ['#f3cf95', '#e8bd7c'], drag: 1.6, accel: 18, tip: 'The posts ping you away. Ping the others!' },
  { name: 'Jelly Bowl', water: '#ffd34f', rim: ['#ff5aa8', '#ffe0ef'], tile: ['#ff9ec4', '#ff86b5'], drag: 1.5, accel: 18, tip: 'Jelly walls bounce. Push them out through a gap!' },
  { name: 'Hot Rock', water: '#ff7a1f', rim: ['#5a4038', '#ffb35c'], tile: ['#8d7468', '#7d655a'], drag: 1.6, accel: 18, tip: 'Red ring on the floor? A rock is coming!' },
  { name: 'Carousel Park', water: '#4b2f86', rim: ['#b05cff', '#ffe27a'], tile: ['#d9c2ff', '#c4f0dc'], drag: 1.6, accel: 18, tip: 'The floor turns and takes you with it.' },
  { name: 'Cloud Rink', water: '#7cc8ff', rim: ['#8fa8d8', '#ffffff'], tile: ['#ffffff', '#ece8fb'], drag: 1.45, accel: 17, tip: 'Watch the arrows: a big gust is coming!' },
  { name: 'Moon Rink', water: '#141b46', rim: ['#7a5cff', '#7df5ff'], tile: ['#b9c6e2', '#a4b3d6'], drag: 0.95, accel: 13, tip: 'You float a long way here. Drive into a portal!' },
];

/** Who can drive. `after`: battles won before it can be unlocked (with one maths answer). `mod`: a small extra. */
export const DRIVERS = {
  pup: { name: 'Biscuit', line: 'Good at everything', after: 0, mod: {} },
  kitten: { name: 'Marmalade', line: 'Turns faster', after: 1, mod: { turn: 1.25 } },
  frog: { name: 'Hopscotch', line: 'Boosts further', after: 3, mod: { boost: 1.12 } },
  penguin: { name: 'Pebble', line: 'Holds on better at the edge', after: 5, mod: { edge: 1.3 } },
  panda: { name: 'Dumpling', line: 'Harder to push', after: 8, mod: { mass: 1.18 } },
  fox: { name: 'Bramble', line: 'Power-ups last longer', after: 11, mod: { last: 1.4 } },
  dino: { name: 'Crunch', line: 'Hits harder', after: 14, mod: { hit: 1.16 } },
  robot: { name: 'Beepo', line: 'Boost is ready sooner', after: 18, mod: { wait: 0.88 } },
  unicorn: { name: 'Sparkle', line: 'Starts with a rubber ring on', after: 22, mod: { ring: 1 } },
  alien: { name: 'Zorp', line: 'Drives faster', after: 26, mod: { speed: 1.08 } },
};
export const HEADS = Object.keys(DRIVERS);

/** The garage. Five steps each. */
export const UPGRADES = {
  engine: { name: 'Engine', each: 'Drive faster', costs: [40, 80, 140, 220, 320] },
  bumper: { name: 'Bumper', each: 'Hit harder', costs: [50, 95, 160, 240, 340] },
  weight: { name: 'Weight', each: 'Harder to push', costs: [50, 95, 160, 240, 340] },
  grip: { name: 'Tyres', each: 'Turn faster and hold on at the edge', costs: [40, 80, 140, 220, 320] },
  rocket: { name: 'Booster', each: 'Boost again sooner', costs: [60, 110, 180, 260, 360] },
};
export function upgradeMod(up = {}) {
  const n = (k) => Math.max(0, Math.min(5, up[k] | 0));
  return { speed: 1 + n('engine') * 0.035, hit: 1 + n('bumper') * 0.065, mass: 1 + n('weight') * 0.06, turn: 1 + n('grip') * 0.08, edge: 1 + n('grip') * 0.07, wait: 1 - n('rocket') * 0.06 };
}

/** What is in the gift boxes. `secs`: how long it lasts. */
export const POWERS = {
  big: { name: 'Big Car!', line: 'Huge and heavy', secs: 7 },
  glove: { name: 'Boxing glove!', line: 'Your next bump is massive', secs: 12 },
  soap: { name: 'Soap!', line: 'A slippery puddle for the others', secs: 0 },
  bubble: { name: 'Rubber ring!', line: 'Saves you from one splash', secs: 0 },
  rocket: { name: 'Rocket!', line: 'Boost, boost, boost!', secs: 6 },
  freeze: { name: 'Brrr!', line: 'Everyone else is frozen', secs: 2.2 },
};

/**
 * Bosses: combos are the moves one after another, then it is dizzy (light, and easy to push). Moves: charge, triple, wave,
 * slam, balls, rocks, gust, call.
 */
export const BOSSES = [
  { name: 'Duchess Quack', line: 'Nobody splashes in MY pond but me!', bye: 'What a splash! You can swim here any time, dear.', colour: '#ffd21f', hearts: 2, combos: [['charge'], ['charge', 'charge']], dizzy: 3.4 },
  { name: 'Big Brrr', line: 'Chilly down here? I have LOTS of snowballs.', bye: 'Ha! That warmed me right up. Good bumping!', colour: '#7cc8ff', hearts: 3, combos: [['balls'], ['charge'], ['balls', 'charge']], dizzy: 3.2 },
  { name: 'Captain Boing', line: 'All aboard! Next stop: the sea!', bye: 'Shiver me springs! You can be my first mate.', colour: '#ff5a47', hearts: 3, combos: [['wave'], ['charge', 'wave'], ['triple']], dizzy: 3 },
  { name: 'Wobbles', line: 'Wibble wobble! Time to get squished!', bye: 'Wibbly fun! Come back for pudding.', colour: '#8ee02a', hearts: 3, combos: [['slam'], ['slam', 'slam'], ['charge', 'slam']], dizzy: 3 },
  { name: 'Rumblebelly', line: 'My tummy is rumbling. Watch your heads!', bye: 'Burp! I feel much better now.', colour: '#ff9a1f', hearts: 4, combos: [['rocks'], ['charge', 'rocks'], ['triple']], dizzy: 3 },
  { name: 'Merry the Rhino', line: 'Roll up, roll up! Who wants a ride?', bye: 'Best ride of my life! Again, again!', colour: '#c05cff', hearts: 3, combos: [['triple'], ['wave', 'charge'], ['call', 'triple']], dizzy: 2.8 },
  { name: 'Gusty the Goose', line: 'HONK! I will blow you to next week!', bye: 'Honk honk! That means well done.', colour: '#8fa8d8', hearts: 4, combos: [['gust'], ['gust', 'charge'], ['balls', 'slam']], dizzy: 2.8 },
  { name: 'King Bump', line: 'I am the greatest bumper in all the worlds!', bye: 'My crown is yours. You are the Bumper Champion!', colour: '#9a52ff', hearts: 4, combos: [['triple'], ['wave', 'slam'], ['call', 'balls'], ['rocks', 'charge', 'wave']], dizzy: 2.8 },
];

/**
 * The battles. kind: last (last car rolling), ko (bump `goal` cars in before time), stars (first to `goal` stars), crown (wear it
 * for `goal` seconds), team (Reds against Blues), boss. bots: how many others. skill: how clever they are, 0 to 1.
 * bumps: splashes for the second star (`spare`: seconds left instead). rink: size and extras (posts, gaps, rocks, turn, gusts, portals, shrink).
 */
const B = (name, kind, bots, skill, bumps, rink = {}, more = {}) => ({ name, kind, bots, skill, bumps, rink, ...more });
const slow = { from: 22, every: 9, by: 1.1, min: 4.6 }, quick = { from: 16, every: 8, by: 1.1, min: 4.4 };
const star4 = [[0, -4.2], [4.2, 0], [0, 4.2], [-4.2, 0]], tri = [[0, -3.6], [3.2, 2], [-3.2, 2]], five = [[0, 0], [4.6, -3], [-4.6, -3], [4.6, 3], [-4.6, 3]];
export const BATTLES = [
  B('First Splash', 'last', 3, 0.05, 1, { r: 8.5, shrink: slow }),
  B('Splash Party', 'ko', 4, 0.12, 0, { r: 8.8 }, { goal: 3, time: 75, spare: 20 }),
  B('Reds and Blues', 'team', 5, 0.16, 2, { r: 9.4, shrink: slow }),
  B('Duchess Quack', 'boss', 0, 0.2, 2, { r: 9 }, { boss: 0 }),

  B('Slippy Slidey', 'last', 4, 0.18, 2, { r: 9.6, shrink: slow }),
  B('Snow Stars', 'stars', 3, 0.2, 1, { r: 9.4 }, { goal: 8, time: 90 }),
  B('Penguin Pile-up', 'ko', 5, 0.24, 0, { r: 9.4 }, { goal: 5, time: 80, spare: 20 }),
  B('Big Brrr', 'boss', 0, 0.3, 3, { r: 9.6 }, { boss: 1 }),

  B('Ping!', 'last', 5, 0.28, 2, { r: 9.8, posts: tri, shrink: slow }),
  B('Crown of the Pier', 'crown', 3, 0.3, 1, { r: 9.6, posts: star4 }, { goal: 15, time: 100 }),
  B('Crew Clash', 'team', 7, 0.32, 3, { r: 10.2, posts: tri, shrink: slow }),
  B('Captain Boing', 'boss', 0, 0.4, 3, { r: 9.8, posts: star4 }, { boss: 2 }),

  B('Mind the Gap', 'last', 5, 0.36, 2, { r: 9.4, gaps: 4, gapSpin: 0 }),
  B('Berry Stars', 'stars', 4, 0.36, 1, { r: 9.4, gaps: 5, gapSpin: 0.12 }, { goal: 9, time: 90 }),
  B('Pudding Push', 'ko', 5, 0.4, 0, { r: 9.4, gaps: 5, gapSpin: 0.18 }, { goal: 5, time: 90, spare: 20 }),
  B('Wobbles', 'boss', 0, 0.45, 3, { r: 9.6, gaps: 5, gapSpin: 0.1 }, { boss: 3 }),

  B('Hot Wheels Hop', 'last', 5, 0.44, 2, { r: 10, rocks: 5, shrink: slow }),
  B('Lava Crown', 'crown', 4, 0.44, 2, { r: 9.8, rocks: 6 }, { goal: 16, time: 100 }),
  B('Rocks and Rivals', 'team', 7, 0.46, 3, { r: 10.2, rocks: 5, shrink: slow }),
  B('Rumblebelly', 'boss', 0, 0.5, 3, { r: 10 }, { boss: 4 }),

  B('Round and Round', 'last', 6, 0.5, 2, { r: 10, turn: 0.42, shrink: slow }),
  B('Toffee Apple Stars', 'stars', 4, 0.5, 1, { r: 10, turn: -0.5, posts: [[0, 0]] }, { goal: 10, time: 90 }),
  B('Dizzy Derby', 'ko', 6, 0.52, 0, { r: 10, turn: 0.42, turnFlip: 9, posts: tri }, { goal: 4, time: 90, spare: 20 }),
  B('Merry the Rhino', 'boss', 0, 0.55, 3, { r: 10, turn: 0.35, turnFlip: 12 }, { boss: 5 }),

  B('Hold On!', 'last', 6, 0.56, 2, { r: 10.2, gusts: 7, shrink: slow }),
  B('Windy Crown', 'crown', 4, 0.5, 2, { r: 10.2, gusts: 10, posts: five.slice(1) }, { goal: 18, time: 110 }),
  B('Storm Squads', 'team', 9, 0.58, 3, { r: 10.8, gusts: 8, shrink: slow }),
  B('Gusty the Goose', 'boss', 0, 0.6, 3, { r: 10.2 }, { boss: 6 }),

  B('Moon Bump', 'last', 6, 0.62, 2, { r: 10.4, portals: 1, shrink: slow }),
  B('Star Shower', 'stars', 5, 0.62, 2, { r: 10.4, portals: 1, rocks: 7 }, { goal: 11, time: 95 }),
  B('All Together Now', 'last', 9, 0.66, 3, { r: 11, portals: 1, posts: tri, shrink: quick }),
  B('King Bump', 'boss', 0, 0.68, 4, { r: 10.6, portals: 1 }, { boss: 7 }),
].map((b, i) => ({ ...b, n: i + 1, world: i >> 2 }));

export const KIND_LINE = {
  last: () => 'Be the last car rolling!',
  ko: (b) => `Bump in ${b.goal} cars before time runs out`,
  stars: (b) => `Be first to ${b.goal} stars`,
  crown: (b) => `Wear the crown for ${b.goal} seconds`,
  team: () => 'Reds against Blues: bump in every Blue!',
  boss: (b) => `Dodge until ${BOSSES[b.boss].name} is dizzy, then boost!`,
};

export const RIVAL_NAMES = ['Pip', 'Ziggy', 'Bubbles', 'Noodle', 'Pickles', 'Mochi', 'Sprout', 'Bean', 'Waffles', 'Taco', 'Peanut', 'Jelly', 'Nugget', 'Tater'];

/** Shown for a face until its painting has loaded. */
export const FACES = { pup: '🐶', kitten: '🐱', frog: '🐸', penguin: '🐧', panda: '🐼', fox: '🦊', dino: '🦖', robot: '🤖', unicorn: '🦄', alien: '👽', 'boss-1': '🦆', 'boss-2': '⛄', 'boss-3': '🐙', 'boss-4': '🍮', 'boss-5': '🌋', 'boss-6': '🦏', 'boss-7': '🦢', 'boss-8': '🦁' };
