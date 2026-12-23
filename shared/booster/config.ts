/** Every tuning number of Booster Draft (docs/BOOSTER-PLAN.md), the Tour's tables, the Parade and the wrappers. After a change: node scripts/booster-sim.mjs. */
import { CARDS } from './cards';

export const ROUNDS = 4;
/** Cards in a pack, and how many you keep before the rest are thrown in the box. */
export const PACK = 5;
export const PICKS = 3;
export const LINE = 6;
/** The most seats at one table: a whole class. */
export const MOST_SEATS = 32;
/** A class table is filled with computer players up to this many (and always an even number). */
export const FEWEST_SEATS = 6;
/** Chances of a small, middle and big creature in each round's packs. */
export const TIERS: readonly (readonly [number, number, number])[] = [[80, 20, 0], [40, 52, 8], [15, 55, 30], [5, 45, 50]];
export const QUESTIONS = 2;
/** Snacks for 0, 1 and 2 right: the first is worth the most, so long questions aren't unfair. */
export const SNACKS = [0, 2, 3] as const;
/** A snack: +1 bump and +1 heart for keeps. */
export const SNACK_BUMP = 1;
export const SNACK_HEARTS = 1;
/** Keep two cards from one pack. */
export const GRAB_COST = 2;
/** Crowns for winning a battle: the round's number. A draw is one each. */
export const crowns = (round: number, won: boolean | null) => (won === null ? 1 : won ? round : 0);

/** A class table's clocks, ms. (At home there are none.) */
export const PICK_MS = 25_000;
export const READY_MS = 75_000;
export const RESULT_MS = 4500;
export const MOST_BATTLE_MS = 45_000;
/** One step of a battle on the screen. */
export const STEP_MS = { meet: 1100, cheer: 1000, bump: 850, quick: 700, zap: 750, grow: 650, bubble: 600, pop: 600, out: 480, end: 900 } as const;

export interface Twist {
  /** Only these teams are in the packs (else four of the six, by chance). */
  teams?: readonly number[];
  pack?: number;
  line?: number;
  snacks?: number;
  bubbles?: boolean;
  topsy?: boolean;
  loved?: number;
  /** In a hundred: how many cards are already level 2. */
  shiny?: number;
  /** Bigger creatures this many rounds sooner. */
  sooner?: number;
}
export interface Stop { name: string; host: string; emoji: string; hello: string; seats: 4 | 6 | 8; skill: number; twist: Twist; rule: string }

