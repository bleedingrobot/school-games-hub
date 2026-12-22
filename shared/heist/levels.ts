/**
 * Carrot Heist's 30 gardens (docs/HEIST-PLAN.md), as plain numbers: one screen each, 1120 wide and 520 high, y going down,
 * the ground at 442. Ledges sit on three layers a loaded rabbit can always hop between (field.ts works out every way round, and
 * duo.test.ts checks that a rabbit with a full basket can reach every carrot and get home).
 */
export const W = 1120;
export const H = 520;
export const GROUND = 442;
/** The three ledge layers. */
const A = 340;
const B = 240;
const C = 142;

export interface Ledge { x: number; y: number; w: number; /** A roof: no dropping down through it. */ solid?: boolean }
/** A ledge that goes to and fro (or up and down): from (x, y) to (x + dx, y + dy) and back every `ms`. */
export interface Mover extends Ledge { dx: number; dy: number; ms: number }
export interface Shed { x1: number; x2: number; /** Which wall is the door. */ door: 0 | 1; /** Where the plate is that opens it. */ plate: [number, number] }

export interface Level {
  name: string;
  world: number;
  /** Carrots to bring home, and the seconds for it. */
  target: number;
  time: number;
  ledges: Ledge[];
  movers: Mover[];
  beds: [number, number][];
  burrows: number[];
  /** Where the giant golden carrot grows. */
  giant: [number, number];
  springs: [number, number][];
  /** Updraughts: from x1 to x2, lifting as high as `top`. */
  winds: [number, number, number][];
  mud: [number, number][];
  shed: Shed | null;
  /** Where possums live, one for each. */
  dens: number[];
  /** Seconds between a scarecrow's tomatoes, a magpie's water balloons, and presents (0: none). */
  tomatoes: number;
  balloons: number;
  presents: number;
  tip: string;
}

export const WORLDS = ['Home Garden', 'Windmill Hill', 'Pumpkin Farm', 'Whispering Woods', 'Midnight Market'] as const;
export const PER_WORLD = 6;
export const SHED_H = 96;

/** A ledge as written below: x, layer, width, and how many carrots grow on it. */
type L = [x: number, y: number, w: number, carrots: number];
interface Written extends Partial<Pick<Level, 'burrows' | 'springs' | 'winds' | 'mud' | 'dens' | 'tomatoes' | 'balloons' | 'presents' | 'movers' | 'shed'>> {
  /** Carrots in the ground, by x. */
  soil: number[];
  ledges: L[];
  /** Carrots in the shed. */
  inside?: number;
  giant: [number, number];
}

function level(world: number, name: string, target: number, time: number, tip: string, w: Written): Level {
  const spread = (x: number, wide: number, n: number, y: number) => Array.from({ length: n }, (_, i): [number, number] => [Math.round(x + (wide * (i + 0.5)) / n), y]);
  const shed = w.shed ?? null;
  return {
    name, world, target, time, tip,
    ledges: [...w.ledges.map(([x, y, wide]) => ({ x, y, w: wide })), ...(shed ? [{ x: shed.x1, y: GROUND - SHED_H, w: shed.x2 - shed.x1, solid: true }] : [])],
    movers: w.movers ?? [],
    beds: [...w.soil.map((x): [number, number] => [x, GROUND]), ...w.ledges.flatMap(([x, y, wide, n]) => spread(x, wide, n, y)), ...(shed ? spread(shed.x1 + 12, shed.x2 - shed.x1 - 24, w.inside ?? 6, GROUND) : [])],
    burrows: w.burrows ?? [64, W - 64], giant: w.giant, springs: w.springs ?? [], winds: w.winds ?? [], mud: w.mud ?? [], shed, dens: w.dens ?? [],
    tomatoes: w.tomatoes ?? 0, balloons: w.balloons ?? 0, presents: w.presents ?? 0,
  };
}

