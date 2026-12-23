/**
 * Every card in Rumblewild (docs/RUMBLE-PLAN.md): four crews of critters, the wild ones any crew may use, and the four
 * champions. A card's place in CARDS is its number in saves and messages, so add new ones at the END. The board, the
 * moves and most kinds of ability follow OpenDuelyst (CC0); the critters, names, words and numbers are ours.
 */

/** What a critter can do all the time, one bit each. */
export const K = { guard: 1, reach: 2, fly: 4, dash: 8, drop: 16, swift: 32, bubble: 64, sweep: 128 } as const;
export type Keyword = keyof typeof K;

export const KEYWORDS: Record<Keyword, { name: string; emoji: string; about: string }> = {
  guard: { name: 'Guard', emoji: '🛡️', about: 'Foes next to it can’t move away, and must bonk it first.' },
  reach: { name: 'Reach', emoji: '🎯', about: 'Bonks from any distance.' },
  fly: { name: 'Fly', emoji: '🪽', about: 'Moves to any free square.' },
  dash: { name: 'Dash', emoji: '⚡', about: 'Can move and bonk the turn it arrives.' },
  drop: { name: 'Drop in', emoji: '🪂', about: 'Can arrive on any free square.' },
  swift: { name: 'Swift', emoji: '👟', about: 'Moves up to 4 squares.' },
  bubble: { name: 'Bubble', emoji: '🫧', about: 'The first hurt it takes just pops the bubble.' },
  sweep: { name: 'Sweep', emoji: '🌀', about: 'Bonks every foe next to it at once.' },
};

/** What the player picks for a card's effect. `near`: next to the critter that has just arrived. */
export type Aim = 'foe' | 'foeCritter' | 'pal' | 'palCritter' | 'critter' | 'nearFoe' | 'nearFoeCritter' | 'nearPalCritter';

/** One thing an effect does. `to` is who it happens to: the picked one, itself, or a group. */
export interface Fx {
  do: 'hurt' | 'heal' | 'grow' | 'draw' | 'freeze' | 'bounce' | 'ready' | 'spark' | 'call';
  n?: number;
  /** grow: hearts (n is power). call: which card arrives. */
  m?: number;
  to?: 'aim' | 'self' | 'champion' | 'around' | 'aroundPals' | 'foeCritters' | 'palCritters' | 'otherPals';
}

export type CrewId = 0 | 1 | 2 | 3;

export interface Card {
  id: string;
  name: string;
  emoji: string;
  /** Null: a wild critter, for any crew. */
  crew: CrewId | null;
  cost: number;
  kind: 'critter' | 'trick';
  power: number;
  hearts: number;
  keys: number;
  /** In a child's words; keywords are shown from `keys`. */
  words: string;
  aim?: Aim;
  /** On arriving, or what the trick does. */
  play?: Fx[];
  /** When it runs out of hearts. */
  poof?: Fx[];
  /** At the end (`dusk`) or the start (`dawn`) of each of its side's turns. */
  dusk?: Fx[];
  dawn?: Fx[];
  /** Comes with its crew (or from the start, for a wild one). The others are won on the trail. */
  basic?: boolean;
  /** Only ever called by another card. */
  token?: boolean;
}

const critter = (id: string, name: string, emoji: string, crew: CrewId | null, cost: number, power: number, hearts: number, keys: number, words: string, more: Partial<Card> = {}): Card =>
  ({ id, name, emoji, crew, cost, kind: 'critter', power, hearts, keys, words, ...more });
const trick = (id: string, name: string, emoji: string, crew: CrewId | null, cost: number, words: string, more: Partial<Card>): Card =>
  ({ id, name, emoji, crew, cost, kind: 'trick', power: 0, hearts: 0, keys: 0, words, ...more });
const basic = { basic: true };

/** The two little ones other cards call; their places are used below. */
const MINI_MONKEY = 54;

