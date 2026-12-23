/**
 * Every number in Tower Tussle (docs/TUSSLE-PLAN.md): the cards, the five lands, the 20 rivals, what stars buy and the looks to
 * win. The rules are in duo.ts. Pure data: no page, no `src/`.
 *
 * The cards, names and numbers are our own. ArcoMage HD (MIT code) is where the idea of the rules comes from; the old game's
 * own cards and pictures are not free to use, so none of them are here.
 */

/** What cards cost, and which place makes it: bricks (Brickyard), stardust (Star Well), acorns (Oak Tree). */
export const STUFF = [
  { id: 'bricks', name: 'Bricks', one: 'brick', many: 'bricks', maker: 'Brickyard', emoji: '🧱' },
  { id: 'dust', name: 'Stardust', one: 'stardust', many: 'stardust', maker: 'Star Well', emoji: '✨' },
  { id: 'acorns', name: 'Acorns', one: 'acorn', many: 'acorns', maker: 'Oak Tree', emoji: '🌰' },
] as const;
export type Kind = 0 | 1 | 2;
type Three = readonly [number, number, number];

/** What a card does. First everything that builds happens, for both sides at once; then everything that bumps. */
export interface Fx {
  tower?: number;
  wall?: number;
  /** Brickyard, Star Well, Oak Tree: how many more they make each round. */
  makers?: Three;
  /** Bricks, stardust, acorns straight away. */
  gain?: Three;
  /** Knocks blocks off their wall first, then their tower. */
  bump?: number;
  /** Goes over the wall, straight to their tower. */
  zap?: number;
  /** Their wall only. */
  crack?: number;
  /** Bricks, stardust, acorns taken from them and given to me (as much as they have). */
  take?: Three;
  /** Their Brickyard, Star Well, Oak Tree slow down (never below 1). */
  slow?: Three;
}
export type When = 'noWall' | 'myWallHigher' | 'myTowerLower' | 'fewerMakers';
export interface Card {
  id: string;
  name: string;
  kind: Kind;
  cost: number;
  emoji: string;
  /** How often it comes up. */
  often: number;
  fx: Fx;
  /** More, if this is true when the cards are turned over. */
  bonus?: { when: When; fx: Fx };
  /** Played as well as your main card. */
  quick?: true;
  /** The rival who gives it (missing: yours from the start). */
  win?: number;
}