const T = (name: string, host: string, emoji: string, hello: string, seats: 4 | 6 | 8, skill: number, twist: Twist, rule: string): Stop => ({ name, host, emoji, hello, seats, skill, twist, rule });
/** The Tour: a table a day. Everyone there opens the same packs; the twist changes what is worth keeping. */
export const TOUR: readonly Stop[] = [
  T('Kitchen Table', 'Nana Possum', '🫖', 'Sit down, dear. Pick a card and pass them on.', 4, 0, { teams: [0, 5, 1] }, 'Sprouts, Splashers and Fluffs only.'),
  T('Tree House', 'Milo Mouse', '🐭', 'Password? Just kidding, come up!', 4, 0.1, { teams: [3, 4, 5] }, 'Cogs, Spooks and Fluffs only.'),
  T('Beach Towel', 'Sandy Seal', '🦭', 'Mind the sand on the cards!', 6, 0.1, { teams: [1, 2, 0], loved: 1 }, 'Every Splasher starts with +1/+1.'),
  T('Bubble Bath', 'Rub-a-Duck', '🛁', 'Everyone gets a bubble!', 6, 0.2, { bubbles: true }, 'Every creature starts with a bubble.'),
  T('Snack Bar', 'Chef Hedgehog', '🦔', 'Eat up! Your team is hungry.', 6, 0.25, { snacks: 4 }, 'Start with 4 snacks.'),
  T('Greenhouse', 'Lady Ladybird', '🐞', 'Everything grows in here.', 6, 0.3, { teams: [0, 1, 4, 5], loved: 0 }, 'Every Sprout starts with +1/+1.'),
  T('Big Pack Shack', 'Moose Malone', '🫎', 'Bigger packs, harder choices!', 6, 0.35, { pack: 7 }, 'Seven cards in every pack.'),
  T('Robot Garage', 'Beep Junior', '🤖', 'Beep. Boop. Best team wins.', 8, 0.4, { teams: [3, 2, 5, 1], loved: 3 }, 'Every Cog starts with +1/+1.'),
  T('Tiny Tent', 'Colonel Cricket', '🦗', 'There’s only room for four!', 6, 0.45, { line: 4 }, 'Only four in your line.'),
  T('Topsy-Turvy Barn', 'Upsy Bat', '🦇', 'Everything is the wrong way round here!', 6, 0.5, { topsy: true }, 'The back of your line goes first.'),
  T('Haunted Hall', 'Lord Moth', '🕯️', 'Boo! Did I scare you? No? Oh.', 8, 0.5, { teams: [4, 0, 2, 3], loved: 4 }, 'Every Spook starts with +1/+1.'),
  T('Gold Card Club', 'Foxglove', '🦊', 'Some of my cards are extra shiny.', 6, 0.55, { shiny: 25 }, 'One card in four is already level 2.'),
  T('Storm Tower', 'Zappy Yak', '🐃', 'Hold on to your fur!', 8, 0.6, { teams: [2, 1, 3, 4], loved: 2 }, 'Every Spark starts with +1/+1.'),
  T('Long Table', 'Sausage Dog', '🌭', 'Plenty of room for everybody!', 6, 0.65, { line: 8 }, 'Eight in your line.'),
  T('Dragon’s Den', 'Ember', '🐲', 'Only big ones here. Rawr!', 8, 0.7, { sooner: 1 }, 'Big creatures come sooner.'),
  T('Ice Palace', 'Queen Penguin', '🐧', 'Everyone keeps cool and gets a bubble.', 8, 0.75, { bubbles: true, teams: [1, 5, 3, 0] }, 'Every creature starts with a bubble.'),
  T('Moon Base', 'Astro Otter', '🦦', 'It’s all upside down up here.', 8, 0.8, { topsy: true, shiny: 15 }, 'The back goes first, and some cards are level 2.'),
  T('Feast Hall', 'King Bear', '🐻', 'Eat! Then bump!', 8, 0.85, { snacks: 6, loved: 5 }, 'Start with 6 snacks. Every Fluff starts with +1/+1.'),
  T('Card Castle', 'Princess Pangolin', '👸', 'You have passed very well to get here.', 8, 0.95, { pack: 6, sooner: 1 }, 'Six in a pack, and big creatures come sooner.'),
  T('Grand Final', 'The Shuffler', '🎩', 'So. You want my crown?', 8, 1, { snacks: 2 }, 'No tricks. Just the best team.'),
];
export const TOUR_OPEN = 3;
export const NEW_A_DAY = 1;
/** Each time you miss the top half, the table's players get this much easier, up to MOST_HELP times. */
export const HELP = 0.25;
export const MOST_HELP = 4;

/** The Parade: one army, no table. Open a pack, keep one card, meet the next line. */
export const PARADE = { hearts: 3, start: 3, pack: 4, questionsEvery: 2 } as const;

/** Pack wrappers, won with Tour stars. */
export const WRAPPERS: readonly { name: string; stars: number; a: string; b: string; mark: string }[] = [
  { name: 'Sunny', stars: 0, a: '#ffb21a', b: '#e4572e', mark: '★' },
  { name: 'Ocean', stars: 3, a: '#36b7e8', b: '#1b4f9c', mark: '≈' },
  { name: 'Jungle', stars: 7, a: '#7ccb4c', b: '#1d7a4c', mark: '❧' },
  { name: 'Bubblegum', stars: 12, a: '#ff9ad1', b: '#c43a8f', mark: '●' },
  { name: 'Midnight', stars: 18, a: '#5a54c9', b: '#1c1b4b', mark: '☾' },
  { name: 'Lava', stars: 24, a: '#ff7a2f', b: '#7d1616', mark: '▲' },
  { name: 'Frost', stars: 31, a: '#dff6ff', b: '#6aa9d8', mark: '❄' },
  { name: 'Galaxy', stars: 39, a: '#a04de0', b: '#14174d', mark: '✦' },
  { name: 'Rainbow', stars: 48, a: '#ff5f6d', b: '#2fb5c7', mark: '♥' },
  { name: 'Solid Gold', stars: 58, a: '#ffe680', b: '#b57a00', mark: '♛' },
];

export const HOUSE_NAMES = ['Biscuit', 'Pickles', 'Waffles', 'Noodle', 'Jellybean', 'Marbles', 'Teapot', 'Sprocket', 'Pudding', 'Doodle', 'Crumpet', 'Zigzag', 'Muddle', 'Tinker', 'Bramble', 'Fidget',
  'Popcorn', 'Custard', 'Wobbles', 'Button', 'Peaches', 'Scooter', 'Pebble', 'Gizmo', 'Truffle', 'Bongo', 'Ziggy', 'Mittens', 'Turnip', 'Fudge', 'Dizzy', 'Banjo'];
export const byTier = (tier: number) => CARDS.flatMap((c, i) => (c.tier === tier ? [i] : []));
