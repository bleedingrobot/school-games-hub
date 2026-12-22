/**
 * Every tuning number and list of Capy Duel (docs/CAPY-PLAN.md). The fight's numbers started as the original's
 * (benjaminys04/capyduel, MIT); the oranges, islands, rivals and looks are the hub's.
 */

export type Kind = 'noodle' | 'pillow';

export const STEPS = 60; // fight steps a second
export const steps = (seconds: number) => Math.max(1, Math.round(seconds * STEPS));

export const FIGHT = {
  radius: 26,
  speed: 210, // a second
  /** From the middle: grass, then water as far as `shore`. */
  grass: 210,
  shore: 344,
  spawn: 135,
  countdown: steps(3),
  /** After this the capybara with more puff left wins the round. */
  limit: steps(60),
  /** The result of a round stays up this long. */
  rest: steps(2.6),
  attackBuffer: steps(0.15),
  rollBuffer: steps(0.35),
  flash: steps(0.12),
  react: steps(0.25),
  plunge: steps(0.3),
} as const;

export interface KindRules {
  name: string;
  weapon: string;
  about: string;
  puff: number;
  whack: number;
  windup: number;
  active: number;
  cooldown: number;
  reach: number;
  arc: number;
  /** Speed while winding up and whacking. */
  moveFactor: number;
  push: number;
  pushTime: number;
  roll: number;
  rollTime: number;
  rollRest: number;
  /** Every so many whacks in a row that land, one is a power whack. */
  combo: { hits: number; factor: number; push: number } | null;
}

export const KINDS: Record<Kind, KindRules> = {
  noodle: {
    name: 'Noodle', weapon: 'pool noodle', about: 'Quick whacks and lots of puff.',
    puff: 130, whack: 11, windup: steps(0.12), active: steps(0.1), cooldown: steps(0.42), reach: 86, arc: Math.PI / 2,
    moveFactor: 0.65, push: 58, pushTime: steps(0.15), roll: 120, rollTime: steps(0.25), rollRest: steps(3), combo: null,
  },
  pillow: {
    name: 'Pillow', weapon: 'pillow', about: 'Slow, big whacks. The third in a row is a power whack!',
    puff: 100, whack: 12, windup: steps(0.2), active: steps(0.1), cooldown: steps(0.8), reach: 86, arc: Math.PI / 2,
    moveFactor: 0.8, push: 78, pushTime: steps(0.2), roll: 120, rollTime: steps(0.45), rollRest: steps(2.5),
    combo: { hits: 3, factor: 2, push: 1.6 },
  },
};

/** Each orange on a capybara's head soaks up this much of a whack. */
export const ORANGE = 10;
export const MAX_ORANGES = 5;
/** Rounds to win. */
export const WINS = { friend: 3, solo: 2 } as const;
/** Two pupils who keep drawing stop here. */
export const MAX_BOUTS = 7;

export type IslandId = 'meadow' | 'ice' | 'mud' | 'tide' | 'spring';
export interface Island {
  id: IslandId;
  name: string;
  about: string;
  /** How quickly a capybara gets to the speed it wants (1: at once), and how much further whacks push. */
  grip: number;
  push: number;
  puddles: readonly { x: number; y: number; r: number }[];
  /** The grass left at the end, and the seconds it starts and stops shrinking. */
  tide: { to: number; from: number; until: number } | null;
  /** Seconds between oranges that pop up. */
  oranges: number | null;
}
const plain = { grip: 1, push: 1, puddles: [], tide: null, oranges: null };
export const ISLANDS: readonly Island[] = [
  { ...plain, id: 'meadow', name: 'Clover Meadow', about: 'Soft grass. Nothing tricky.' },
  { ...plain, id: 'ice', name: 'Slippy Ice', about: 'You slide, and whacks push further.', grip: 0.06, push: 1.3 },
  { ...plain, id: 'mud', name: 'Muddy Puddles', about: 'Mud is slow. Roll out of it!', puddles: [{ x: -62, y: 66, r: 58 }, { x: 70, y: -62, r: 62 }, { x: 96, y: 92, r: 36 }] },
  { ...plain, id: 'tide', name: 'Tide Island', about: 'The sea comes in, so the island shrinks.', tide: { to: 125, from: 5, until: 40 } },
  { ...plain, id: 'spring', name: 'Hot Spring', about: 'Oranges float up. Grab them!', oranges: 6 },
];
export const islandOf = (id: unknown): Island => ISLANDS.find((i) => i.id === id) ?? ISLANDS[0];
export const MUD_SPEED = 0.55;

