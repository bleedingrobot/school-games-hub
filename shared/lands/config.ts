/**
 * Every number, card and wizard in Five Lands (docs/LANDS-PLAN.md). The rules are in duo.ts. Pure data: no page, no `src/`.
 *
 * The shape of the game (lands that pay for creatures and spells, creatures that guard, throw or slip past) follows Monks and
 * Mages by Jimmy Li (MIT, LICENSE beside this file). Every card, name, number and picture here is our own.
 */

export interface Land {
  id: 'grove' | 'ember' | 'tide' | 'stone' | 'star';
  name: string;
  emoji: string;
  /** Card frame and glow. */
  colour: string;
  dark: string;
  /** How this magic plays, in a few words. */
  about: string;
}

export const LANDS: readonly Land[] = [
  { id: 'grove', name: 'Whispering Grove', emoji: '🌿', colour: '#58b947', dark: '#1f5a2c', about: 'Big creatures, extra lands and healing.' },
  { id: 'ember', name: 'Ember Peak', emoji: '🔥', colour: '#f4753a', dark: '#8a2812', about: 'Quick creatures and hot spells that hit any enemy.' },
  { id: 'tide', name: 'Singing Tide', emoji: '💧', colour: '#3aa5e8', dark: '#124a86', about: 'Extra cards, and waves that send creatures home.' },
  { id: 'stone', name: 'Stone Hills', emoji: '⛰️', colour: '#b99a6b', dark: '#574024', about: 'Tough guards that keep you safe.' },
  { id: 'star', name: 'Starlight Moor', emoji: '⭐', colour: '#a07bf0', dark: '#3f2a86', about: 'Flyers, sparkles and cheeky tricks.' },
];

/** What a creature can do, as bits. */
export const GUARD = 1;
export const THROWS = 2;
export const FLIES = 4;
export const QUICK = 8;
export const BUBBLE = 16;
export const KEYS: readonly { bit: number; emoji: string; name: string; about: string }[] = [
  { bit: GUARD, emoji: '🛡️', name: 'Guard', about: 'Must be fought first.' },
  { bit: THROWS, emoji: '🎯', name: 'Thrower', about: 'Never gets hit back when it attacks.' },
  { bit: FLIES, emoji: '🪽', name: 'Flyer', about: 'Flies past guards.' },
  { bit: QUICK, emoji: '⚡', name: 'Quick', about: 'Can attack straight away.' },
  { bit: BUBBLE, emoji: '🫧', name: 'Bubble', about: 'The first hit bounces off.' },
];

/**
 * One thing a card does. `to`: 'any' (a creature or a wizard), 'foe', 'mine' (one the player picks), 'foes', 'team' (all of
 * them), 'others' (my team but not the card itself), 'them' (the other wizard).
 */
export type Effect =
  | { do: 'hit'; n: number; to: 'any' | 'foe' | 'foes' | 'them' }
  | { do: 'grow'; a: number; h: number; to: 'mine' | 'team' | 'others' }
  | { do: 'heal'; n: number }
  | { do: 'draw'; n: number }
  | { do: 'sparks'; n: number }
  | { do: 'land' }
  | { do: 'home'; to: 'foe' }
  | { do: 'nap'; to: 'foe' | 'foes' }
  | { do: 'give'; key: number; to: 'mine' }
  | { do: 'go'; to: 'mine' }
  | { do: 'duckling'; to: 'foe' }
  | { do: 'return'; where: 'hand' | 'play' }
  | { do: 'make'; n: number; card: string };

export interface Card {
  id: string;
  name: string;
  /** Which land's magic, by place in LANDS. */
  land: number;
  /** All the magic it costs, and how much of that must be its own land's. */
  cost: number;
  own: number;
  /** A creature's hit and hearts; a spell has none. */
  a?: number;
  h?: number;
  keys?: number;
  /** When it is played (a spell: what it does), and when it leaves play. */
  play?: readonly Effect[];
  leave?: readonly Effect[];
  /** Beat this wizard to win it (missing: yours from the start). */
  win?: number;
}

