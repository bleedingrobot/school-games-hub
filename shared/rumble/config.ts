/**
 * Every other number in Rumblewild (docs/RUMBLE-PLAN.md): the board, the five lands, the 25 rivals, the clocks and the Wild
 * Run. The cards are in cards.ts and the rules in duo.ts. Pure data: no page, no `src/`.
 */
import { CARDS, cardNumber, type CrewId } from './cards';

export const COLS = 7;
export const ROWS = 5;
export const CELLS = COLS * ROWS;

export const HEARTS = 20;
export const CHAMPION_POWER = 2;
export const HAND_START = 4;
export const HAND_MOST = 6;
export const DECK_SIZE = 20;
export const DECK_COPIES = 2;
/** Sparks on the first turn, then one more a turn. Whoever goes second has one more: every turn between friends, only on the first against the computer. */
export const SPARKS_START = 2;
export const SPARKS_MOST = 8;
export const SECOND_EXTRA = 1;
/** A champion's power: what it costs, and it is ready on its side's third turn and every third after it is used. */
export const POWER_COST = 1;
export const POWER_TURNS = 3;
/** From this turn of a side on, the ground rumbles: its champion loses 1 heart, then 2, then 3… so every match ends. */
export const RUMBLE_TURN = 12;

/** A right answer: this many extra sparks on the pupil's next turn (or this one, if it has started). */
export const ANSWER_SPARKS = 1;
/** Against the computer there is a question after every this many turns; with a friend, in every turn of theirs. */
export const SOLO_TURNS_A_QUESTION = 2;

/** Friends' clocks (ms). A pupil still answering when their turn starts has a little longer. */
export const TURN_MS = 50_000;
export const IDLE_TURN_MS = 15_000;
export const STILL_ANSWERING_MS = 12_000;
/** Between two things the computer does, so a child can follow them. */
export const BOT_MS = 1000;
/** The computer waits this long at most for a pupil's answer (it is really a pupil who has walked off). */
export const SOLO_WAIT_MS = 180_000;
/** The good-enough player who steps in for a friend whose wifi drops. */
export const STAND_IN = 0.6;

/**
 * A land's board, five rows of seven: `s` a spark stone (1 extra spark for the first to stop there), `b` a berry patch (1 power
 * and 1 heart), `o` a bubble pool (a bubble), `x` a stump nobody can stand on. The same from both ends.
 */
export interface Land { id: string; name: string; about: string; board: string }
export const LANDS: readonly Land[] = [
  { id: 'meadow', name: 'Sunny Meadow', about: 'Stop on a spark stone for 1 extra spark.', board: '...s...' + '.......' + '...s...' + '.......' + '...s...' },
  { id: 'woods', name: 'Mossy Woods', about: 'Nobody can stand on a stump. Go round!', board: '...s...' + '..x.x..' + '.......' + '..x.x..' + '...s...' },
  { id: 'shore', name: 'Bubble Shore', about: 'Stop in a pool to get a bubble.', board: '...s...' + '..o.o..' + '.......' + '..o.o..' + '...s...' },
  { id: 'peaks', name: 'Berry Peaks', about: 'Berries give 1 power and 1 heart.', board: '..b.b..' + '...x...' + '...s...' + '...x...' + '..b.b..' },
  { id: 'crown', name: 'Crystal Crown', about: 'Sparks, berries, pools and rocks. Good luck!', board: '..s.s..' + '...x...' + '..o.o..' + '...x...' + '..b.b..' },
];

export interface Rival {
  name: string;
  /** The card whose picture it wears. */
  face: string;
  crew: CrewId;
  land: number;
  /** How well it plays, 0 to 1. */
  skill: number;
  hearts: number;
  /** Won cards it swaps in for its plainest ones (two of each). */
  extra?: readonly string[];
  /** What beating it wins: a card (two of them), or a whole new crew. */
  prize: { card: string } | { crew: CrewId };
  /** The third star: win by this turn of yours. */
  turns: number;
  hello: string;
}