export const CARDS: readonly Card[] = [
  // Bricks
  { id: 'fence', name: 'Picket Fence', kind: 0, cost: 1, emoji: '🪵', often: 3, fx: { wall: 4 } },
  { id: 'wall', name: 'Brick Wall', kind: 0, cost: 3, emoji: '🧱', often: 3, fx: { wall: 7 } },
  { id: 'stone', name: 'Big Stone Wall', kind: 0, cost: 6, emoji: '🪨', often: 2, fx: { wall: 12 } },
  { id: 'moles', name: 'Helpful Moles', kind: 0, cost: 4, emoji: '⛏️', often: 3, fx: { makers: [1, 0, 0] } },
  { id: 'ladder', name: 'Wobbly Ladder', kind: 0, cost: 3, emoji: '🪜', often: 3, fx: { tower: 4 } },
  { id: 'bridge', name: 'Drawbridge', kind: 0, cost: 5, emoji: '🌉', often: 2, fx: { wall: 4, bump: 4 } },
  { id: 'treehouse', name: 'Tree House', kind: 0, cost: 7, emoji: '🛖', often: 2, fx: { tower: 4, wall: 4 } },
  { id: 'crate', name: 'Lucky Crate', kind: 0, cost: 0, emoji: '📦', often: 1, quick: true, fx: { gain: [2, 2, 2] } },
  { id: 'catchup', name: 'Catch-up Crew', kind: 0, cost: 4, emoji: '👷', often: 2, win: 1, fx: { makers: [1, 0, 0] }, bonus: { when: 'fewerMakers', fx: { makers: [1, 0, 0] } } },
  { id: 'pancakes', name: 'Pancake Tower', kind: 0, cost: 9, emoji: '🥞', often: 2, win: 3, fx: { tower: 7, wall: 3 } },
  { id: 'wobble', name: 'Wobble Drum', kind: 0, cost: 4, emoji: '🥁', often: 2, win: 6, fx: { crack: 11 } },
  { id: 'pies', name: 'Pie Flinger', kind: 0, cost: 9, emoji: '🥧', often: 2, win: 9, fx: { wall: 5, bump: 9 } },
  { id: 'hedge', name: 'Giant Hedge', kind: 0, cost: 10, emoji: '🌳', often: 2, win: 12, fx: { wall: 18 } },
  { id: 'box', name: 'Castle in a Box', kind: 0, cost: 17, emoji: '🏰', often: 1, win: 17, fx: { tower: 10, wall: 12 } },
  // Stardust
  { id: 'twinkle', name: 'Twinkle', kind: 1, cost: 2, emoji: '⭐', often: 3, fx: { tower: 3 } },
  { id: 'lift', name: 'Star Lift', kind: 1, cost: 4, emoji: '🌟', often: 3, fx: { tower: 6 } },
  { id: 'stairs', name: 'Rainbow Stairs', kind: 1, cost: 7, emoji: '🌈', often: 2, fx: { tower: 9 } },
  { id: 'well', name: 'Wishing Coin', kind: 1, cost: 4, emoji: '🪙', often: 3, fx: { makers: [0, 1, 0] } },
  { id: 'tickle', name: 'Cloud Tickle', kind: 1, cost: 3, emoji: '☁️', often: 3, fx: { zap: 4 } },
  { id: 'comet', name: 'Cheeky Comet', kind: 1, cost: 6, emoji: '☄️', often: 2, fx: { zap: 7 } },
  { id: 'pocket', name: 'Pocket Star', kind: 1, cost: 1, emoji: '✨', often: 2, quick: true, fx: { tower: 2 } },
  { id: 'glow', name: 'Glow-worm Lamp', kind: 1, cost: 6, emoji: '🏮', often: 2, fx: { tower: 3, makers: [0, 1, 0] } },
  { id: 'moons', name: 'Twin Moons', kind: 1, cost: 5, emoji: '🌗', often: 2, win: 0, fx: { tower: 3, zap: 3 } },
  { id: 'beanstalk', name: 'Hurry-up Beans', kind: 1, cost: 5, emoji: '🌱', often: 2, win: 4, fx: { tower: 5 }, bonus: { when: 'myTowerLower', fx: { tower: 4 } } },
  { id: 'cushion', name: 'Cloud Cushion', kind: 1, cost: 8, emoji: '🛋️', often: 2, win: 7, fx: { tower: 6, wall: 6 } },
  { id: 'sneeze', name: 'Star Sneeze', kind: 1, cost: 2, emoji: '🤧', often: 2, quick: true, win: 10, fx: { zap: 2 } },
  { id: 'shower', name: 'Comet Shower', kind: 1, cost: 10, emoji: '🌠', often: 2, win: 13, fx: { zap: 12 } },
  { id: 'sunrise', name: 'Sunrise Spell', kind: 1, cost: 12, emoji: '🌅', often: 2, win: 15, fx: { tower: 14 } },
  { id: 'rocket', name: 'Rocket Roof', kind: 1, cost: 17, emoji: '🚀', often: 1, win: 18, fx: { tower: 20 } },
  // Acorns
  { id: 'frog', name: 'Bouncy Frog', kind: 2, cost: 1, emoji: '🐸', often: 3, fx: { bump: 4 } },
  { id: 'monkey', name: 'Cheeky Monkey', kind: 2, cost: 3, emoji: '🐒', often: 3, fx: { bump: 6 } },
  { id: 'ram', name: 'Woolly Ram', kind: 2, cost: 5, emoji: '🐏', often: 3, fx: { bump: 9 } },
  { id: 'squirrels', name: 'Squirrel School', kind: 2, cost: 4, emoji: '🐿️', often: 3, fx: { makers: [0, 0, 1] } },
  { id: 'bees', name: 'Bumblebees', kind: 2, cost: 4, emoji: '🐝', often: 2, fx: { bump: 3, zap: 3 } },
  { id: 'beavers', name: 'Busy Beavers', kind: 2, cost: 4, emoji: '🦫', often: 2, fx: { wall: 4, bump: 4 } },
  { id: 'mouse', name: 'Mouse Dash', kind: 2, cost: 1, emoji: '🐭', often: 2, quick: true, fx: { bump: 3 } },
  { id: 'rhino', name: 'Rhino Rumble', kind: 2, cost: 9, emoji: '🦏', often: 2, fx: { bump: 14 } },
  { id: 'magpie', name: 'Magpie', kind: 2, cost: 4, emoji: '🐦', often: 2, win: 2, fx: { bump: 2, take: [3, 3, 0] } },
  { id: 'hedgehog', name: 'Hedgehog Roll', kind: 2, cost: 4, emoji: '🦔', often: 2, win: 5, fx: { bump: 7 }, bonus: { when: 'noWall', fx: { bump: 5 } } },
  { id: 'goats', name: 'Goat Gang', kind: 2, cost: 6, emoji: '🐐', often: 2, win: 8, fx: { bump: 10 }, bonus: { when: 'myWallHigher', fx: { bump: 5 } } },
  { id: 'pelican', name: 'Pelican Post', kind: 2, cost: 8, emoji: '🦩', often: 2, win: 11, fx: { zap: 9 } },
  { id: 'raccoon', name: 'Sneaky Raccoon', kind: 2, cost: 7, emoji: '🦝', often: 2, win: 14, fx: { bump: 6, slow: [1, 0, 0] } },
  { id: 'elephants', name: 'Elephant Parade', kind: 2, cost: 13, emoji: '🐘', often: 2, win: 16, fx: { bump: 20 } },
  { id: 'dragon', name: 'Sleepy Dragon', kind: 2, cost: 17, emoji: '🐉', often: 1, win: 19, fx: { bump: 20, take: [0, 8, 0] } },
];