const c = (id: string, name: string, land: number, cost: number, own: number, a: number, h: number, more: Partial<Card> = {}): Card => ({ id, name, land, cost, own, a, h, ...more });
const s = (id: string, name: string, land: number, cost: number, own: number, play: readonly Effect[], more: Partial<Card> = {}): Card => ({ id, name, land, cost, own, play, ...more });

/** Twelve cards for each land. A card's place in this list is its number everywhere: only ever add to the end. */
export const CARDS: readonly Card[] = [
  // Whispering Grove: big, growing, healing
  c('piglet', 'Acorn Piglet', 0, 1, 1, 1, 2, { play: [{ do: 'heal', n: 2 }] }),
  c('hare', 'Sprout Hare', 0, 2, 1, 1, 2, { play: [{ do: 'land' }] }),
  c('cub', 'Mossy Cub', 0, 2, 1, 3, 3),
  c('squirrel', 'Nutty Squirrel', 0, 3, 1, 2, 3, { keys: THROWS }),
  c('elk', 'Antler Elk', 0, 4, 2, 5, 5),
  s('soup', 'Growing Soup', 0, 1, 1, [{ do: 'grow', a: 2, h: 2, to: 'mine' }]),
  s('picnic', 'Forest Picnic', 0, 3, 1, [{ do: 'heal', n: 5 }, { do: 'draw', n: 1 }]),
  c('honeybear', 'Honey Bear', 0, 3, 1, 3, 4, { play: [{ do: 'heal', n: 2 }], win: 0 }),
  s('rain', 'Rainy Day', 0, 2, 1, [{ do: 'land' }, { do: 'heal', n: 3 }], { win: 1 }),
  c('gorilla', 'Grandma Gorilla', 0, 5, 2, 4, 6, { play: [{ do: 'grow', a: 1, h: 1, to: 'others' }], win: 2 }),
  s('party', 'Wild Party', 0, 5, 2, [{ do: 'grow', a: 2, h: 2, to: 'team' }], { win: 3 }),
  c('tree', 'The Walking Tree', 0, 7, 2, 8, 9, { keys: GUARD, win: 4 }),
  // Ember Peak: quick and hot
  c('newt', 'Sparky Newt', 1, 1, 1, 2, 1, { keys: QUICK }),
  c('hen', 'Toasty Hen', 1, 2, 1, 2, 2, { play: [{ do: 'hit', n: 1, to: 'any' }] }),
  c('fox', 'Ember Fox', 1, 2, 1, 3, 1, { keys: QUICK }),
  c('goat', 'Popcorn Goat', 1, 3, 1, 3, 2, { leave: [{ do: 'hit', n: 1, to: 'foes' }] }),
  c('ram', 'Volcano Ram', 1, 5, 2, 5, 4, { play: [{ do: 'hit', n: 2, to: 'any' }] }),
  s('spark', 'Hot Spark', 1, 1, 1, [{ do: 'hit', n: 2, to: 'any' }]),
  s('rocket', 'Rainbow Rocket', 1, 3, 1, [{ do: 'hit', n: 4, to: 'any' }]),
  c('ape', 'Coconut Ape', 1, 4, 1, 4, 3, { keys: THROWS, win: 5 }),
  s('feet', 'Hot Feet', 1, 2, 1, [{ do: 'grow', a: 2, h: 0, to: 'mine' }, { do: 'go', to: 'mine' }], { win: 6 }),
  c('boar', 'Lava Boar', 1, 4, 2, 5, 2, { keys: QUICK, win: 7 }),
  s('meteor', 'Marshmallow Meteor', 1, 4, 2, [{ do: 'hit', n: 2, to: 'foes' }, { do: 'hit', n: 2, to: 'them' }], { win: 8 }),
  c('dragon', 'Dozy Dragon', 1, 7, 2, 7, 6, { keys: FLIES, play: [{ do: 'hit', n: 2, to: 'foes' }], win: 9 }),
  // Singing Tide: cards and waves
  c('frog', 'Puddle Frog', 2, 1, 1, 1, 3),
  c('otter', 'Post Otter', 2, 2, 1, 1, 2, { play: [{ do: 'draw', n: 1 }] }),
  c('crab', 'Bubble Crab', 2, 2, 1, 2, 2, { keys: BUBBLE }),
  c('seal', 'Splashy Seal', 2, 3, 1, 3, 2, { keys: THROWS }),
  c('turtle', 'Tide Turtle', 2, 4, 1, 2, 7, { keys: GUARD }),
  s('wave', 'Big Wave', 2, 2, 1, [{ do: 'home', to: 'foe' }]),
  s('bottle', 'Message in a Bottle', 2, 3, 1, [{ do: 'draw', n: 2 }]),
  c('heron', 'Foggy Heron', 2, 3, 1, 2, 2, { keys: FLIES, play: [{ do: 'nap', to: 'foe' }], win: 10 }),
  s('soap', 'Soap Bubble', 2, 1, 1, [{ do: 'give', key: BUBBLE, to: 'mine' }, { do: 'draw', n: 1 }], { win: 11 }),
  c('narwhal', 'Wavy Narwhal', 2, 5, 2, 4, 5, { play: [{ do: 'home', to: 'foe' }], win: 12 }),
  s('lullaby', 'Sea Lullaby', 2, 4, 2, [{ do: 'nap', to: 'foes' }, { do: 'draw', n: 2 }], { win: 13 }),
  c('whale', 'Moonlight Whale', 2, 7, 2, 6, 8, { play: [{ do: 'draw', n: 2 }], win: 14 }),
  // Stone Hills: guards
  c('pup', 'Pebble Pup', 3, 1, 1, 1, 3, { keys: GUARD }),
  c('hedgehog', 'Shield Hedgehog', 3, 2, 1, 2, 3, { keys: GUARD }),
  c('rooster', 'Tin Rooster', 3, 2, 1, 3, 2),
  c('badger', 'Brick Badger', 3, 3, 1, 3, 4, { keys: GUARD }),
  c('rhino', 'Helmet Rhino', 3, 4, 2, 4, 4, { keys: BUBBLE }),
  s('armour', 'Cardboard Armour', 3, 1, 1, [{ do: 'grow', a: 1, h: 3, to: 'mine' }, { do: 'give', key: GUARD, to: 'mine' }]),
  s('tumble', 'Rock Tumble', 3, 2, 1, [{ do: 'hit', n: 4, to: 'foe' }]),
  c('yak', 'Drummer Yak', 3, 4, 1, 3, 4, { play: [{ do: 'grow', a: 1, h: 0, to: 'others' }], win: 15 }),
  s('band', 'Brass Band', 3, 3, 1, [{ do: 'grow', a: 1, h: 1, to: 'team' }], { win: 16 }),
  s('gate', 'Close the Gate', 3, 4, 2, [{ do: 'make', n: 3, card: 'pebble' }], { win: 17 }),
  c('tortoise', 'Castle Tortoise', 3, 5, 2, 4, 8, { keys: GUARD, win: 18 }),
  c('golem', 'Gentle Giant', 3, 7, 2, 7, 8, { keys: GUARD | BUBBLE, win: 19 }),
  // Starlight Moor: flyers and tricks
  c('moth', 'Glow Moth', 4, 1, 1, 2, 1, { keys: FLIES }),
  c('kitten', 'Star Kitten', 4, 2, 1, 2, 3, { play: [{ do: 'sparks', n: 1 }] }),
  c('rabbit', 'Moon Rabbit', 4, 2, 1, 3, 2, { leave: [{ do: 'draw', n: 1 }] }),
  c('owl', 'Comet Owl', 4, 3, 1, 3, 3, { keys: FLIES }),
  c('pegasus', 'Night Pony', 4, 4, 2, 4, 3, { keys: FLIES }),
  s('wish', 'Make a Wish', 4, 1, 1, [{ do: 'sparks', n: 1 }, { do: 'draw', n: 1 }]),
  s('duck', 'Duckling Trick', 4, 2, 1, [{ do: 'duckling', to: 'foe' }]),
  c('sheep', 'Dreamy Sheep', 4, 3, 1, 3, 4, { play: [{ do: 'nap', to: 'foe' }], win: 20 }),
  s('comeback', 'Come Back!', 4, 3, 1, [{ do: 'return', where: 'play' }], { win: 21 }),
  c('elephant', 'Memory Elephant', 4, 5, 2, 4, 5, { play: [{ do: 'return', where: 'hand' }], win: 22 }),
  s('stars', 'Falling Stars', 4, 4, 2, [{ do: 'hit', n: 2, to: 'foes' }, { do: 'draw', n: 1 }], { win: 23 }),
  c('stag', 'Sky Stag', 4, 7, 2, 6, 6, { keys: FLIES | BUBBLE, win: 24 }),
  // Made by other cards: never in a deck
  c('pebble', 'Little Pebble', 3, 1, 1, 1, 2, { keys: GUARD }),
  c('duckling', 'Duckling', 4, 1, 1, 1, 1),
];
export const DECK_CARDS = 60;
export const cardNo = (id: string) => CARDS.findIndex((x) => x.id === id);
export const isCreature = (k: Card) => k.a !== undefined;