export const RIVALS: readonly Rival[] = [
  { name: 'Squeak', face: 'mouse', crew: 1, land: 0, skill: 0, hearts: 12, prize: { card: 'popup' }, turns: 8, hello: 'Is it my turn? What’s a turn?' },
  { name: 'Biscuit', face: 'pup', crew: 0, land: 0, skill: 0.05, hearts: 14, prize: { card: 'chick' }, turns: 8, hello: 'I dug up all these cards!' },
  { name: 'Slowpoke Sam', face: 'snail', crew: 1, land: 0, skill: 0.1, hearts: 15, prize: { card: 'cracker' }, turns: 8, hello: 'I started walking here last week.' },
  { name: 'Hoppity', face: 'blaze', crew: 0, land: 0, skill: 0.15, hearts: 16, prize: { card: 'kiwi' }, turns: 8, hello: 'Blink and you’ll miss me.' },
  { name: 'Mayor Moose', face: 'moose', crew: 1, land: 0, skill: 0.25, hearts: 20, prize: { crew: 1 }, turns: 9, hello: 'Beat me and my Mossbacks will join you.' },
  { name: 'Prickle', face: 'hedge', crew: 1, land: 1, skill: 0.25, hearts: 18, prize: { card: 'queen' }, turns: 9, hello: 'Hugs are free. Ouch included.' },
  { name: 'Nutty Nell', face: 'acorn', crew: 1, land: 1, skill: 0.3, hearts: 18, extra: ['queen'], prize: { card: 'magpie' }, turns: 9, hello: 'I hid my best card. I forget where.' },
  { name: 'Old Shelly', face: 'turtle', crew: 1, land: 1, skill: 0.35, hearts: 20, prize: { card: 'monkey' }, turns: 9, hello: 'I was here before the trees.' },
  { name: 'Pongo', face: 'skunk', crew: 0, land: 1, skill: 0.4, hearts: 20, extra: ['cracker', 'skunk'], prize: { card: 'skunk' }, turns: 9, hello: 'That smell? It’s the smell of winning.' },
  { name: 'Captain Croak', face: 'frog', crew: 2, land: 1, skill: 0.3, hearts: 20, extra: ['kiwi'], prize: { crew: 2 }, turns: 9, hello: 'Win, and the Tidetails sail with you.' },
  { name: 'Pinchy', face: 'crab', crew: 2, land: 2, skill: 0.45, hearts: 20, extra: ['popup'], prize: { card: 'octo' }, turns: 9, hello: 'I only play sideways.' },
  { name: 'Flipper Phil', face: 'seal', crew: 2, land: 2, skill: 0.5, hearts: 20, extra: ['chick'], prize: { card: 'swap' }, turns: 9, hello: 'Clap clap! That’s for you, later.' },
  { name: 'Postmaster Pel', face: 'pelican', crew: 2, land: 2, skill: 0.55, hearts: 20, extra: ['magpie', 'octo'], prize: { card: 'feast' }, turns: 9, hello: 'Special delivery: one big splash.' },
  { name: 'Eight-Arm Ozzy', face: 'octo', crew: 2, land: 2, skill: 0.6, hearts: 22, extra: ['octo', 'swap'], prize: { card: 'wave' }, turns: 9, hello: 'I can hold all my cards at once.' },
  { name: 'Queen Coo', face: 'pigeon', crew: 3, land: 2, skill: 0.6, hearts: 22, extra: ['kea'], prize: { crew: 3 }, turns: 9, hello: 'Beat me and the sky is yours.' },
  { name: 'Rocky Goat', face: 'goat', crew: 1, land: 3, skill: 0.65, hearts: 20, extra: ['queen', 'monkey'], prize: { card: 'kea' }, turns: 9, hello: 'None shall pass. Except goats.' },
  { name: 'Gale', face: 'gull', crew: 3, land: 3, skill: 0.7, hearts: 20, extra: ['kea', 'magpie'], prize: { card: 'piggy' }, turns: 9, hello: 'Are you going to eat that chip?' },
  { name: 'Spitball Lola', face: 'llama', crew: 0, land: 3, skill: 0.75, hearts: 22, extra: ['cracker', 'sizzle'], prize: { card: 'sizzle' }, turns: 9, hello: 'You may want an umbrella.' },
  { name: 'Boomer', face: 'toucan', crew: 3, land: 3, skill: 0.75, hearts: 22, extra: ['kea', 'wind'], prize: { card: 'wind' }, turns: 9, hello: 'I can’t help it. I’m loud!' },
  { name: 'The Big Boulder', face: 'boulder', crew: 1, land: 3, skill: 0.8, hearts: 25, extra: ['boulder', 'feast'], prize: { card: 'boulder' }, turns: 10, hello: 'I am not a rock. I just look like one.' },
  { name: 'Sir Scorch', face: 'cat', crew: 0, land: 4, skill: 0.8, hearts: 22, extra: ['cracker', 'sizzle'], prize: { card: 'band' }, turns: 10, hello: 'I nap in volcanoes.' },
  { name: 'Tidal Tess', face: 'narwhal', crew: 2, land: 4, skill: 0.85, hearts: 22, extra: ['narwhal', 'wave'], prize: { card: 'narwhal' }, turns: 10, hello: 'Mind the pointy bit.' },
  { name: 'Skylord Swoop', face: 'eagle', crew: 3, land: 4, skill: 0.9, hearts: 24, extra: ['eagle', 'kea', 'wind'], prize: { card: 'eagle' }, turns: 10, hello: 'I saw you coming a week ago.' },
  { name: 'Drago', face: 'dragon', crew: 0, land: 4, skill: 0.95, hearts: 25, extra: ['dragon', 'cracker', 'sizzle'], prize: { card: 'dragon' }, turns: 10, hello: 'Marshmallow first, or battle first?' },
  { name: 'King Moa', face: 'moa', crew: 1, land: 4, skill: 1, hearts: 28, extra: ['moa', 'boulder', 'feast', 'band'], prize: { card: 'moa' }, turns: 11, hello: 'They said I was extinct. Surprise!' },
];

