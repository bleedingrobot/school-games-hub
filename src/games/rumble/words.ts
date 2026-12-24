/**
 * Every fixed line Rumblewild shows and Bella can say (docs/RUMBLE-PLAN.md): the welcome guide and How to play, with their
 * numbers from shared/rumble. The screens use these and voiceLines.ts builds the clip list from them.
 */
import { KEYWORDS } from '../../../shared/rumble/cards';
import { DECK_COPIES, DECK_SIZE, HEARTS, NEW_RIVALS_A_DAY, POWER_COST, RIVALS, RIVALS_OPEN, RUMBLE_TURN, STAR_HEARTS } from '../../../shared/rumble/config';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/rumble/';

export const OPENING = 'Shuffling the cards. The critters are getting ready!';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { emoji: string; title: string; say: string }[] = [
  { emoji: '🐾', title: 'Critters on a board', say: 'Welcome to Rumblewild! Your cards turn into critters. Use them to take all the hearts from the other champion.' },
  { emoji: '🃏', title: 'Cards become critters', say: 'Tap a card, then tap a green square. Your critter jumps onto the board.' },
  { emoji: '💥', title: 'Move and bonk', say: 'Tap a critter to move it. Then tap a foe with a red ring to bonk it. New critters need one turn to wake up first.' },
  { emoji: '👑', title: 'Get their champion', say: 'Bonk the other champion until it has no hearts left. Keep your own champion safe!' },
  { emoji: '✨', title: 'Win sparks', say: 'Cards cost sparks. A right answer gives you an extra spark on your next turn. A wrong answer is fine. You see the right one and play on.' },
];
/** The coach in the first battle, against Squeak (coach.ts picks the line). */
export const COACH = {
  win: 'This is Squeak. Take all of Squeak’s hearts to win. Keep your own champion safe!',
  sparks: 'These are your sparks. They pay for cards. You get more each turn.',
  card: 'Tap a critter card that is lit up, then tap a green square.',
  numbers: 'Orange is how hard it bonks. Red is how many hearts it has.',
  sleep: 'New critters need a turn to wake up. This one can go on your next turn.',
  end: 'That’s all you need for now. Tap End turn.',
  move: 'Your critter is awake! Tap it, then tap a blue square to get closer to Squeak.',
  bonk: 'There’s a foe you can bonk! Tap your critter, then tap the red ring.',
  stone: 'Stop on a blue stone to get one extra spark.',
  power: 'Your champion’s power is ready. Tap it to see what it does.',
  swap: 'Can’t pay for any of these? You can swap one card each turn.',
} as const;
export const GUIDE_DONE = 'Let’s rumble!';

export const HOW_TO_PLAY: readonly string[] = [
  `Each side has a champion with ${HEARTS} hearts. The first champion with no hearts loses.`,
  'The orange number is how hard a critter bonks. The red number is its hearts.',
  'Cards cost sparks. The number in the purple circle is the cost. You get one more spark each turn.',
  'New critters arrive next to one of your side. They can move and bonk from your next turn.',
  'A critter can move up to 2 squares, then bonk a foe next to it. Corners count.',
  'When you bonk a foe, it bonks you back at the same time.',
  'Once a turn you can swap a card you don’t want for another one.',
  `Your champion’s power costs ${POWER_COST} spark. It is ready every third turn.`,
  'Against the computer, a question comes after every second turn. With a friend, you answer while they play.',
  `From turn ${RUMBLE_TURN}, the ground rumbles. Both champions lose hearts, a little more each turn.`,
  `Your cards: ${DECK_SIZE} in all, and no more than ${DECK_COPIES} the same.`,
  `There are ${RIVALS.length} rivals. The first ${RIVALS_OPEN} are open now. After that, ${NEW_RIVALS_A_DAY === 1 ? 'one new rival' : `${NEW_RIVALS_A_DAY} new rivals`} can be beaten each day.`,
  `Each rival has three stars: win, win with ${STAR_HEARTS} hearts left, and win quickly.`,
  'If you lose, that rival gets a little easier next time.',
  'With keys: 1 to 6 picks a card, the arrows and Enter pick a square, and E ends your turn.',
  ...Object.values(KEYWORDS).map((k) => `${k.name}: ${k.about}`),
  'Inspired by Duelyst, which its makers gave away for free.',
];

export const RUN_ABOUT = 'One champion, no rest. How many can you beat in a row?';
export const FRIEND_ABOUT = 'You each play on your own device, with your own cards and questions.';