/** Looks: a hat each and a colour for the scarf or headband. Won on the road; they change nothing in the fight. */
export const HATS = ['none', 'leaf', 'flower', 'party', 'beanie', 'cap', 'bucket', 'chef', 'bow', 'pirate', 'wizard', 'crown'] as const;
export type Hat = (typeof HATS)[number];
export const HAT_NAMES: Record<Hat, string> = {
  none: 'No hat', leaf: 'Lucky leaf', flower: 'Flower', party: 'Party hat', beanie: 'Beanie', cap: 'Cap', bucket: 'Bucket',
  chef: 'Chef hat', bow: 'Big bow', pirate: 'Pirate hat', wizard: 'Wizard hat', crown: 'Golden crown',
};
export const COLOURS = ['blue', 'red', 'green', 'pink', 'purple', 'orange', 'teal', 'yellow', 'night', 'gold', 'rainbow'] as const;
export type Colour = (typeof COLOURS)[number];

export interface Look {
  kind: Kind;
  hat: Hat;
  colour: Colour;
}

/** Hot Spring Road: 20 rivals, one after another. `skill` 0 to 1 is how well they fight, `good` how often they answer right. */
export interface Rival extends Look {
  name: string;
  island: IslandId;
  skill: number;
  good: number;
  says: string;
  /** Won with the first win. */
  gift: { hat: Hat } | { colour: Colour };
}
const r = (name: string, kind: Kind, hat: Hat, colour: Colour, island: IslandId, skill: number, good: number, gift: Rival['gift'], says: string): Rival =>
  ({ name, kind, hat, colour, island, skill, good, gift, says });
export const RIVALS: readonly Rival[] = [
  r('Biscuit', 'noodle', 'leaf', 'green', 'meadow', 0, 0.2, { hat: 'leaf' }, 'I only woke up a minute ago.'),
  r('Puddle', 'pillow', 'none', 'teal', 'meadow', 0.05, 0.3, { colour: 'green' }, 'My pillow is still warm.'),
  r('Clover', 'noodle', 'flower', 'pink', 'meadow', 0.12, 0.35, { hat: 'flower' }, 'Mind the daisies, please.'),
  r('Dumpling', 'pillow', 'chef', 'yellow', 'meadow', 0.2, 0.4, { colour: 'pink' }, 'Loser does the dishes!'),
  r('Frosty', 'noodle', 'beanie', 'teal', 'ice', 0.24, 0.4, { hat: 'beanie' }, 'Wheee! I can’t stop!'),
  r('Skates', 'pillow', 'none', 'purple', 'ice', 0.3, 0.45, { colour: 'teal' }, 'Watch me slide.'),
  r('Snowball', 'noodle', 'bow', 'red', 'ice', 0.36, 0.5, { hat: 'bow' }, 'Cold paws, warm heart.'),
  r('Glacier', 'pillow', 'beanie', 'blue', 'ice', 0.42, 0.55, { colour: 'purple' }, 'I never hurry.'),
  r('Mudpie', 'noodle', 'bucket', 'orange', 'mud', 0.46, 0.5, { hat: 'bucket' }, 'Mud is good for your fur.'),
  r('Squelch', 'pillow', 'leaf', 'green', 'mud', 0.5, 0.55, { colour: 'orange' }, 'Squish, squelch, whack!'),
  r('Boggy', 'noodle', 'cap', 'yellow', 'mud', 0.55, 0.6, { hat: 'cap' }, 'Bet you can’t catch me.'),
  r('Rumble', 'pillow', 'none', 'night', 'mud', 0.6, 0.6, { colour: 'yellow' }, 'Hear that? That’s my tummy.'),
  r('Coral', 'noodle', 'flower', 'orange', 'tide', 0.63, 0.6, { hat: 'party' }, 'The tide is on my side.'),
  r('Barnacle', 'pillow', 'pirate', 'red', 'tide', 0.68, 0.65, { hat: 'pirate' }, 'Arrr you ready?'),
  r('Pebble', 'noodle', 'party', 'pink', 'tide', 0.72, 0.65, { colour: 'night' }, 'It’s my birthday. Probably.'),
  r('Captain Splash', 'pillow', 'pirate', 'blue', 'tide', 0.78, 0.7, { hat: 'chef' }, 'Everybody into the water!'),
  r('Steamy', 'noodle', 'bucket', 'teal', 'spring', 0.82, 0.7, { hat: 'wizard' }, 'You look like you need a bath.'),
  r('Yuzu', 'pillow', 'chef', 'yellow', 'spring', 0.88, 0.75, { colour: 'rainbow' }, 'I smell oranges.'),
  r('Moonbeam', 'noodle', 'wizard', 'night', 'spring', 0.94, 0.8, { colour: 'gold' }, 'The stars say it’s close.'),
  r('Grand Capy', 'pillow', 'crown', 'rainbow', 'spring', 1, 0.85, { hat: 'crown' }, 'Show me what you’ve learned.'),
];
/** A rival's skill is this much of the number above; every loss to one in a row takes off EASE, up to MAX_EASE losses. */
export const TOP_SKILL = 0.8;
export const EASE = 0.05;
export const MAX_EASE = 6;
/** The first rivals are open at once, then this many more each school day (Unlimited today lifts it; replays are free). */
export const OPEN_AT_START = 3;
export const NEW_RIVALS_A_DAY = 1;
/** A computer player who steps in for a friend. */
export const STAND_IN = { skill: 0.4, good: 0.6 };