export const CARDS: readonly Card[] = [
  // 0-8 Emberpaws: quick and hot.
  critter('kindle', 'Kindle Kit', '🦊', 0, 1, 2, 1, 0, '', basic),
  critter('blaze', 'Blaze Hare', '🐇', 0, 2, 2, 2, K.dash, '', basic),
  critter('toad', 'Toasty Toad', '🐸', 0, 3, 2, 3, 0, 'Arrives: hurts a foe next to it by 2.', { ...basic, aim: 'nearFoe', play: [{ do: 'hurt', n: 2, to: 'aim' }] }),
  critter('cat', 'Cinder Cat', '🐱', 0, 4, 4, 3, K.dash, '', basic),
  critter('mole', 'Magma Mole', '🦡', 0, 5, 4, 5, 0, 'Arrives: hurts all foes next to it by 1.', { ...basic, play: [{ do: 'hurt', n: 1, to: 'around' }] }),
  trick('potato', 'Hot Potato', '🥔', 0, 2, 'Hurts any foe by 3.', { ...basic, aim: 'foe', play: [{ do: 'hurt', n: 3, to: 'aim' }] }),
  critter('cracker', 'Cracker Fox', '🧨', 0, 3, 3, 2, 0, 'Goes pop: hurts all foes next to it by 2.', { poof: [{ do: 'hurt', n: 2, to: 'around' }] }),
  trick('sizzle', 'Big Sizzle', '🔥', 0, 4, 'Hurts every foe critter by 2.', { play: [{ do: 'hurt', n: 2, to: 'foeCritters' }] }),
  critter('dragon', 'Ember Dragon', '🐉', 0, 7, 5, 6, K.fly, 'Arrives: hurts any foe by 3.', { aim: 'foe', play: [{ do: 'hurt', n: 3, to: 'aim' }] }),
  // 9-17 Mossbacks: big, tough and always growing.
  critter('acorn', 'Acorn Squirrel', '🐿️', 1, 1, 1, 3, 0, '', basic),
  critter('hedge', 'Hedge Hog', '🦔', 1, 2, 1, 4, K.guard, '', basic),
  critter('badger', 'Berry Badger', '🦡', 1, 3, 3, 3, 0, 'Arrives: your champion gets 3 hearts back.', { ...basic, play: [{ do: 'heal', n: 3, to: 'champion' }] }),
  critter('moose', 'Mushroom Moose', '🫎', 1, 4, 3, 6, K.guard, '', basic),
  critter('turtle', 'Old Oak Turtle', '🐢', 1, 6, 6, 8, 0, '', basic),
  trick('growth', 'Growth Spurt', '🌱', 1, 2, 'One of your critters gets 2 power and 2 hearts.', { ...basic, aim: 'palCritter', play: [{ do: 'grow', n: 2, m: 2, to: 'aim' }] }),
  critter('queen', 'Honey Queen', '🐝', 1, 3, 1, 4, 0, 'End of your turn: your critters next to it get 1 heart.', { dusk: [{ do: 'grow', n: 0, m: 1, to: 'aroundPals' }] }),
  trick('feast', 'Forest Feast', '🧺', 1, 4, 'All your critters get 1 power and 2 hearts.', { play: [{ do: 'grow', n: 1, m: 2, to: 'palCritters' }] }),
  critter('boulder', 'Boulder Bear', '🐻', 1, 7, 6, 9, K.guard, '', {}),
  // 18-26 Tidetails: splashy tricks and extra cards.
  critter('frog', 'Puddle Frog', '🐸', 2, 1, 1, 2, K.swift, '', basic),
  critter('crab', 'Bubble Crab', '🦀', 2, 2, 1, 2, K.bubble, '', basic),
  critter('pelican', 'Postie Pelican', '🦤', 2, 3, 2, 2, K.fly, 'Arrives: you get a card.', { ...basic, play: [{ do: 'draw', n: 1 }] }),
  critter('seal', 'Splash Seal', '🦭', 2, 4, 3, 3, 0, 'Arrives: freezes a foe next to it. It misses a turn.', { ...basic, aim: 'nearFoe', play: [{ do: 'freeze', to: 'aim' }] }),
  critter('whale', 'Wave Whale', '🐋', 2, 6, 4, 6, 0, 'Arrives: washes a critter next to it back into their hand.', { ...basic, aim: 'nearFoeCritter', play: [{ do: 'bounce', to: 'aim' }] }),
  trick('snap', 'Cold Snap', '❄️', 2, 2, 'Freezes any foe, so it misses a turn. You get a card.', { ...basic, aim: 'foe', play: [{ do: 'freeze', to: 'aim' }, { do: 'draw', n: 1 }] }),
  critter('octo', 'Octo Juggler', '🐙', 2, 5, 3, 5, K.sweep, '', {}),
  trick('wave', 'Big Wave', '🌊', 2, 5, 'Hurts every foe critter by 1 and freezes them all.', { play: [{ do: 'hurt', n: 1, to: 'foeCritters' }, { do: 'freeze', to: 'foeCritters' }] }),
  critter('narwhal', 'Moon Narwhal', '🦄', 2, 7, 6, 6, K.bubble | K.swift, '', {}),
  // 27-35 Stormwings: they fly, and bonk from far away.
  critter('wren', 'Breezy Wren', '🐦', 3, 1, 1, 2, K.fly, '', basic),
  critter('pigeon', 'Pebble Pigeon', '🕊️', 3, 2, 1, 3, K.reach, '', basic),
  critter('gull', 'Gusty Gull', '🐦', 3, 3, 3, 3, K.fly, '', basic),
  critter('toucan', 'Thunder Toucan', '🦜', 3, 4, 3, 4, K.reach, '', basic),
  critter('stork', 'Storm Stork', '🦩', 3, 5, 4, 5, K.fly | K.drop, '', basic),
  trick('zap', 'Zap', '⚡', 3, 1, 'Hurts any critter by 2.', { ...basic, aim: 'foeCritter', play: [{ do: 'hurt', n: 2, to: 'aim' }] }),
  critter('kea', 'Cheeky Kea', '🦜', 3, 3, 3, 3, K.drop, '', {}),
  trick('wind', 'Second Wind', '🍃', 3, 3, 'One of your critters gets 2 power and can go again.', { aim: 'palCritter', play: [{ do: 'grow', n: 2, m: 0, to: 'aim' }, { do: 'ready', to: 'aim' }] }),
  critter('eagle', 'Giant Eagle', '🦅', 3, 7, 5, 6, K.fly | K.sweep, '', {}),
  // 36-53 Wild ones: friends with every crew.
  critter('mouse', 'Field Mouse', '🐭', null, 1, 1, 2, 0, '', basic),
  critter('pup', 'Scruffy Pup', '🐶', null, 2, 3, 2, 0, '', basic),
  critter('snail', 'Stout Snail', '🐌', null, 2, 2, 3, 0, '', basic),
  critter('llama', 'Spitty Llama', '🦙', null, 3, 2, 2, K.reach, '', basic),
  critter('newt', 'Nurse Newt', '🦎', null, 3, 2, 3, 0, 'Arrives: gives one of your side 3 hearts back.', { ...basic, aim: 'pal', play: [{ do: 'heal', n: 3, to: 'aim' }] }),
  critter('goat', 'Goat Guard', '🐐', null, 4, 2, 6, K.guard, '', basic),
  critter('rhino', 'Rumble Rhino', '🦏', null, 5, 5, 5, 0, '', basic),
  trick('snack', 'Snack Break', '🍎', null, 1, 'Gives one of your side 3 hearts back. You get a card.', { ...basic, aim: 'pal', play: [{ do: 'heal', n: 3, to: 'aim' }, { do: 'draw', n: 1 }] }),
  critter('popup', 'Pop-up Mole', '🕳️', null, 2, 2, 2, K.drop, '', {}),
  critter('chick', 'Cheer Chick', '🐥', null, 2, 1, 3, 0, 'Arrives: a critter next to it gets 1 power and 1 heart.', { aim: 'nearPalCritter', play: [{ do: 'grow', n: 1, m: 1, to: 'aim' }] }),
  critter('magpie', 'Lucky Magpie', '🐦‍⬛', null, 3, 2, 2, K.fly, 'Goes pop: you get a card.', { poof: [{ do: 'draw', n: 1 }] }),
  critter('skunk', 'Skunk Surprise', '🦨', null, 3, 2, 3, 0, 'Goes pop: freezes all foes next to it.', { poof: [{ do: 'freeze', to: 'around' }] }),
  critter('kiwi', 'Speedy Kiwi', '🥝', null, 3, 3, 3, K.swift, '', {}),
  critter('piggy', 'Piggy Bank', '🐷', null, 4, 1, 5, 0, 'Start of your turn: 1 extra spark.', { dawn: [{ do: 'spark', n: 1 }] }),
  critter('monkey', 'Mama Monkey', '🐒', null, 4, 3, 3, 0, 'Arrives: two Mini Monkeys pop up beside it.', { play: [{ do: 'call', n: 2, m: MINI_MONKEY }] }),
  trick('swap', 'Home Time', '🎒', null, 2, 'Sends a foe critter back into their hand.', { aim: 'foeCritter', play: [{ do: 'bounce', to: 'aim' }] }),
  critter('band', 'Elephant Band', '🐘', null, 6, 4, 6, 0, 'Arrives: all your other critters get 1 power and 1 heart.', { play: [{ do: 'grow', n: 1, m: 1, to: 'otherPals' }] }),
  critter('moa', 'Golden Moa', '🪿', null, 8, 8, 8, K.dash, '', {}),
  // 54 Called by other cards.
  critter('mini', 'Mini Monkey', '🐵', null, 1, 1, 1, 0, '', { token: true }),
];

