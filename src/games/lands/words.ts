/**
 * Every fixed line Five Lands shows and Bella can say (docs/LANDS-PLAN.md): the welcome guide, How to play and the cards, with
 * their numbers from shared/lands/config.ts. The screens use these and voiceLines.ts builds the clip list from them.
 */
import { CARDS, cardText, DRAW_SPARKS, HEARTS, isCreature, KEYS, LANDS, MOST_LANDS, NEW_WIZARDS_A_DAY, PROUD_HEARTS, TOWER_HEAL, WIZARDS, WIZARDS_OPEN, type Card } from '../../../shared/lands/config';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/lands/';

export const OPENING = 'Shuffling the cards…';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { emoji: string; title: string; say: string }[] = [
  { emoji: '❤️', title: 'Beat the other wizard', say: 'Welcome to Five Lands! You and another wizard both have hearts. Take all of theirs to win the duel.' },
  { emoji: '🏞️', title: 'Grow your magic', say: 'Put down one land card each turn. Every land gives you one magic, and you get it all back next turn.' },
  { emoji: '🐻', title: 'Call up creatures', say: 'Spend your magic on creatures and spells. The number in the corner is what a card costs. Cards you can play are glowing. Yellow ones use up sparks too.' },
  { emoji: '⚔️', title: 'Send them in', say: 'New creatures rest for one turn. Then tap one, and tap who it should attack. If they have a guard, you must get past the guard first.' },
  { emoji: '✨', title: 'Win sparks', say: 'Right answers win sparks. A spark is one extra magic, whenever you need it. A wrong answer is fine. You see the right one and play on.' },
];
/** The coach in the first duel, against Button (coach.ts picks the line). */
export const COACH = {
  win: 'This is Button. Take all of Button’s hearts to win!',
  land: 'Put down the glowing land card. Each land gives you one magic every turn.',
  magic: 'Here is your magic. Spend it on cards. It all comes back next turn.',
  card: 'The number in the corner is the cost. Tap a glowing card, then tap Play it.',
  numbers: 'Yellow is how hard it hits. Red is how many hearts it has.',
  rest: 'New creatures rest for one turn. This one can attack on your next turn.',
  end: 'That’s all for this turn. Tap End turn.',
  attack: 'Your creature is ready! Tap it, then tap who to attack.',
  guard: 'A shield means it’s a guard. You have to beat the guard first.',
  sparks: 'You won sparks! Each one is one extra magic, but you can only use it once.',
  own: 'The little picture under a card’s cost shows the land it needs magic from.',
} as const;
export const GUIDE_DONE = 'Let’s duel!';

export const HOW_TO_PLAY: readonly string[] = [
  `Each wizard starts with ${HEARTS} hearts. Take all of theirs to win.`,
  'On your turn: draw a card, put down one land, play cards, then attack.',
  'The yellow number is how hard a creature hits. The red number is its hearts.',
  'Some of a card’s magic must come from its own land. The little picture under the cost shows which one, and how much.',
  ...KEYS.map((k) => `${k.name}: ${k.about}`),
  'Creatures keep their knocks, so gang up on a big one.',
  'When creatures fight, both get hit. Throwers don’t get hit back when they attack.',
  `Questions come before the first turn and after every third round. One right answer wins 2 sparks, and two win 3.`,
  `A spark is one extra magic of any kind. Or spend ${DRAW_SPARKS} to draw a card.`,
  `Once you have ${MOST_LANDS} lands down, putting down another swaps it for a new card.`,
  `There are ${WIZARDS.length} wizards in five lands. Each has three stars: win, win with ${PROUD_HEARTS} hearts or more, and win quickly.`,
  'Every wizard you beat gives you a new card for your deck.',
  `The first ${WIZARDS_OPEN === 3 ? 'three' : WIZARDS_OPEN} wizards are open now. After that, ${NEW_WIZARDS_A_DAY === 1 ? 'one new wizard' : `${NEW_WIZARDS_A_DAY} new wizards`} can be beaten each day. Play the others again any time.`,
  'If you lose, that wizard gets a little easier next time.',
  `In the Wizard Tower you keep the hearts you have left, but a right answer wins ${TOWER_HEAL} back.`,
  'Your deck has two lands and 24 cards. Change it any time in My deck.',
  'Based on Monks and Mages by Jimmy Li, MIT licence.',
];

export const TOWER_ABOUT = 'Climb floor after floor. How high can you get?';
export const FRIEND_ABOUT = 'You each play on your own device, with your own questions.';

/** A card read aloud: its name, what it is and what it does. */
export const cardSay = (k: Card): string => `${k.name}. ${isCreature(k) ? `Hits for ${k.a}, with ${k.h} ${k.h === 1 ? 'heart' : 'hearts'}. ` : ''}${cardText(k)}`.trim();
export const landSay = (n: number): string => `${LANDS[n].name}. ${LANDS[n].about}`;
export const allCardLines = (): string[] => [...CARDS.map(cardSay), ...LANDS.map((_, i) => landSay(i))];