/** A deck: two lands, 24 cards (no more than two of each) and 8 land cards of each kind. */
export const DECK_SIZE = 24;
export const MOST_OF_ONE = 2;
export const LANDS_EACH = 8;

export const HEARTS = 20;
export const MOST_HEARTS = 25;
export const FIRST_HAND = 6;
export const MOST_HAND = 8;
export const MOST_CREATURES = 6;
/** With this many lands down, another land card is swapped for a new card instead. */
export const MOST_LANDS = 8;
/** Sparks (from right answers): 1 is one extra magic of any kind, once. */
export const MOST_SPARKS = 9;
export const DRAW_SPARKS = 2;
/** Whoever goes second starts with this many. */
export const SECOND_SPARKS = 1;
/** A question break comes first, then after this many rounds (a round: both have had a turn). */
export const ROUNDS_A_BREAK = 3;
/** After this many turns the wizard with more hearts wins. */
export const LAST_TURN = 60;

/** A friends' match gives each turn this long (ms); against the computer there is no hurry. */
export const TURN_MS = 45_000;
export const SOLO_BREAK_MS = 180_000;
/** How long the computer thinks before each move, and how long the board rests after a turn so the last move can be seen. */
export const THINK_MS = 1300;
export const REST_MS = 900;
/** The good-enough player who steps in for a friend whose wifi drops. */
export const STAND_IN = { skill: 0.7, good: 0.6 };