export interface Crew {
  id: string;
  name: string;
  colour: string;
  dark: string;
  about: string;
  champion: { id: string; name: string; emoji: string };
  power: { name: string; emoji: string; words: string; aim?: Aim; play: Fx[] };
}

export const CREWS: readonly Crew[] = [
  { id: 'ember', name: 'Emberpaws', colour: '#ff7a3c', dark: '#a8320a', about: 'Quick and hot. Rush in and bonk first.', champion: { id: 'cinder', name: 'Cinder', emoji: '🦊' },
    power: { name: 'Ember Flick', emoji: '🔥', words: 'Hurts any foe by 2.', aim: 'foe', play: [{ do: 'hurt', n: 2, to: 'aim' }] } },
  { id: 'moss', name: 'Mossbacks', colour: '#6fbf3f', dark: '#2f6a16', about: 'Big and tough. Guard, then grow.', champion: { id: 'bramble', name: 'Bramble', emoji: '🐻' },
    power: { name: 'Bear Hug', emoji: '🌿', words: 'One of your critters gets 1 power and 2 hearts.', aim: 'palCritter', play: [{ do: 'grow', n: 1, m: 2, to: 'aim' }] } },
  { id: 'tide', name: 'Tidetails', colour: '#38b6d9', dark: '#0d5f85', about: 'Splashy tricks. Freeze foes and get more cards.', champion: { id: 'marina', name: 'Marina', emoji: '🦦' },
    power: { name: 'Gone Fishing', emoji: '🎣', words: 'You get a card.', play: [{ do: 'draw', n: 1 }] } },
  { id: 'storm', name: 'Stormwings', colour: '#9b7bf0', dark: '#4b2fa3', about: 'They fly over everything and bonk from far away.', champion: { id: 'zephyr', name: 'Zephyr', emoji: '🦉' },
    power: { name: 'Whirlwind', emoji: '🌪️', words: 'One of your critters gets 1 power and can go again.', aim: 'palCritter', play: [{ do: 'grow', n: 1, m: 0, to: 'aim' }, { do: 'ready', to: 'aim' }] } },
];

export const cardNumber = (id: string): number => CARDS.findIndex((c) => c.id === id);

/** Keywords a card has, in the order they are shown. */
export const keysOf = (keys: number): Keyword[] => (Object.keys(K) as Keyword[]).filter((k) => keys & K[k]);
