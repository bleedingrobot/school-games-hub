/**
 * Every fixed line Cuttle Cove shows and Bella can say (docs/CUTTLE-PLAN.md): the welcome guide, How to play and what each card
 * does, with their numbers from shared/cuttle/config.ts. The screens use these and voiceLines.ts builds the clip list from them.
 */
import { AIR, FIRST_HAND, HELPERS, LOW_STAR, MOST_AIR, MOST_HAND, NEW_RIVALS_A_DAY, POWERS, RANKS, rankOf, RIVALS, RIVALS_OPEN, ROUNDS_A_BREAK, suitOf, SUITS, TRICKS } from '../../../shared/cuttle/config';
import type { Happened } from '../../../shared/cuttle/duo';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/cuttle/';

export const OPENING = 'Shuffling the cards. Nearly ready!';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { emoji: string; title: string; say: string }[] = [
  { emoji: '🦑', title: 'First to 21', say: 'Welcome to Cuttle Cove! Put number cards on the table for points. The first to 21 points wins.' },
  { emoji: '🎴', title: 'One thing each turn', say: 'On your turn, do one thing. Play a card, or take a new one from the pack.' },
  { emoji: '💥', title: 'Scuttle!', say: 'You can scuttle too! Drop a bigger number on one of their cards, and both cards sink.' },
  { emoji: '👑', title: 'Cards with powers', say: 'Some cards have powers. You meet a new one with each rival. Tap a card to see what it can do.' },
  { emoji: '🦪', title: 'Win pearls', say: 'Right answers win pearls. Spend them on an extra card, a peek or a bubble. A wrong answer is fine. You see the right one and play on.' },
];
export const GUIDE_DONE = 'Let’s play!';

export const HOW_TO_PLAY: readonly string[] = [
  'Get to 21 points first. A number card is worth its number.',
  `Whoever goes first starts with ${FIRST_HAND[0]} cards. The other gets ${FIRST_HAND[1]}. You can hold ${MOST_HAND} at most.`,
  'Each turn, play one card or take one from the pack.',
  'Scuttle: put a bigger number on one of their number cards. Both cards sink.',
  'Same number? The stronger suit wins. Clubs are the weakest, then diamonds, then hearts, then spades.',
  'A trick card does its trick once, then it is used up.',
  'Helper cards stay on the table and keep on helping.',
  'Hold on to a 2. It can snip a trick they play, so the trick doesn’t work.',
  `You both get two questions before the first turn, and again after every ${ROUNDS_A_BREAK} turns. One right answer wins 2 pearls, and two win 3.`,
  `An extra card costs ${POWERS.extra.cost} pearl, and you still have your turn.`,
  `A peek costs ${POWERS.peek.cost} pearl and shows you their cards until your turn ends.`,
  `A bubble costs ${POWERS.bubble.cost} pearls. It saves one of your cards on the table, then it pops.`,
  `There are ${RIVALS.length} rivals. The first ${RIVALS_OPEN} are open, then ${NEW_RIVALS_A_DAY === 1 ? 'one new one' : `${NEW_RIVALS_A_DAY} new ones`} each day. Play the others again any time.`,
  `Each rival has three stars: win, win while they have fewer than ${LOW_STAR} points, and win quickly. Stars win new card backs and tables.`,
  'If you lose, that rival gets a little easier next time.',
  `On the Deep Dive you start with ${AIR} breaths of air. Losing uses one up. After a win, a right answer gives one back, up to ${MOST_AIR}.`,
  'You can play this at home with real cards! Everything works the same, just without the pearls.',
  'On a keyboard, 1 to 8 choose a card and D takes a new one.',
  'The rules are from Cuttle, by Ryan Emberling and friends (MIT licence).',
];

/** What a rank's power does, read aloud and on screen. */
export const powerSay = (rank: number) => {
  const r = RANKS[rank];
  const a = r.a[0].toUpperCase() + r.a.slice(1);
  return r.power ? `${a} is ${TRICKS.includes(rank) ? 'a trick' : 'a helper'}. ${r.does}` : `${a} has no trick, but it’s worth the most points.`;
};
export const isHelper = (rank: number) => HELPERS.includes(rank);

/** "the 7♥" */
export const cardName = (c: number) => `${RANKS[rankOf(c)].sign}${SUITS[suitOf(c)].sign}`;
/** The whole name, for a screen reader: "7 of hearts". */
export const cardLabel = (c: number) => {
  const s = RANKS[rankOf(c)].sign;
  return `${s === 'A' ? 'Ace' : s === 'J' ? 'Jack' : s === 'Q' ? 'Queen' : s === 'K' ? 'King' : s} of ${SUITS[suitOf(c)].name}`;
};

/** What just happened, in a sentence for the table (null: nothing worth saying). */
export function tell(e: Happened, name: string): string | null {
  const [, what, who, a = 0, b = 0] = e;
  const me = who === 0;
  const They = me ? 'You' : name;
  const their = me ? 'their' : 'your';
  const power = RANKS[rankOf(a)].power;
  switch (what) {
    case 'd': return `${They} took a card.`;
    case 'e': return `${They} bought an extra card.`;
    case 'n': return `${They} passed. The pack is empty!`;
    case 'p': return `${They} played ${cardName(a)} for ${rankOf(a) + 1} ${rankOf(a) ? 'points' : 'point'}.`;
    case 's': return `Splash! ${They} scuttled ${their} ${cardName(b)} with ${cardName(a)}.`;
    case 'h': return rankOf(a) === 10 ? `${They} stole ${their} ${cardName(b)}!` : `${They} played ${cardName(a)}. ${power}!`;
    case 't': return `${They} played ${cardName(a)}: ${power}!`;
    case 'c': return `Snip! ${They} stopped ${cardName(b)} with ${cardName(a)}.`;
    case 'f': return `${me ? 'Your' : `${name}’s`} ${cardName(a)} didn’t work.`;
    case 'b': return `Pop! A bubble saved the ${cardName(a)}.`;
    case 'g': return `${They} threw away ${cardName(a)}${e.length > 4 ? ` and ${cardName(b)}` : ''}.`;
    case 'x': return `${They} couldn’t play ${cardName(a)}.`;
    case 'u': return `${They} put a bubble on ${cardName(a)}.`;
    case 'o': return `${They} peeked at ${their} cards!`;
    default: return null;
  }
}