export interface Wizard {
  name: string;
  emoji: string;
  /** Their home (which chart they are on, and their first land) and their second land. */
  land: number;
  with: number;
  hearts: number;
  /** How well they play, and how often they get their sparks right, 0 to 1. */
  skill: number;
  good: number;
  /** The third star: win by your turn number this. */
  turns: number;
  hello: string;
}

export const WIZARDS: readonly Wizard[] = [
  { name: 'Button', emoji: '🐭', land: 0, with: 3, hearts: 10, skill: 0.1, good: 0.2, turns: 9, hello: 'Is my hat on the right way round?' },
  { name: 'Bramble', emoji: '🦔', land: 0, with: 2, hearts: 12, skill: 0.15, good: 0.25, turns: 9, hello: 'No hugs, please. I’m prickly.' },
  { name: 'Mossy', emoji: '🦥', land: 0, with: 4, hearts: 14, skill: 0.2, good: 0.3, turns: 10, hello: 'I’ll… go… in… a… minute.' },
  { name: 'Twigs', emoji: '🐿️', land: 0, with: 1, hearts: 15, skill: 0.25, good: 0.35, turns: 10, hello: 'I buried my best card somewhere.' },
  { name: 'Old Oakley', emoji: '🐻', land: 0, with: 3, hearts: 18, skill: 0.4, good: 0.4, turns: 11, hello: 'I was asleep for this spell.' },
  { name: 'Sizzle', emoji: '🐤', land: 1, with: 0, hearts: 14, skill: 0.25, good: 0.3, turns: 9, hello: 'Cheep! That means fire!' },
  { name: 'Toastie', emoji: '🐱', land: 1, with: 4, hearts: 15, skill: 0.3, good: 0.35, turns: 10, hello: 'Who smells like burnt toast?' },
  { name: 'Pepper', emoji: '🦊', land: 1, with: 2, hearts: 16, skill: 0.4, good: 0.4, turns: 10, hello: 'Achoo! Sorry. Pepper.' },
  { name: 'Smokey', emoji: '🦝', land: 1, with: 3, hearts: 17, skill: 0.45, good: 0.4, turns: 10, hello: 'I found this wand in a bin.' },
  { name: 'Queen Cinder', emoji: '🐲', land: 1, with: 4, hearts: 20, skill: 0.6, good: 0.5, turns: 11, hello: 'My tea is never cold.' },
  { name: 'Drip', emoji: '🐸', land: 2, with: 0, hearts: 16, skill: 0.4, good: 0.4, turns: 10, hello: 'My spell book is a bit soggy.' },
  { name: 'Inky', emoji: '🐙', land: 2, with: 4, hearts: 17, skill: 0.45, good: 0.4, turns: 11, hello: 'Eight arms. Eight cards.' },
  { name: 'Barnacle', emoji: '🦀', land: 2, with: 3, hearts: 18, skill: 0.5, good: 0.45, turns: 11, hello: 'I do all my magic sideways.' },
  { name: 'Swish', emoji: '🐬', land: 2, with: 1, hearts: 18, skill: 0.55, good: 0.5, turns: 11, hello: 'Eee-eee! That was a joke.' },
  { name: 'Captain Blub', emoji: '🐳', land: 2, with: 0, hearts: 19, skill: 0.6, good: 0.45, turns: 12, hello: 'I ate a ship once. By accident.' },
  { name: 'Clonk', emoji: '🐢', land: 3, with: 2, hearts: 18, skill: 0.5, good: 0.45, turns: 12, hello: 'My shell is my castle.' },
  { name: 'Chip', emoji: '🦫', land: 3, with: 0, hearts: 19, skill: 0.55, good: 0.5, turns: 12, hello: 'I built this table with my teeth.' },
  { name: 'Grumble', emoji: '🦡', land: 3, with: 1, hearts: 20, skill: 0.6, good: 0.5, turns: 12, hello: 'Hmph. Hurry up and lose.' },
  { name: 'Tusk', emoji: '🐘', land: 3, with: 4, hearts: 19, skill: 0.6, good: 0.5, turns: 12, hello: 'I never forget a card.' },
  { name: 'King Boulder', emoji: '🦏', land: 3, with: 0, hearts: 19, skill: 0.65, good: 0.5, turns: 13, hello: 'You shall not… wait, what was it?' },
  { name: 'Twinkle', emoji: '🐰', land: 4, with: 2, hearts: 19, skill: 0.65, good: 0.5, turns: 11, hello: 'I can pull myself out of a hat.' },
  { name: 'Snooze', emoji: '🐨', land: 4, with: 0, hearts: 19, skill: 0.6, good: 0.5, turns: 12, hello: 'Wake me when it’s my turn.' },
  { name: 'Hoot', emoji: '🦉', land: 4, with: 3, hearts: 19, skill: 0.65, good: 0.55, turns: 12, hello: 'Who? Who? Oh. You.' },
  { name: 'Zoodle', emoji: '🦄', land: 4, with: 1, hearts: 20, skill: 0.7, good: 0.55, turns: 12, hello: 'Prepare to be sparkled!' },
  { name: 'Grand Wizard Luna', emoji: '🐺', land: 4, with: 2, hearts: 22, skill: 0.8, good: 0.6, turns: 13, hello: 'Every spell began with me. Aroo!' },
];
/** The second star: win with at least this many hearts. */
export const PROUD_HEARTS = 12;

