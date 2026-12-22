/** Every number, place, rival, car, paint and roof topper in Delivery Dash (docs/DASH-PLAN.md). Change the game here. */

/** The city is always the same one, so a pupil gets to know its streets. */
export const CITY_SEED = 11;

export type Kind = 'gates' | 'parcels' | 'stunts';
export const KINDS: Record<Kind, { name: string; emoji: string; about: string }> = {
  gates: { name: 'Gate Race', emoji: '🏁', about: 'First through all eight gates wins.' },
  parcels: { name: 'Parcel Dash', emoji: '📦', about: 'Pick up, drop off, twice. First one done wins.' },
  stunts: { name: 'Stunt Show', emoji: '🤸', about: 'One minute of jumps, flips and drifts. Most points wins.' },
};
export const KIND_IDS = Object.keys(KINDS) as Kind[];

export const LEG = {
  gates: 8,
  /** Stops in a Parcel Dash: pick up, drop off, pick up, drop off. */
  stops: 4,
  /** How near counts: through a gate, and beside a shop or house. Metres. */
  gateRadius: 9.5,
  stopRadius: 10,
  countdownMs: 3200,
  stuntMs: 60_000,
  /** A race nobody has finished stops here, and whoever is further on wins. */
  longestMs: 150_000,
  restMs: 4500,
  /** The longest the start waits for a device still building the city. */
  loadMs: 20_000,
  /** The fastest a car can really go over a few seconds (metres a second): a device that says more is not believed. */
  fastest: 78,
};
/** Legs to win a match with a friend (best of three), and the most legs with draws. */
export const FRIEND_LEGS: readonly Kind[] = ['gates', 'parcels', 'stunts'];
export const MAX_LEGS = 5;

export type PlaceId = 'fair' | 'point' | 'plaza' | 'yard' | 'sky';
/** `zone`: the landmark in shared/dash/city/city.ts CITY_ZONES that the races stay round. */
export const PLACES: readonly { id: PlaceId; name: string; zone: string; about: string; colours: [string, string] }[] = [
  { id: 'fair', name: 'Sunset Fair', zone: 'festival', about: 'Round the big wheel by the beach.', colours: ['#c9366b', '#e88a3a'] },
  { id: 'point', name: 'Lighthouse Point', zone: 'harbor', about: 'Along the wharf, past the boats.', colours: ['#12708a', '#2fa89a'] },
  { id: 'plaza', name: 'Rocket Plaza', zone: 'skyline', about: 'Tall towers and one very big rocket.', colours: ['#5a3fb0', '#8d5bd0'] },
  { id: 'yard', name: 'Freight Yard', zone: 'freight', about: 'Cranes, crates and jump gates.', colours: ['#a34a12', '#d9861f'] },
  { id: 'sky', name: 'Sky Jump', zone: 'megaramp', about: 'The biggest ramps in the city.', colours: ['#a3258c', '#5b45c9'] },
];
export const placeOf = (id: unknown) => PLACES.find((p) => p.id === id) ?? PLACES[0];

export const CARS = ['taxi', 'hatch', 'sedan', 'van', 'sports'] as const;
export type Car = (typeof CARS)[number];
export const CAR_NAMES: Record<Car, string> = { taxi: 'Taxi', hatch: 'Zippy hatchback', sedan: 'Smooth sedan', van: 'Big van', sports: 'Sports car' };

export const PAINTS = { yellow: '#ffc000', red: '#e02b2b', blue: '#1f6fe0', green: '#23a455', pink: '#f2559c', orange: '#ff7a1a', purple: '#7d45d6', mint: '#4fd8b8', white: '#f4f2ea', black: '#2b2d38' } as const;
export type Paint = keyof typeof PAINTS;
export const PAINT_IDS = Object.keys(PAINTS) as Paint[];

export const TOPS = ['none', 'cone', 'duck', 'star', 'cactus', 'shark', 'rainbow', 'pizza', 'crown'] as const;
export type Top = (typeof TOPS)[number];
export const TOP_NAMES: Record<Top, string> = { none: 'Nothing', cone: 'Road cone', duck: 'Rubber duck', star: 'Gold star', cactus: 'Cactus', shark: 'Shark fin', rainbow: 'Rainbow', pizza: 'Giant pizza', crown: 'Crown' };

export interface Look { car: Car; paint: Paint; top: Top }
export const FIRST_LOOK: Look = { car: 'taxi', paint: 'yellow', top: 'none' };