/** A card's words, short ones for its face: what it does, one line each. */
export function fxLines(fx: Fx): { icon: 'tower' | 'wall' | 'bump' | 'zap' | 'crack' | 'gain' | 'take' | 'maker' | 'slow'; kind?: Kind; n: number }[] {
  const out: ReturnType<typeof fxLines> = [];
  if (fx.tower) out.push({ icon: 'tower', n: fx.tower });
  if (fx.wall) out.push({ icon: 'wall', n: fx.wall });
  fx.makers?.forEach((n, k) => n && out.push({ icon: 'maker', kind: k as Kind, n }));
  fx.gain?.forEach((n, k) => n && out.push({ icon: 'gain', kind: k as Kind, n }));
  if (fx.bump) out.push({ icon: 'bump', n: fx.bump });
  if (fx.zap) out.push({ icon: 'zap', n: fx.zap });
  if (fx.crack) out.push({ icon: 'crack', n: fx.crack });
  fx.take?.forEach((n, k) => n && out.push({ icon: 'take', kind: k as Kind, n }));
  fx.slow?.forEach((n, k) => n && out.push({ icon: 'slow', kind: k as Kind, n }));
  return out;
}

const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`);
function fxWords(fx: Fx, more = ''): string {
  const parts: string[] = [];
  if (fx.tower) parts.push(`your tower grows ${fx.tower}${more}`);
  if (fx.wall) parts.push(`your wall grows ${fx.wall}${more}`);
  fx.makers?.forEach((n, k) => n && parts.push(`your ${STUFF[k].maker} makes ${n} more each round`));
  if (fx.gain) parts.push(`you get ${list(fx.gain.flatMap((n, k) => (n ? [`${n} ${STUFF[k].many}`] : [])))}`);
  if (fx.bump) parts.push(`bump off ${fx.bump}${more} blocks, wall first`);
  if (fx.zap) parts.push(`knock ${fx.zap}${more} off their tower, over the wall`);
  if (fx.crack) parts.push(`crack ${fx.crack}${more} off their wall`);
  if (fx.take) parts.push(`take ${list(fx.take.flatMap((n, k) => (n ? [`${n} ${STUFF[k].many}`] : [])))} from them`);
  fx.slow?.forEach((n, k) => n && parts.push(`their ${STUFF[k].maker} makes ${n} less each round`));
  return list(parts);
}
const WHEN: Record<When, string> = {
  noWall: 'If they have no wall', myWallHigher: 'If your wall is higher than theirs', myTowerLower: 'If your tower is lower than theirs', fewerMakers: 'If theirs makes more than yours',
};
/** A card in full, one or two sentences. */
export function cardWords(c: Card): string {
  const first = fxWords(c.fx);
  const bonus = c.bonus ? ` ${WHEN[c.bonus.when]}: ${fxWords(c.bonus.fx, ' more').replace(/makes (\d+) more/, 'makes $1 more again')}.` : '';
  return `${first[0].toUpperCase()}${first.slice(1)}.${bonus}${c.quick ? ' Quick: play another card too!' : ''}`;
}

export interface Land {
  id: 'meadow' | 'windy' | 'canyon' | 'caves' | 'peak';
  name: string;
  tower: number;
  wall: number;
  makers: Three;
  stuff: Three;
  /** First tower this tall wins. */
  goal: number;
  /** Every this many rounds, the wind blows this much off both walls. */
  wind?: { every: number; off: number };
  about: string;
}
export const LANDS: readonly Land[] = [
  { id: 'meadow', name: 'Buttercup Meadow', tower: 20, wall: 6, makers: [2, 2, 2], stuff: [6, 6, 6], goal: 45, about: 'Build to 45 blocks, or knock their tower flat.' },
  { id: 'windy', name: 'Windy Hilltop', tower: 20, wall: 10, makers: [2, 2, 2], stuff: [7, 7, 7], goal: 50, wind: { every: 3, off: 4 }, about: 'Every third round the wind blows 4 off both walls.' },
  { id: 'canyon', name: 'Biscuit Canyon', tower: 20, wall: 25, makers: [3, 2, 2], stuff: [10, 6, 6], goal: 55, about: 'Big walls and lots of bricks.' },
  { id: 'caves', name: 'Crystal Caves', tower: 25, wall: 8, makers: [2, 3, 2], stuff: [6, 12, 6], goal: 65, about: 'Stardust everywhere. Build to 65!' },
  { id: 'peak', name: 'Dragon Peak', tower: 30, wall: 15, makers: [3, 3, 3], stuff: [12, 12, 12], goal: 75, about: 'Big towers, big cards, big bumps.' },
];

export interface Rival {
  name: string;
  emoji: string;
  land: number;
  /** How well it picks its cards, 0 to 1. */
  skill: number;
  /** How often it gets its star questions right, 0 to 1. */
  good: number;
  /** What it likes best: building up, bumping, or a bit of both. */
  likes: 'build' | 'bump' | 'both';
  /** Blocks its tower starts with more (or fewer) than yours. */
  head?: number;
  /** The third star: win in this many rounds. */
  rounds: number;
  hello: string;
}
export const RIVALS: readonly Rival[] = [
  { name: 'Dozy', emoji: '🐨', land: 0, skill: 0, good: 0.2, likes: 'both', head: -8, rounds: 12, hello: 'Is it bedtime yet?' },
  { name: 'Pickle', emoji: '🐸', land: 0, skill: 0.05, good: 0.3, likes: 'build', head: -6, rounds: 12, hello: 'I stack things. Mostly lunch.' },
  { name: 'Biscuit', emoji: '🐶', land: 0, skill: 0.15, good: 0.3, likes: 'bump', head: -4, rounds: 11, hello: 'I dug up my own tower. Oops.' },
  { name: 'Lady Cluck', emoji: '🐔', land: 0, skill: 0.2, good: 0.35, likes: 'both', head: -4, rounds: 11, hello: 'My tower is full of eggs. Careful!' },
  { name: 'Gusty', emoji: '🐿️', land: 1, skill: 0.15, good: 0.4, likes: 'build', head: -4, rounds: 13, hello: 'Hold on to your hat!' },
  { name: 'Flap', emoji: '🦇', land: 1, skill: 0.25, good: 0.4, likes: 'bump', head: -4, rounds: 13, hello: 'I like it upside down.' },
  { name: 'Woolly Jim', emoji: '🐑', land: 1, skill: 0.35, good: 0.45, likes: 'build', head: -2, rounds: 13, hello: 'Baa-rick by baa-rick.' },
  { name: 'Hootie', emoji: '🦉', land: 1, skill: 0.45, good: 0.5, likes: 'both', rounds: 13, hello: 'Whooo wants to lose?' },
  { name: 'Crumbs', emoji: '🐭', land: 2, skill: 0.3, good: 0.4, likes: 'bump', head: -4, rounds: 16, hello: 'This whole place is biscuit. Yum.' },
  { name: 'Dusty Dan', emoji: '🦎', land: 2, skill: 0.4, good: 0.45, likes: 'build', head: -2, rounds: 16, hello: 'Slow and sandy wins it.' },
  { name: 'Spike', emoji: '🦔', land: 2, skill: 0.5, good: 0.5, likes: 'both', rounds: 16, hello: 'Hugs? No? Fair enough.' },
  { name: 'Big Barry', emoji: '🐻', land: 2, skill: 0.6, good: 0.5, likes: 'bump', rounds: 16, hello: 'I lean on walls. They fall over.' },
  { name: 'Glimmer', emoji: '🦋', land: 3, skill: 0.4, good: 0.5, likes: 'build', head: -2, rounds: 15, hello: 'Ooh, shiny. Ooh, another shiny!' },
  { name: 'Digby', emoji: '🐹', land: 3, skill: 0.5, good: 0.5, likes: 'bump', rounds: 15, hello: 'I came in through the floor.' },
  { name: 'Madam Moth', emoji: '🪲', land: 3, skill: 0.6, good: 0.55, likes: 'both', rounds: 15, hello: 'Who left the light on?' },
  { name: 'Echo', emoji: '🐺', land: 3, skill: 0.7, good: 0.55, likes: 'build', rounds: 15, hello: 'Hello! Hello! Hello!' },
  { name: 'Snorty', emoji: '🐗', land: 4, skill: 0.55, good: 0.5, likes: 'bump', rounds: 15, hello: 'I run first and look later.' },
  { name: 'Prince Puff', emoji: '🦚', land: 4, skill: 0.65, good: 0.55, likes: 'build', rounds: 15, hello: 'Do admire my tower. Everyone does.' },
  { name: 'Smoulder', emoji: '🦖', land: 4, skill: 0.8, good: 0.6, likes: 'bump', head: 2, rounds: 15, hello: 'I only toast marshmallows. Honest.' },
  { name: 'Queen Ember', emoji: '🐲', land: 4, skill: 1, good: 0.7, likes: 'both', head: 4, rounds: 15, hello: 'My tower touches the clouds. Yours?' },
];

/** What stars buy while choosing a card. */
export const POWERS = {
  parcel: { cost: 1, each: 3 },
  hand: { cost: 1 },
  double: { cost: 2 },
  bubble: { cost: 2 },
} as const;
export const MOST_STARS = 9;
export const HAND = 5;
/** Quick cards a side can play on top of its main card in a round. */
export const MOST_QUICK = 3;
export const MOST_STUFF = 99;

/** The first round comes after a question break, then there is another every this many rounds. */
export const ROUNDS_A_BREAK = 4;
/** The second star: win with this much wall still standing. */
export const WALL_STAR = 5;
/** After this many rounds the sun goes down and the taller tower wins. */
export const SUNSET = 30;
/** A friends' match runs on this clock (ms); with the computer there is no hurry. Once one has chosen, the other has HURRY_MS. */
export const PICK_MS = 35_000;
export const HURRY_MS = 12_000;
export const SOLO_BREAK_MS = 180_000;
/** The good-enough player who steps in for a friend whose wifi drops. */
export const STAND_IN = { skill: 0.5, good: 0.6, likes: 'both' as const };

/** Each loss to a rival: it picks this much worse, starts this much lower, and your wall starts this much higher. */
export const HELP = { skill: 0.3, head: 3, wall: 4 } as const;
export const MOST_HELP = 3;

/** The Sky Climb: rivals one after another, each cleverer; what's left of your tower goes up with you. */
export const CLIMB_TOWER = 20;
/** The tallest tower that goes on to the next floor. */
export const CLIMB_MOST = 26;
/** What a right answer mends between floors. */
export const CLIMB_MEND = 8;
export function climbFloor(floor: number): { land: number; skill: number; good: number; head: number; likes: Rival['likes'] } {
  return {
    land: [0, 1, 0, 2][(floor - 1) % 4], skill: Math.min(1, (floor - 1) * 0.06), good: Math.min(0.85, 0.2 + floor * 0.04),
    head: Math.min(16, Math.floor(floor * 1.5) - 13), likes: (['both', 'build', 'bump'] as const)[floor % 3],
  };
}

/** The first rivals are open; after that one new rival can be beaten a day. */
export const RIVALS_OPEN = 3;
export const NEW_RIVALS_A_DAY = 1;

/** Looks for my tower. `stars`: how many rival stars win it (missing: mine from the start). */
export interface Look { name: string; stars?: number }
export const BRICKS: readonly (Look & { base: string; line: string; light: string })[] = [
  { name: 'Sandcastle', base: '#f0c987', line: '#c9975a', light: '#ffe6b8' },
  { name: 'Red brick', base: '#d9694f', line: '#a5432f', light: '#f29a80' },
  { name: 'Mint', stars: 6, base: '#7fd6b0', line: '#469a78', light: '#b9f2da' },
  { name: 'Bubblegum', stars: 16, base: '#f58fc0', line: '#c25389', light: '#ffc4e0' },
  { name: 'Ice', stars: 28, base: '#a6dcf5', line: '#5fa3c9', light: '#e0f6ff' },
  { name: 'Midnight', stars: 40, base: '#5a5fb0', line: '#363a80', light: '#8b90dc' },
  { name: 'Solid gold', stars: 54, base: '#f4bd2f', line: '#b97f0c', light: '#ffe684' },
];
export const ROOFS: readonly (Look & { shape: 'cone' | 'dome' | 'crown' | 'mushroom' | 'party'; colour: string; dark: string })[] = [
  { name: 'Red cone', shape: 'cone', colour: '#e5484d', dark: '#a92a35' },
  { name: 'Blue dome', shape: 'dome', colour: '#3f8ae0', dark: '#23599e' },
  { name: 'Toadstool', stars: 3, shape: 'mushroom', colour: '#ef4b3c', dark: '#ad2a20' },
  { name: 'Party hat', stars: 11, shape: 'party', colour: '#a259e6', dark: '#6b2fa8' },
  { name: 'Green cone', stars: 22, shape: 'cone', colour: '#3fae5a', dark: '#237539' },
  { name: 'Pink dome', stars: 34, shape: 'dome', colour: '#ff7eb6', dark: '#c4487f' },
  { name: 'Royal crown', stars: 47, shape: 'crown', colour: '#ffcf33', dark: '#b8860b' },
];
export const FLAGS: readonly (Look & { emoji: string })[] = [
  { name: 'Star', emoji: '⭐' },
  { name: 'Heart', emoji: '💚' },
  { name: 'Lightning', stars: 9, emoji: '⚡' },
  { name: 'Kiwi', stars: 19, emoji: '🥝' },
  { name: 'Rainbow', stars: 31, emoji: '🌈' },
  { name: 'Dragon', stars: 44, emoji: '🐲' },
  { name: 'Champion', stars: 60, emoji: '🏆' },
];