/** Each loss to a wizard takes this many of their hearts and gives you a spark to start with, up to MOST_HELP losses. */
export const HELP_HEARTS = 4;
export const MOST_HELP = 3;

/** The first wizards are open; after that one new wizard can be beaten a day. */
export const WIZARDS_OPEN = 3;
export const NEW_WIZARDS_A_DAY = 1;

/** The Wizard Tower: floor after floor with the hearts you have left. */
export function towerFloor(floor: number): { wizard: number; hearts: number; skill: number; good: number } {
  return {
    wizard: (floor * 7 + 2) % WIZARDS.length,
    hearts: Math.min(25, Math.round(3 + floor * 1.5)),
    skill: Math.min(0.95, floor * 0.06),
    good: Math.min(0.8, 0.15 + floor * 0.05),
  };
}
/** Hearts got back between floors, and for a right answer. */
export const TOWER_REST = 3;
export const TOWER_HEAL = 6;

/** The deck for two lands from the cards someone has: a spread of costs, creatures first. */
export function readyDeck(a: number, b: number, owned: (n: number) => boolean): number[] {
  const mine = CARDS.slice(0, DECK_CARDS).map((k, n) => ({ k, n })).filter(({ k, n }) => (k.land === a || k.land === b) && owned(n));
  const deck: number[] = [];
  for (let copy = 0; copy < MOST_OF_ONE; copy++) {
    // Second copies: cheap cards and creatures before big spells.
    const order = copy ? [...mine].sort((x, y) => (x.k.cost - (isCreature(x.k) ? 1.5 : 0)) - (y.k.cost - (isCreature(y.k) ? 1.5 : 0))) : mine;
    for (const { n } of order) if (deck.length < DECK_SIZE) deck.push(n);
  }
  return deck.sort((x, y) => CARDS[x].cost - CARDS[y].cost || x - y);
}