/** The first rivals are open; after that one new rival can be beaten a day. */
export const RIVALS_OPEN = 5;
export const NEW_RIVALS_A_DAY = 1;
/** Each loss to a rival makes it play this much worse and start with this many hearts fewer, up to MOST_HELP losses. */
export const HELP_SKILL = 0.25;
export const HELP_HEARTS = 3;
export const MOST_HELP = 3;
/** The second star: this many hearts left. */
export const STAR_HEARTS = 10;

/** Treasures on the Wild Run: pick one of three after each win. Each can be picked more than once. */
export interface Treasure { id: string; name: string; emoji: string; words: string }
export const TREASURES: readonly Treasure[] = [
  { id: 'berry', name: 'Big Berry', emoji: '🫐', words: 'Your champion gets 3 more hearts, now and for good.' },
  { id: 'claws', name: 'Bonk Boots', emoji: '🥾', words: 'Your champion gets 1 power.' },
  { id: 'stone', name: 'Spark Pebble', emoji: '💎', words: 'Start each match with 1 more spark.' },
  { id: 'satchel', name: 'Card Satchel', emoji: '👜', words: 'Start each match with 1 more card.' },
  { id: 'honey', name: 'Honey Pot', emoji: '🍯', words: 'Your critters arrive with 1 more heart.' },
  { id: 'chilli', name: 'Hot Chilli', emoji: '🌶️', words: 'Your 1 and 2 spark critters arrive with 1 more power.' },
];
export const TREASURE_MOST = 3;
/** Hearts a champion gets back between matches of the Wild Run, and for a right answer. */
export const RUN_REST = 3;
export const RUN_MEND = 5;
/** Match `leg` of the Wild Run (from 1): a little harder each time, for ever. */
export function runLeg(leg: number): { land: number; crew: CrewId; skill: number; hearts: number; extra: string[]; face: number; treasures: Record<string, number> } {
  const r = (leg * 7 + 3) % RIVALS.length;
  const big = RIVALS[Math.min(RIVALS.length - 1, leg + 8)];
  return {
    land: (leg - 1) % LANDS.length, crew: ((leg * 3 + 1) % 4) as CrewId, skill: Math.min(1, 0.05 + leg * 0.08), hearts: Math.min(80, 9 + leg * 2),
    extra: leg < 4 ? [] : big.extra ? [...big.extra] : [], face: cardNumber(RIVALS[r].face),
    // Later rivals bring treasures too, one more every other match.
    treasures: { honey: Math.floor(leg / 6), chilli: Math.floor((leg + 2) / 8), claws: Math.floor(leg / 8), satchel: Math.min(2, Math.floor(leg / 7)) },
  };
}

const wild = ['pup', 'snail', 'llama', 'rhino'];
/** A crew's ready-made cards: two each of its six and of four wild ones. Card numbers, as every deck. */
export function starterDeck(crew: CrewId): number[] {
  const own = CARDS.flatMap((c, i) => (c.crew === crew && c.basic ? [i] : []));
  return [...own, ...wild.map(cardNumber)].flatMap((n) => [n, n]);
}
/** The same with `extra` cards in place of the plainest ones (a rival's own never goes in for another crew). */
export function deckWith(crew: CrewId, extra: readonly string[] = []): number[] {
  const deck = starterDeck(crew);
  const out = ['snail', 'pup', 'llama', 'rhino'].map(cardNumber);
  extra.map(cardNumber).filter((n) => CARDS[n].crew === null || CARDS[n].crew === crew).slice(0, out.length)
    .forEach((n, i) => deck.splice(deck.indexOf(out[i]), 2, n, n));
  return deck;
}

/** A deck a crew can play with: the right size, no more than two of a card, its own critters or wild ones. */
export function goodDeck(deck: unknown, crew: CrewId): deck is number[] {
  if (!Array.isArray(deck) || deck.length !== DECK_SIZE) return false;
  const seen = new Map<number, number>();
  return deck.every((n) => {
    const c = typeof n === 'number' && Number.isInteger(n) ? CARDS[n] : undefined;
    if (!c || c.token || (c.crew !== null && c.crew !== crew)) return false;
    seen.set(n, (seen.get(n) ?? 0) + 1);
    return (seen.get(n) as number) <= DECK_COPIES;
  });
}