export const LEVELS: readonly Level[] = [
  // Home Garden: pulling, carrying, tossing.
  level(0, 'First Harvest', 32, 90, 'Run over carrots to pull them, then hop in a burrow to bank them.', {
    soil: [240, 310, 380, 450, 520, 600, 670, 740, 810, 880], ledges: [[250, A, 190, 2], [680, A, 190, 2], [465, B, 190, 2]], giant: [560, B],
  }),
  level(0, 'Beanstalk Steps', 38, 90, 'A full basket is ten carrots. Bank all ten at once for three extra!', {
    soil: [260, 340, 420, 700, 780, 860], ledges: [[200, A, 150, 2], [400, B, 150, 2], [570, B, 150, 2], [770, A, 150, 2], [485, A, 150, 2]], giant: [560, GROUND],
  }),
  level(0, 'Springy Toadstools', 44, 90, 'Jump on a red toadstool to bounce right up high.', {
    soil: [220, 300, 460, 540, 580, 660, 820, 900], ledges: [[230, B, 170, 3], [720, B, 170, 3], [460, C, 200, 3]], springs: [[380, GROUND], [740, GROUND]], giant: [560, C],
  }),
  level(0, 'Toss and Catch', 42, 95, 'Only one burrow! Toss your basket to your mate and they can run it home.', {
    soil: [360, 440, 620, 700, 780, 860, 940, 1020], ledges: [[320, A, 170, 2], [560, B, 170, 2], [820, A, 190, 3]], burrows: [64], giant: [960, GROUND],
  }),
  level(0, 'The Cheeky Possum', 46, 95, 'Watch out for the possum! Land on its head to get your carrots back.', {
    soil: [230, 310, 390, 470, 650, 730, 810, 890], ledges: [[220, A, 160, 2], [740, A, 160, 2], [440, A, 240, 2], [470, B, 180, 2]], dens: [560], giant: [560, B],
  }),
  level(0, 'Garden Party', 62, 105, 'Everything at once. Share out the garden and look after each other!', {
    soil: [220, 290, 420, 490, 630, 700, 830, 900], ledges: [[200, A, 160, 2], [760, A, 160, 2], [440, A, 240, 2], [280, B, 170, 2], [670, B, 170, 2], [470, C, 180, 3]], springs: [[560, A]], dens: [560], giant: [560, C],
  }),
  // Windmill Hill: updraughts and moving ledges.
  level(1, 'Up the Breeze', 46, 90, 'Step into the swirling wind and hold jump. Up you go!', {
    soil: [220, 300, 380, 740, 820, 900], ledges: [[330, B, 170, 3], [620, B, 170, 3], [180, A, 130, 2], [810, A, 130, 2]], winds: [[510, 610, 150]], giant: [705, B],
  }),
  level(1, 'Sail Rides', 48, 95, 'Hop on a sail and let it carry you.', {
    soil: [240, 320, 400, 720, 800, 880], ledges: [[180, A, 150, 2], [790, A, 150, 2], [290, B, 150, 3], [680, B, 150, 3]], movers: [{ x: 440, y: 300, w: 110, dx: 130, dy: 0, ms: 5200 }], giant: [560, GROUND],
  }),
  level(1, 'Kite Corner', 50, 90, 'The top ledge is full of carrots. Take the wind up, then toss them down!', {
    soil: [360, 440, 520, 600, 680, 760], ledges: [[300, C, 240, 4], [580, C, 240, 4], [220, A, 150, 2], [750, A, 150, 2]], winds: [[180, 280, 100], [840, 940, 100]], giant: [420, C],
  }),
  level(1, 'Stepping Crates', 50, 95, 'Little ledges, big jumps. Hop on your mate’s head for an extra high one.', {
    soil: [250, 560, 870], ledges: [[190, A, 90, 2], [330, B, 90, 2], [450, A, 90, 2], [580, A, 90, 2], [700, B, 90, 2], [840, A, 90, 2], [495, C, 130, 2]], movers: [{ x: 460, y: 240, w: 80, dx: 120, dy: 0, ms: 4600 }], springs: [[305, GROUND], [815, GROUND]], giant: [560, C],
  }),
  level(1, 'Possum Picnic', 48, 95, 'Somebody told the possum about the picnic. Keep moving when your basket is full!', {
    soil: [230, 310, 390, 730, 810, 890], ledges: [[230, A, 180, 3], [710, A, 180, 3], [360, B, 140, 2], [620, B, 140, 2]], winds: [[515, 605, 140]], dens: [470], giant: [430, B],
  }),
  level(1, 'The Big Windy', 64, 110, 'Two winds, two sails and a possum. Plan your way home!', {
    soil: [230, 300, 480, 560, 640, 820, 890], ledges: [[180, A, 140, 2], [800, A, 140, 2], [430, A, 260, 3], [180, C, 170, 3], [770, C, 170, 3], [470, B, 180, 2]], winds: [[350, 420, 90], [700, 770, 90]],
    movers: [{ x: 390, y: 160, w: 90, dx: 250, dy: 0, ms: 7000 }], dens: [560], giant: [560, B],
  }),
  // Pumpkin Farm: tomatoes, mud, presents and the first shed.
  level(2, 'Tomato Trouble', 56, 95, 'The scarecrow lobs tomatoes. See a red ring? Get out of it!', {
    soil: [230, 310, 390, 470, 650, 730, 810, 890], ledges: [[230, A, 170, 2], [475, B, 170, 3], [720, A, 170, 2]], tomatoes: 3.6, giant: [560, GROUND],
  }),
  level(2, 'Muddy Boots', 58, 95, 'Mud is slow going. The ledges are quicker!', {
    soil: [330, 400, 470, 560, 650, 720, 790], ledges: [[180, A, 170, 2], [400, A, 140, 2], [580, A, 140, 2], [770, A, 170, 2], [290, B, 150, 2], [680, B, 150, 2]], mud: [[300, 830]], giant: [560, GROUND],
  }),
  level(2, 'Presents from Above', 72, 95, 'Grab the parachute presents: quick boots, or two carrots for every one.', {
    soil: [230, 310, 390, 470, 650, 730, 810, 890], ledges: [[200, A, 160, 2], [760, A, 160, 2], [350, B, 160, 2], [610, B, 160, 2], [480, C, 160, 2]], presents: 7, tomatoes: 5, giant: [560, C],
  }),
  level(2, 'The Locked Shed', 46, 95, 'One rabbit stands on the plate, and the shed door opens for the other!', {
    soil: [230, 310, 390, 840, 910], ledges: [[210, A, 160, 2], [300, B, 160, 2], [800, A, 150, 2]], shed: { x1: 500, x2: 740, door: 0, plate: [330, GROUND] }, inside: 8, giant: [860, A],
  }),
  level(2, 'Splat Alley', 64, 95, 'Two rings at once means two tomatoes. Zoom through!', {
    soil: [240, 330, 420, 510, 610, 700, 790, 880], ledges: [[250, A, 130, 2], [430, B, 260, 4], [740, A, 130, 2]], tomatoes: 2, mud: [[470, 650]], giant: [560, B],
  }),
  level(2, 'Scarecrow Showdown', 80, 115, 'Shed, tomatoes and a possum. Toss carrots out of the shed to go faster!', {
    soil: [230, 300, 370, 880, 940], ledges: [[190, A, 160, 2], [360, B, 150, 2], [610, B, 150, 3], [830, A, 150, 3], [480, C, 150, 2]], shed: { x1: 560, x2: 790, door: 0, plate: [270, A] }, inside: 8, tomatoes: 4, dens: [450], presents: 9, giant: [555, C],
  }),
  // Whispering Woods: magpies and more possums.
  level(3, 'Magpie Morning', 62, 95, 'Magpies drop water balloons. Watch for the blue rings!', {
    soil: [230, 310, 390, 470, 650, 730, 810, 890], ledges: [[210, A, 170, 2], [740, A, 170, 2], [340, B, 170, 2], [610, B, 170, 2]], balloons: 4, giant: [425, B],
  }),
  level(3, 'Hollow Logs', 64, 100, 'Toadstools inside, logs outside. There is always another way round.', {
    soil: [240, 480, 560, 640, 880], ledges: [[200, B, 180, 3], [740, B, 180, 3], [430, A, 260, 3], [440, C, 240, 4]], springs: [[330, GROUND], [790, GROUND]], balloons: 5, dens: [560], giant: [560, C],
  }),
  level(3, 'Two Possums', 72, 105, 'Two possums! Bank little and often, or let your mate guard you.', {
    soil: [230, 310, 390, 470, 650, 730, 810, 890], ledges: [[230, A, 160, 2], [480, A, 160, 2], [730, A, 160, 2], [350, B, 160, 2], [610, B, 160, 2]], dens: [430, 690], presents: 9, giant: [560, A],
  }),
  level(3, 'The Treehouse', 80, 105, 'All the best carrots are up the tree. Someone up, someone down?', {
    soil: [260, 340, 780, 860], ledges: [[300, A, 130, 2], [690, A, 130, 2], [400, B, 320, 5], [430, C, 260, 5]], movers: [{ x: 210, y: 180, w: 90, dx: 0, dy: 200, ms: 6000 }, { x: 820, y: 380, w: 90, dx: 0, dy: -200, ms: 6000 }], balloons: 4.5, giant: [560, C],
  }),
  level(3, 'Shed in the Shade', 50, 100, 'The plate is up high this time. Who is going up?', {
    soil: [230, 310, 390, 470], ledges: [[190, A, 150, 2], [330, B, 150, 2], [540, B, 150, 2], [890, A, 130, 2]], shed: { x1: 580, x2: 840, door: 0, plate: [400, B] }, inside: 9, dens: [500], balloons: 6, giant: [270, A],
  }),
  level(3, 'The Owl’s Oak', 92, 120, 'Wind, possums and magpies. You two have got this!', {
    soil: [230, 300, 420, 490, 630, 700, 820, 890], ledges: [[180, A, 150, 2], [790, A, 150, 2], [440, A, 240, 3], [260, B, 150, 2], [710, B, 150, 2], [450, C, 220, 4]], winds: [[520, 600, 80]], dens: [380, 740], balloons: 4, presents: 10, giant: [560, C],
  }),
  // Midnight Market: everything, by lantern light.
  level(4, 'Lantern Lane', 76, 100, 'Everybody is awake at the midnight market. Quiet paws!', {
    soil: [230, 310, 390, 470, 650, 730, 810, 890], ledges: [[190, A, 140, 2], [370, A, 140, 2], [610, A, 140, 2], [790, A, 140, 2], [280, B, 140, 2], [700, B, 140, 2]], tomatoes: 4, dens: [560], giant: [560, GROUND],
  }),
  level(4, 'Gate Keepers', 58, 100, 'The shed grows the most. Take turns on the plate!', {
    soil: [220, 290, 860], ledges: [[170, A, 160, 2], [330, B, 140, 2], [650, B, 140, 2], [850, A, 150, 2]], shed: { x1: 440, x2: 740, door: 1, plate: [800, GROUND] }, inside: 11, tomatoes: 4.5, giant: [400, B],
  }),
  level(4, 'Sky Stairs', 68, 100, 'One burrow, lots of stairs. Toss from step to step!', {
    soil: [260, 340, 420], ledges: [[430, A, 130, 2], [580, B, 130, 3], [730, C, 170, 4], [880, B, 130, 3], [980, A, 120, 2], [250, A, 130, 2]], burrows: [64], springs: [[660, GROUND]], balloons: 5, dens: [780], giant: [815, C],
  }),
  level(4, 'Magpie Storm', 96, 110, 'It is raining water balloons! Keep looking up.', {
    soil: [230, 310, 390, 470, 650, 730, 810, 890], ledges: [[220, A, 150, 2], [750, A, 150, 2], [400, B, 320, 5], [230, C, 140, 2], [750, C, 140, 2]], balloons: 1.8, presents: 7, winds: [[520, 600, 160]], giant: [820, C],
  }),
  level(4, 'Sneak Past', 78, 110, 'Mud, possums and a locked shed. Stick together.', {
    soil: [240, 310, 380, 450, 910], ledges: [[190, A, 150, 2], [370, A, 130, 2], [280, B, 150, 3], [560, B, 170, 3], [850, A, 150, 2]], shed: { x1: 560, x2: 810, door: 0, plate: [345, B] }, inside: 9, mud: [[340, 500]], dens: [470, 880], presents: 9, giant: [645, B],
  }),
  level(4, 'The Great Carrot Heist', 115, 130, 'The biggest harvest of all. Good luck, you two!', {
    soil: [220, 290, 360, 880, 940], ledges: [[170, A, 150, 2], [350, A, 120, 2], [250, B, 160, 3], [470, B, 170, 3], [700, B, 150, 3], [860, A, 160, 2], [360, C, 160, 3], [590, C, 160, 3]], shed: { x1: 520, x2: 780, door: 0, plate: [410, A] }, inside: 9, tomatoes: 4, balloons: 6, dens: [450, 840], presents: 8,
    giant: [440, C],
  }),
];

/** Moonlight Raid: endless. Every two hampers the rabbits move on to another garden, each harder than the last. */
export const RAID = 0;
export const RAID_MOST = 40;
export const RAID_START_MS = 70_000;
export const HAMPERS_A_GARDEN = 2;
export const hamperOf = (n: number) => Math.min(44, 16 + 2 * n);
export const hamperMs = (n: number) => Math.max(9_000, 24_000 - n * 1200);
/** The garden (1 to 30) for a raid's `n`th stop. */
export function raidGarden(seed: number, stop: number): number {
  const world = Math.min(4, stop);
  return world * PER_WORLD + 1 + (Math.imul(seed ^ (stop * 7919), 2654435761) >>> 0) % PER_WORLD;
}