/** A deck the rules accept: two different lands, the right number of cards, no more than two of any. */
export function goodDeck(lands: readonly number[], cards: readonly number[]): boolean {
  if (lands.length !== 2 || lands[0] === lands[1] || !lands.every((l) => Number.isInteger(l) && l >= 0 && l < LANDS.length)) return false;
  if (cards.length !== DECK_SIZE || !cards.every((n) => Number.isInteger(n) && n >= 0 && n < DECK_CARDS && lands.includes(CARDS[n].land))) return false;
  return cards.every((n) => cards.filter((m) => m === n).length <= MOST_OF_ONE);
}

const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
/** What one effect does, in a pupil's words. */
export function effectText(e: Effect): string {
  switch (e.do) {
    case 'hit': return e.to === 'foes' ? `Hit every enemy creature for ${e.n}.` : e.to === 'them' ? `Hit the other wizard for ${e.n}.` : `Hit ${e.to === 'any' ? 'any enemy' : 'an enemy creature'} for ${e.n}.`;
    case 'grow': {
      const gets = [e.a ? `+${e.a} hit` : '', e.h ? `+${e.h} ${e.h === 1 ? 'heart' : 'hearts'}` : ''].filter(Boolean).join(' and ');
      return e.to === 'mine' ? `Your creature gets ${gets}.` : e.to === 'team' ? `All your creatures get ${gets}.` : `Your other creatures get ${gets}.`;
    }
    case 'heal': return `You get ${many(e.n, 'heart')} back.`;
    case 'draw': return `Draw ${many(e.n, 'card')}.`;
    case 'sparks': return `Get ${many(e.n, 'spark')}.`;
    case 'land': return 'Put a land from your deck into play.';
    case 'home': return 'Send an enemy creature back to their hand.';
    case 'nap': return e.to === 'foe' ? 'An enemy creature naps and misses a turn.' : 'Every enemy creature naps and misses a turn.';
    case 'give': return e.key === GUARD ? 'It becomes a guard.' : 'Your creature gets a bubble.';
    case 'go': return 'It can attack now.';
    case 'duckling': return 'Turn an enemy creature into a duckling.';
    case 'return': return e.where === 'hand' ? 'Your biggest lost creature comes back to your hand.' : 'Your biggest lost creature comes back into play.';
    case 'make': return `Make ${many(e.n, CARDS[cardNo(e.card)].name)}. Each is a ${CARDS[cardNo(e.card)].h}-heart guard.`;
  }
}
/** The words on a card. */
export function cardText(k: Card): string {
  const keys = KEYS.filter((x) => (k.keys ?? 0) & x.bit).map((x) => `${x.name}. ${x.about}`);
  const play = (k.play ?? []).map(effectText);
  const leave = (k.leave ?? []).map((e) => `When it leaves: ${effectText(e).replace(/^./, (l) => l.toLowerCase())}`);
  return [...keys, ...play, ...leave].join(' ');
}