export type Gift = { car: Car } | { paint: Paint } | { top: Top };
export interface Rival extends Look {
  name: string;
  place: PlaceId;
  /** How fast and tidy they drive, 0 to 1. */
  skill: number;
  /** How often they get their maths right. */
  good: number;
  /** One leg, or best of three. */
  legs: readonly Kind[];
  says: string;
  gift: Gift;
}
const r = (name: string, place: PlaceId, skill: number, legs: string, look: [Car, Paint, Top], gift: Gift, says: string): Rival => ({
  name, place, skill, good: 0.45 + skill * 0.35, says, gift, car: look[0], paint: look[1], top: look[2],
  legs: [...legs].map((c) => (c === 'g' ? 'gates' : c === 'p' ? 'parcels' : 'stunts')),
});
/** Bay Road: 20 drivers, four in each part of the city. The first three each show one kind of leg. */
export const RIVALS: readonly Rival[] = [
  r('Dot', 'fair', 0.06, 'g', ['hatch', 'mint', 'none'], { paint: 'blue' }, 'I only got my licence this morning!'),
  r('Biscuit', 'fair', 0.1, 'p', ['van', 'orange', 'none'], { top: 'cone' }, 'I stop for snacks. Lots of snacks.'),
  r('Wobbly Bob', 'fair', 0.14, 's', ['taxi', 'green', 'cone'], { paint: 'green' }, 'Watch this! Or maybe don’t.'),
  r('Candy', 'fair', 0.2, 'gps', ['hatch', 'pink', 'star'], { car: 'hatch' }, 'The big wheel is my home. Keep up!'),
  r('Skipper', 'point', 0.24, 'pgs', ['sedan', 'blue', 'none'], { top: 'duck' }, 'Ahoy! These wharves are mine.'),
  r('Nana Zoom', 'point', 0.28, 'gsp', ['taxi', 'purple', 'none'], { paint: 'pink' }, 'I’ve been driving for seventy years, dear.'),
  r('Gull', 'point', 0.32, 'spg', ['hatch', 'white', 'none'], { top: 'star' }, 'Are those chips in your parcel?'),
  r('Foghorn', 'point', 0.36, 'pgs', ['van', 'red', 'none'], { car: 'sedan' }, 'You’ll hear me before you see me!'),
  r('Beep', 'plaza', 0.4, 'gps', ['sedan', 'mint', 'star'], { paint: 'orange' }, 'I have worked out the quickest way. Beep.'),
  r('Lady Lane', 'plaza', 0.44, 'spg', ['sedan', 'black', 'crown'], { top: 'cactus' }, 'Do try not to scratch my paint.'),
  r('Turbo Tim', 'plaza', 0.48, 'gsp', ['sports', 'orange', 'none'], { paint: 'purple' }, 'Brakes? Never heard of them.'),
  r('Comet', 'plaza', 0.52, 'sgp', ['sports', 'purple', 'star'], { car: 'van' }, 'Three, two, one, gone!'),
  r('Crash Carter', 'yard', 0.56, 'pgs', ['van', 'yellow', 'cone'], { top: 'shark' }, 'It’s not a dent. It’s a dimple.'),
  r('Rusty', 'yard', 0.6, 'gps', ['taxi', 'orange', 'cactus'], { paint: 'mint' }, 'She’s old, but she’s quick.'),
  r('Big Lift', 'yard', 0.64, 'psg', ['van', 'black', 'shark'], { top: 'rainbow' }, 'I carry pianos for fun.'),
  r('Sparks', 'yard', 0.68, 'sgp', ['sports', 'red', 'none'], { car: 'sports' }, 'See the sparks? That’s me, winning.'),
  r('Loop', 'sky', 0.72, 'spg', ['hatch', 'purple', 'rainbow'], { paint: 'white' }, 'The road is only for take-off.'),
  r('Jet', 'sky', 0.77, 'gsp', ['sports', 'white', 'star'], { top: 'pizza' }, 'Blink and you’ll miss me.'),
  r('The Postie', 'sky', 0.82, 'psg', ['van', 'red', 'crown'], { paint: 'black' }, 'Rain, hail or shine, I am never late.'),
  r('Queen Dash', 'sky', 0.88, 'gps', ['sports', 'black', 'crown'], { top: 'crown' }, 'This city is mine. Show me what you’ve got.'),
];
export const OPEN_AT_START = 3;
export const NEW_RIVALS_A_DAY = 1;

/** Each loss in a row to a rival takes this much off their skill, at most MAX_EASE times. */
export const EASE = 0.09;
export const MAX_EASE = 5;
/** The computer's driving when it steps in for a friend, and its maths. */
export const STAND_IN = { skill: 0.4, good: 0.6 };

/** The computer's cars, from their skill. Metres and seconds. */
export const DRIVE = { slow: 14, more: 16, corner: 9, cornerMore: 6, speedUp: 13, brake: 26, perCell: 1.1, cellMs: 12_000 };
/** The computer's Stunt Show: a trick every so many seconds, for so many points. */
export const TRICKS = { every: 6.2, sooner: 3.2, points: 260, more: 620 };
/** A device's stunt points come in at most this fast (points a second, and saved up). */
export const STUNT_RATE = { perSecond: 420, most: 4200 };
